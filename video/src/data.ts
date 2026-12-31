import { staticFile } from "remotion";

import {
    sceneToRecording,
    toWords,
    voiceToScene,
    type Anchor,
    type VideoPiece,
    type SceneKind,
    type Timing,
    type TimelineScene,
    type Word,
} from "./timeline";

export { sceneToRecording, voiceToScene };
export type { Anchor, SceneKind, VideoPiece, Word };

export type Lang = "en" | "hi";

export type Box = { x: number; y: number; width: number; height: number };

export type RecEvent =
    | { t: number; type: "move"; x: number; y: number }
    | { t: number; type: "click"; x: number; y: number; box?: Box }
    | { t: number; type: "type"; box: Box; text: string; durationSeconds: number }
    | { t: number; type: "scroll"; deltaY: number; durationSeconds: number }
    | { t: number; type: "mark"; name: string; box?: Box }
    | { t: number; type: "cut" }
    | { t: number; type: "beat"; phrase: string; voiceAt: number };

/** A scene's narration: its words (voice time) and where each voice segment plays (scene time). */
export type Voice = { duration: number; words: Word[]; anchors: Anchor[] };

export type SceneData = {
    id: string;
    number: number;
    kind: SceneKind;
    /** First frame on the walkthrough timeline. */
    start: number;
    durationInFrames: number;
    voice: Voice;
    /** `video`: which recording time shows at each scene time (the recording follows the voice). */
    recording?: { src: string; duration: number; events: RecEvent[]; video?: VideoPiece[] };
};

export type WalkthroughProps = {
    lang: Lang;
    scenes: SceneData[];
    /** The pre-mixed narration (voice/mix.ts); one track for the whole walkthrough. */
    narration?: string;
    totalFrames?: number;
};

type Manifest = { scenes: { id: string; durationSeconds: number }[] };
type Timeline = { totalFrames: number; scenes: TimelineScene[] };

const getJson = async <T>(path: string): Promise<T> => {
    const res = await fetch(staticFile(path));
    if (!res.ok)
        throw new Error(
            `Could not load ${path}: ${res.status}. Run node voice/mix.ts --lang <lang>.`,
        );
    return (await res.json()) as T;
};

/** Everything the walkthrough renders from: timeline.json (written by voice/mix.ts), timings, recordings. */
export const loadWalkthrough = async (
    lang: Lang,
): Promise<Required<Omit<WalkthroughProps, "lang">>> => {
    const [manifest, timeline] = await Promise.all([
        getJson<Manifest>(`voice/${lang}/manifest.json`),
        getJson<Timeline>(`voice/${lang}/timeline.json`),
    ]);
    const scenes = await Promise.all(
        timeline.scenes.map(async (s): Promise<SceneData> => {
            // The mixer stores the take as mixed (trimmed pauses, connecting line); older timelines don't.
            const words = s.words ?? toWords(await getJson<Timing>(`voice/${lang}/${s.id}.json`));
            const duration =
                s.voiceDuration ?? manifest.scenes.find((m) => m.id === s.id)?.durationSeconds ?? 0;
            const base: SceneData = {
                id: s.id,
                number: s.number,
                kind: s.kind,
                start: s.start,
                durationInFrames: s.durationInFrames,
                voice: { duration, words, anchors: s.anchors },
            };
            if (s.kind !== "screen") return base;
            const dir = `recordings/${lang}/${s.id}`;
            // Not recorded yet (a new language): the scene renders a placeholder card.
            const rec = await getJson<{ durationSeconds: number; events: RecEvent[] }>(
                `${dir}/events.json`,
            ).catch(() => null);
            if (!rec) return base;
            return {
                ...base,
                recording: {
                    src: `${dir}/video.mp4`,
                    duration: rec.durationSeconds,
                    events: rec.events,
                    video: s.video,
                },
            };
        }),
    );
    return { scenes, narration: `voice/${lang}/narration.wav`, totalFrames: timeline.totalFrames };
};

/** Scene time of the first word that starts a phrase (case-insensitive). Falls back to 0. */
export const cue = (voice: Voice, phrase: string): number => {
    const norm = (w: string) =>
        w
            .toLowerCase()
            .replace(/’/g, "'")
            .replace(/[^\p{L}\p{M}\p{N}']/gu, "");
    const parts = phrase.split(/\s+/).map(norm);
    for (let i = 0; i + parts.length <= voice.words.length; i++) {
        if (parts.every((p, j) => norm(voice.words[i + j].text) === p))
            return voiceToScene(voice.anchors, voice.words[i].start);
    }
    return 0;
};
