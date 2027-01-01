import { staticFile } from "remotion";

import { findPhrase, toWords, type Timing, type Word } from "../timeline";
import { AD_SCRIPTS, type AdId } from "./script";

export type AdVoice = {
    src: string;
    /** Seconds of the take skipped at the start (leading silence), so the hook lands on frame one. */
    trim: number;
    /** Words on the ad timeline (seconds from the first frame). */
    words: Word[];
    /** Cue name → ad time (seconds) the cue phrase starts. */
    cues: Record<string, number>;
    /** Ad time the last word ends. */
    end: number;
    /** Caption lines: index of each line's first word (script.ts `captions`). */
    lineStarts: number[];
};

/** Where the first word sits on the ad timeline. */
const FIRST_WORD_AT = 0.2;

export const loadAdVoice = async (id: AdId): Promise<AdVoice> => {
    const res = await fetch(staticFile(`voice/en/ads/${id}.json`));
    if (!res.ok) throw new Error(`No voice for ad "${id}". Run: npm run voice:ads`);
    const raw = toWords((await res.json()) as Timing);
    if (!raw.length) throw new Error(`Voice for ad "${id}" has no words`);
    const trim = Math.max(0, raw[0].start - FIRST_WORD_AT);
    const words = raw.map((w) => ({ ...w, start: w.start - trim, end: w.end - trim }));
    const cues: Record<string, number> = {};
    for (const [name, phrase] of Object.entries(AD_SCRIPTS[id].cues)) {
        const i = findPhrase(words, phrase);
        if (i < 0) throw new Error(`Ad "${id}": cue "${phrase}" not found in the voice`);
        cues[name] = words[i].start;
    }
    const lineStarts: number[] = [];
    let n = 0;
    for (const line of AD_SCRIPTS[id].captions) {
        lineStarts.push(n);
        n += line.trim().split(/\s+/).length;
    }
    if (n !== words.length)
        throw new Error(`Ad "${id}": captions have ${n} words, the voice has ${words.length}`);
    return {
        lineStarts,
        src: `voice/en/ads/${id}.mp3`,
        trim,
        words,
        cues,
        end: words[words.length - 1].end,
    };
};

/** Time the nth word matching `phrase` starts (after `from`), for beats inside a cue. */
export const wordAt = (voice: AdVoice, phrase: string, from = 0): number => {
    const i = findPhrase(
        voice.words,
        phrase,
        voice.words.findIndex((w) => w.start >= from),
    );
    return i < 0 ? from : voice.words[i].start;
};
