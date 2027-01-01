/**
 * Walkthrough timeline, shared by the voice mixer (voice/mix.ts, plain Node) and Remotion (src/data.ts).
 * Pure functions only: no Remotion or browser imports, so both sides compute the same timing.
 */

export const FPS = 30;
/** Frames two neighbouring scenes overlap for the crossfade. */
export const CROSSFADE = 12;
/** Matches capture/lib/scene.ts: the voice starts this long into every recording. */
export const LEAD_IN = 0.8;
/** Screen scenes: the voice starts this far into the scene, as the crossfade from the last one ends. */
export const VOICE_IN = 0.3;
/** Picture held after the last word of a screen scene, before the next scene fades in. */
const SCREEN_TAIL = 0.7;
/**
 * The voice leads; the recording follows it. Between two beats the recording may play up to this much
 * faster before its slack (loading, waiting) is cut out, and down to MIN_SPEED before it holds a frame.
 */
const MAX_SPEED = 1.4;
const MIN_SPEED = 0.5;
/** Slowest the opening lead-in is stretched to cover a connecting line, instead of freezing. */
const MIN_OPEN_SPEED = 0.25;
/** Gaps shorter than this play at 1x and cut once on the next phrase, instead of fast-forwarding. */
const SHORT_GAP = 1.5;
/** Speed the picture is eased towards by a breath added at a sentence end, when it is running long. */
const EASY_SPEED = 1.25;
/** Longest breath added between two sentences (after a comma: COMMA_BREATH). Never inside a phrase. */
const MAX_BREATH = 0.3;
const COMMA_BREATH = 0.1;
/** Recording kept before each beat across a cut or hold: the cursor's approach to the next target. */
const PREROLL = 0.7;

/** Story scenes: when the voice starts and how long the picture holds after it ends (seconds). */
export const STORY: Record<number, { kind: "cold" | "turn" | "next"; lead: number; tail: number }> =
    {
        1: { kind: "cold", lead: 1.0, tail: 1.6 },
        2: { kind: "turn", lead: 0.4, tail: 1.0 },
        10: { kind: "next", lead: 0.6, tail: 4.2 },
    };

export type Timing = { characters: string[]; starts: number[]; ends: number[] };
export type Word = { text: string; start: number; end: number };
/** Voice time `voiceAt` plays at scene time `t`. Each anchor starts one voice segment. */
export type Anchor = { voiceAt: number; t: number };
export type SceneKind = "cold" | "turn" | "screen" | "next";

export type BeatEvent = { t: number; type: "beat"; phrase: string; voiceAt: number };

export type SceneInput = {
    id: string;
    number: number;
    voiceDuration: number;
    words: Word[];
    /** Screen scenes only. */
    recording?: { duration: number; beats: BeatEvent[] };
    /** Index of the first word of the scene's own take (words before it are a connecting line). */
    searchFrom?: number;
    /**
     * Where the take may be split near a voice time: the middle of a real pause in the audio, or null
     * when there is none close by (the line then plays on without a split). Word timings alone drift
     * from the audio, so a split placed by them can clip a word.
     */
    snap?: (voiceAt: number) => number | null;
};

/** Scene time `from`–`to` shows recording time `r0`–`r1` (linear; r0 = r1 holds a frame). */
export type VideoPiece = { from: number; to: number; r0: number; r1: number };

export type TimelineScene = {
    id: string;
    number: number;
    kind: SceneKind;
    start: number;
    durationInFrames: number;
    anchors: Anchor[];
    /** Screen scenes: which recording time shows at each scene time. */
    video?: VideoPiece[];
    /** The words and length of the take as mixed (after trimming pauses and adding a connecting line). */
    words?: Word[];
    voiceDuration?: number;
};

/** Words with their voice times. v3 audio tags ("[warmly]") are dropped; CAPS stress shows in normal case. */
export const toWords = ({ characters, starts, ends }: Timing): Word[] => {
    const words: Word[] = [];
    let text = "";
    let start = 0;
    let end = 0;
    let inTag = false;
    const flush = () => {
        const clean = text.trim().replace(/\b[A-Z]{2,}\b/g, (m) => m.toLowerCase());
        // A lone "…" (a pause lead added to a take) is not a word.
        if (/[\p{L}\p{M}\p{N}]/u.test(clean)) words.push({ text: clean, start, end });
        text = "";
    };
    characters.forEach((ch, i) => {
        if (ch === "[") inTag = true;
        if (inTag) {
            if (ch === "]") inTag = false;
            return;
        }
        if (/\s/.test(ch)) return flush();
        if (!text) start = starts[i];
        text += ch;
        end = ends[i];
    });
    flush();
    return words;
};

const norm = (w: string) =>
    w
        .toLowerCase()
        .replace(/’/g, "'")
        .replace(/[^\p{L}\p{M}\p{N}']/gu, "");

/** Index of the first word of a phrase (case and punctuation ignored), or -1. */
export const findPhrase = (words: Word[], phrase: string, from = 0): number => {
    const parts = phrase.split(/\s+/).map(norm).filter(Boolean);
    for (let i = from; i + parts.length <= words.length; i++)
        if (parts.every((p, j) => norm(words[i + j].text) === p)) return i;
    return -1;
};

const SENTENCE_END = /[.?!।…"”]$/;

/**
 * Screen scene layout. The narration plays as one continuous take, as a person would speak it; it
 * only gets a short extra breath at a sentence end when the picture is running long. The recording
 * then follows the voice: each recorded beat ("this phrase was heard when the screen got here") is
 * pinned to the moment its phrase is spoken, and the recording between two beats is sped up, has its
 * idle stretch cut, or holds a frame, so the screen always matches the words.
 */
const screenLayout = (
    input: SceneInput,
): { anchors: Anchor[]; video: VideoPiece[]; seconds: number } => {
    const { words } = input;
    const recDuration = input.recording?.duration ?? 0;
    type Knot = { p: number; b: number; breathCap: number; cut: number | null };
    const knots: Knot[] = [];
    let from = input.searchFrom ?? 0;
    const beats = [...(input.recording?.beats ?? [])].sort((a, b) => a.voiceAt - b.voiceAt);
    for (const beat of beats) {
        const i = findPhrase(words, beat.phrase, from);
        if (i < 0) continue;
        from = i + 1;
        const p = words[i].start;
        const prev = knots[knots.length - 1];
        if (prev && (p <= prev.p + 0.05 || beat.t <= prev.b + 0.05)) continue;
        const before = i > 0 ? words[i - 1].text : "";
        const breathCap = SENTENCE_END.test(before)
            ? MAX_BREATH
            : /,$/.test(before)
              ? COMMA_BREATH
              : 0;
        knots.push({
            p,
            b: beat.t,
            breathCap,
            cut: breathCap && input.snap ? input.snap(p) : null,
        });
    }
    if (!knots.length) knots.push({ p: 0, b: LEAD_IN, breathCap: 0, cut: null });

    // Voice → scene time: continuous, plus breaths at sentence ends where the picture needs time.
    const anchors: Anchor[] = [{ voiceAt: 0, t: VOICE_IN }];
    let extra = 0;
    const tau: number[] = [VOICE_IN + knots[0].p];
    for (let k = 1; k < knots.length; k++) {
        const a = knots[k - 1];
        const b = knots[k];
        const need = (b.b - a.b) / EASY_SPEED - (b.p - a.p);
        const cut = b.cut;
        if (
            need > 0.05 &&
            b.breathCap > 0 &&
            cut !== null &&
            cut > anchors[anchors.length - 1].voiceAt + 0.05
        ) {
            extra += Math.min(b.breathCap, need);
            anchors.push({ voiceAt: cut, t: VOICE_IN + cut + extra });
        }
        tau.push(VOICE_IN + b.p + extra);
    }
    const lastWord = words.length ? words[words.length - 1].end : input.voiceDuration;
    const seconds = VOICE_IN + Math.max(lastWord, input.voiceDuration - 0.2) + extra + SCREEN_TAIL;

    // Scene → recording time.
    const video: VideoPiece[] = [];
    const piece = (f: number, t: number, r0: number, r1: number) => {
        if (t - f > 1e-4) video.push({ from: f, to: t, r0, r1 });
    };
    const r0 = knots[0].b - tau[0];
    if (r0 >= 0) piece(0, tau[0], r0, knots[0].b);
    else {
        // A connecting line opens the scene: stretch the short lead-in (slow motion) rather than
        // freezing the first frame; hold only what is left beyond MIN_OPEN_SPEED.
        const play = Math.min(tau[0], knots[0].b / MIN_OPEN_SPEED);
        piece(0, tau[0] - play, 0, 0);
        piece(tau[0] - play, tau[0], 0, knots[0].b);
    }
    for (let k = 1; k < knots.length; k++) {
        const ta = tau[k - 1];
        const tb = tau[k];
        const ra = knots[k - 1].b;
        const rb = knots[k].b;
        const dt = tb - ta;
        const dr = rb - ra;
        if (dr <= dt * MAX_SPEED && dr >= dt * MIN_SPEED) piece(ta, tb, ra, rb);
        else if (dr > dt * MAX_SPEED && dt < SHORT_GAP) {
            // Short gap: keep the action at normal speed and cut once, on the next phrase.
            piece(ta, tb, ra, ra + dt);
        } else if (dr < dt * MIN_SPEED) {
            // Picture is short: play on, hold just before the approach to the next beat, then approach.
            // Picture is short: play it slowed (down to MIN_SPEED); hold only the rest, just before
            // the approach to the next beat.
            const h = Math.max(ra, rb - PREROLL);
            const slow = Math.min(dt - (rb - h), (h - ra) / MIN_SPEED);
            piece(ta, ta + slow, ra, h);
            piece(ta + slow, tb - (rb - h), h, h);
            piece(tb - (rb - h), tb, h, rb);
        } else {
            // Picture is long: play at MAX_SPEED and cut its idle middle, keeping the approach.
            const span = dt * MAX_SPEED;
            const keepEnd = Math.min(PREROLL, span / 2);
            const keepStart = span - keepEnd;
            piece(ta, ta + keepStart / MAX_SPEED, ra, ra + keepStart);
            piece(ta + keepStart / MAX_SPEED, tb, rb - keepEnd, rb);
        }
    }
    const last = knots[knots.length - 1].b;
    const tl = tau[tau.length - 1];
    piece(tl, seconds, last, Math.min(recDuration || Infinity, last + (seconds - tl)));
    return { anchors, video, seconds };
};

export const buildTimeline = (
    inputs: SceneInput[],
): { scenes: TimelineScene[]; totalFrames: number } => {
    let at = 0;
    const scenes = inputs.map((input): TimelineScene => {
        const story = STORY[input.number];
        let anchors: Anchor[];
        let seconds: number;
        let kind: SceneKind;
        let video: VideoPiece[] | undefined;
        if (story) {
            kind = story.kind;
            anchors = [{ voiceAt: 0, t: story.lead }];
            seconds = story.lead + input.voiceDuration + story.tail;
        } else {
            kind = "screen";
            const layout = screenLayout(input);
            anchors = layout.anchors;
            video = layout.video;
            seconds = layout.seconds;
        }
        const durationInFrames = Math.ceil(seconds * FPS);
        const scene: TimelineScene = {
            id: input.id,
            number: input.number,
            kind,
            start: at,
            durationInFrames,
            anchors,
            ...(video ? { video } : {}),
            words: input.words,
            voiceDuration: input.voiceDuration,
        };
        at += durationInFrames - CROSSFADE;
        return scene;
    });
    const last = scenes[scenes.length - 1];
    return { scenes, totalFrames: last ? last.start + last.durationInFrames : 1 };
};

/** Scene time (seconds) at which a voice time plays, following the anchors. */
export const voiceToScene = (anchors: Anchor[], voiceAt: number): number => {
    let a = anchors[0];
    for (const next of anchors) if (next.voiceAt <= voiceAt) a = next;
    return a.t + (voiceAt - a.voiceAt);
};

/** Recording time shown at a scene time (holds the last piece's end after it). */
export const sceneToRecording = (video: VideoPiece[], t: number): number => {
    for (const p of video)
        if (t < p.to)
            return t <= p.from ? p.r0 : p.r0 + ((t - p.from) * (p.r1 - p.r0)) / (p.to - p.from);
    return video.length ? video[video.length - 1].r1 : t;
};
