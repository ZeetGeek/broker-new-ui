import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { type Lang, ROOT } from "./config.ts";

type Timing = { characters: string[]; starts: number[]; ends: number[] };
type Manifest = { scenes: { id: string; durationSeconds: number }[] };

/** When each phrase of a scene's voice line is spoken, from the ElevenLabs character timings. */
export type Cues = {
    /** Length of the scene's voice audio in seconds. */
    duration: number;
    /** Second the phrase starts in the voice audio. */
    at(phrase: string): number;
    /** Second the phrase ends in the voice audio. */
    end(phrase: string): number;
};

export function loadCues(lang: Lang, sceneId: string): Cues {
    const dir = resolve(ROOT, "public", "voice", lang);
    const timing = JSON.parse(readFileSync(resolve(dir, `${sceneId}.json`), "utf8")) as Timing;
    const manifest = JSON.parse(readFileSync(resolve(dir, "manifest.json"), "utf8")) as Manifest;
    const scene = manifest.scenes.find((s) => s.id === sceneId);
    if (!scene) throw new Error(`${sceneId} is not in the ${lang} voice manifest`);

    const text = timing.characters.join("").toLowerCase();
    const find = (phrase: string) => {
        const index = text.indexOf(phrase.toLowerCase());
        if (index < 0) throw new Error(`Cue "${phrase}" is not in the ${sceneId} voice line`);
        return index;
    };
    return {
        duration: scene.durationSeconds,
        at: (phrase) => timing.starts[find(phrase)],
        end: (phrase) => timing.ends[find(phrase) + phrase.length - 1],
    };
}
