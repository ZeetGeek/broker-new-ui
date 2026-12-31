/**
 * Generate the short connecting lines that open some scenes (voice/intros.json), in the same voice,
 * model, seed and settings as the main takes. voice/mix.ts plays each one just before its scene's take.
 *
 *   node voice/intros.ts --lang en            lines that have no audio yet
 *   node voice/intros.ts --lang en --force    all of them
 *
 * Writes public/voice/<lang>/intro/scene-NN.mp3 + scene-NN.json (character timings).
 */
import "dotenv/config";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { values } = parseArgs({
    options: {
        lang: { type: "string", default: "en" },
        force: { type: "boolean", default: false },
    },
});
const lang = values.lang as "en" | "hi";
const config = JSON.parse(readFileSync(resolve(ROOT, "voice/voices.json"), "utf8"))[lang];
const intros = JSON.parse(readFileSync(resolve(ROOT, "voice/intros.json"), "utf8"))[lang] as Record<
    string,
    string
>;
const voiceDir = resolve(ROOT, "public/voice", lang);
const outDir = resolve(voiceDir, "intro");
mkdirSync(outDir, { recursive: true });

const client = new ElevenLabsClient({ apiKey: process.env.ELEVENLABS_API_KEY! });
const { voices } = await client.voices.getAll();
const voice = voices.find(
    (v) => v.name?.toLowerCase().split(/[\s-]/)[0] === config.voiceName.toLowerCase(),
);
if (!voice?.voiceId) throw new Error(`Voice ${config.voiceName} not found`);

for (const [id, line] of Object.entries(intros)) {
    const mp3 = resolve(outDir, `${id}.mp3`);
    if (existsSync(mp3) && !values.force) {
        console.log(`skip  ${id}`);
        continue;
    }
    // The scene's own first sentence as context, so the line leads into it in the same tone.
    const main = JSON.parse(readFileSync(resolve(voiceDir, `${id}.json`), "utf8")).characters.join(
        "",
    );
    const nextText = main.replace(/^…\s*/, "").split(/\n+/)[0];
    const res = await client.textToSpeech.convertWithTimestamps(voice.voiceId, {
        // A leading pause stops the first sound starting clipped at sample 0; the mixer trims it.
        text: `… ${line}`,
        modelId: config.modelId,
        languageCode: config.languageCode,
        outputFormat: "mp3_44100_128",
        voiceSettings: config.settings,
        seed: config.seed,
        nextText,
    });
    const a = res.alignment ?? res.normalizedAlignment;
    writeFileSync(mp3, Buffer.from(res.audioBase64, "base64"));
    writeFileSync(
        resolve(outDir, `${id}.json`),
        JSON.stringify({
            characters: a?.characters ?? [],
            starts: a?.characterStartTimesSeconds ?? [],
            ends: a?.characterEndTimesSeconds ?? [],
        }),
    );
    console.log(
        `ok    ${id}  ${Math.max(...(a?.characterEndTimesSeconds ?? [0])).toFixed(2)}s  ${line}`,
    );
}
