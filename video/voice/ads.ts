/**
 * Generate the ad voice-overs with ElevenLabs, then transcribe each one back as a check.
 *
 *   node voice/ads.ts              every ad whose line changed (or has no audio yet)
 *   node voice/ads.ts --ad meta    one ad (re-take)
 *   node voice/ads.ts --seed 7     re-take with another seed
 *
 * Writes public/voice/en/ads/<id>.mp3 and <id>.json (character timings for captions and cuts).
 * Voice: the walkthrough's English voice (voices.json), a little brighter and quicker for ads.
 */
import "dotenv/config";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

import { AD_SCRIPTS, type AdId } from "../src/ads/script.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = resolve(ROOT, "public", "voice", "en", "ads");

const { values } = parseArgs({
    options: {
        ad: { type: "string" },
        seed: { type: "string" },
        force: { type: "boolean", default: false },
    },
});

type VoiceConfig = {
    voiceName: string;
    modelId: string;
    languageCode: string;
    seed: number;
    settings: Record<string, number | boolean>;
};
const base = (
    JSON.parse(readFileSync(resolve(ROOT, "voice", "voices.json"), "utf8")) as {
        en: VoiceConfig;
    }
).en;
/** Ads: same voice and model as the walkthrough, less flat and a touch faster. */
const settings = { ...base.settings, stability: 0.5, style: 0.22, speed: 1.02 };

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) throw new Error("ELEVENLABS_API_KEY is missing. Add it to video/.env");
const client = new ElevenLabsClient({ apiKey });

/** The walkthrough's voice, as saved by voice/generate.ts (this API key can't list voices). */
const voiceId = (
    JSON.parse(readFileSync(resolve(ROOT, "public", "voice", "en", "manifest.json"), "utf8")) as {
        voice: { id: string };
    }
).voice.id;

mkdirSync(OUT, { recursive: true });
const ids = (values.ad ? [values.ad] : Object.keys(AD_SCRIPTS)) as AdId[];

for (const id of ids) {
    const script = AD_SCRIPTS[id];
    if (!script) throw new Error(`Unknown ad "${id}"`);
    const mp3 = resolve(OUT, `${id}.mp3`);
    const meta = resolve(OUT, `${id}.meta.json`);
    const known = existsSync(meta)
        ? (JSON.parse(readFileSync(meta, "utf8")) as { line: string })
        : null;
    if (!values.force && !values.ad && known?.line === script.line && existsSync(mp3)) {
        console.log(`skip  ${id}  (line unchanged)`);
        continue;
    }
    // Leading pause ("… ") keeps the first syllable from being clipped.
    const res = await client.textToSpeech.convertWithTimestamps(voiceId, {
        text: `… ${script.line}`,
        modelId: base.modelId,
        languageCode: base.languageCode,
        outputFormat: "mp3_44100_128",
        voiceSettings: settings,
        seed: values.seed ? Number(values.seed) : base.seed,
    });
    const a = res.alignment ?? res.normalizedAlignment;
    const timing = {
        characters: a?.characters ?? [],
        starts: a?.characterStartTimesSeconds ?? [],
        ends: a?.characterEndTimesSeconds ?? [],
    };
    writeFileSync(mp3, Buffer.from(res.audioBase64, "base64"));
    writeFileSync(resolve(OUT, `${id}.json`), JSON.stringify(timing));
    const duration = Math.max(...timing.ends);
    writeFileSync(meta, JSON.stringify({ line: script.line, duration, settings }, null, 4));

    const heard = (await client.speechToText.convert({
        file: new Blob([readFileSync(mp3)], { type: "audio/mpeg" }),
        modelId: "scribe_v1",
        languageCode: "en",
    })) as { text?: string };
    console.log(`done  ${id}  ${duration.toFixed(2)}s\n  heard: ${heard.text}\n`);
}
