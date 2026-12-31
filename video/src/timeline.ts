/**
 * Walkthrough timeline, shared by the voice mixer (voice/mix.ts, plain Node) and Remotion (src/data.ts).
 * Pure functions only: no Remotion or browser imports, so both sides compute the same timing.
 */

export const FPS = 30;
/** Frames two neighbouring scenes overlap for the crossfade. */
export const CROSSFADE = 12;
/** Matches capture/lib/scene.ts: the voice starts this long into every recording. */
export const LEAD_IN = 0.8;
/** Hold after the last word of a screen scene that runs past its recording. */
const SCREEN_TAIL = 1.0;

/** Story scenes: when the voice starts and how long the picture holds after it ends (seconds). */
export const STORY: Record<number, { kind: "cold" | "turn" | "next"; lead: number; tail: number }> =
    {
        1: { kind: "cold", lead: 1.0, tail: 1.6 },
        2: { kind: "turn", lead: 0.4, tail: 0.3 },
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
    /**
     * Where the take may be split near a voice time: the middle of a real pause in the audio, or null
     * when there is none close by (the line then plays on without a split). Word timings alone drift
     * from the audio, so a split placed by them can clip a word.
     */
    snap?: (voiceAt: number) => number | null;
};

export type TimelineScene = {
    id: string;
    number: number;
    kind: SceneKind;
    start: number;
    durationInFrames: number;
    anchors: Anchor[];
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

/**
 * Anchors for a screen scene. Each recorded beat says "this phrase should start when the screen got
 * here". The phrase is looked up in the current voice take, so a new take keeps its sync. A segment
 * never starts before the previous one has finished, so lines never overlap.
 */
const screenAnchors = (input: SceneInput): Anchor[] => {
    const wanted: Anchor[] = [];
    let from = 0;
    const beats = [...(input.recording?.beats ?? [])].sort((a, b) => a.voiceAt - b.voiceAt);
    for (const b of beats) {
        const i = findPhrase(input.words, b.phrase, from);
        if (i < 0) continue;
        from = i + 1;
        const phraseAt = input.words[i].start;
        const cut = input.snap ? input.snap(phraseAt) : phraseAt;
        if (cut === null) continue;
        const prev = wanted[wanted.length - 1];
        if (prev && cut <= prev.voiceAt + 0.05) continue;
        // The split sits in the pause just before the phrase; the phrase itself still lands on its beat.
        wanted.push({ voiceAt: cut, t: b.t - (phraseAt - cut) });
    }
    if (!wanted.length || wanted[0].voiceAt > 0.01) wanted.unshift({ voiceAt: 0, t: LEAD_IN });
    let offset = -Infinity;
    return wanted.map((a) => {
        offset = Math.max(offset, a.t - a.voiceAt);
        return { voiceAt: a.voiceAt, t: a.voiceAt + offset };
    });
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
        if (story) {
            kind = story.kind;
            anchors = [{ voiceAt: 0, t: story.lead }];
            seconds = story.lead + input.voiceDuration + story.tail;
        } else {
            kind = "screen";
            anchors = screenAnchors(input);
            const last = anchors[anchors.length - 1];
            const voiceEnd = last.t + (input.voiceDuration - last.voiceAt);
            seconds = Math.max(input.recording?.duration ?? 0, voiceEnd + SCREEN_TAIL);
        }
        const durationInFrames = Math.ceil(seconds * FPS);
        const scene = {
            id: input.id,
            number: input.number,
            kind,
            start: at,
            durationInFrames,
            anchors,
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
