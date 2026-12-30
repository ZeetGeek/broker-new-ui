/**
 * Check generated narration by transcribing it back with ElevenLabs speech-to-text.
 *
 *   node voice/verify.ts --lang en
 *
 * Flags scenes where an audio tag was read out loud (e.g. "quietly" spoken as a word)
 * or where the transcript drifts far from the script.
 */
import "dotenv/config";

import { readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

import { type Lang, readScript } from "./script-parser.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const { values } = parseArgs({ options: { lang: { type: "string", default: "en" } } });
const lang = values.lang as Lang;

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) throw new Error("ELEVENLABS_API_KEY is missing. Add it to video/.env");
const client = new ElevenLabsClient({ apiKey });

const words = (text: string): string[] =>
    text
        .toLowerCase()
        .normalize("NFKC")
        .replace(/[^\p{L}\p{N}\s']/gu, " ")
        .split(/\s+/)
        .filter(Boolean);

/** Share of script words that appear in the transcript (order ignored). */
function coverage(script: string[], heard: string[]): number {
    const pool = new Map<string, number>();
    for (const w of heard) pool.set(w, (pool.get(w) ?? 0) + 1);
    let hit = 0;
    for (const w of script) {
        const n = pool.get(w) ?? 0;
        if (n > 0) {
            hit++;
            pool.set(w, n - 1);
        }
    }
    return script.length ? hit / script.length : 1;
}

let problems = 0;
for (const scene of readScript(lang, ROOT)) {
    const mp3 = resolve(ROOT, "public", "voice", lang, `${scene.id}.mp3`);
    const file = new Blob([readFileSync(mp3)], { type: "audio/mpeg" });
    const result = (await client.speechToText.convert({
        file,
        modelId: "scribe_v1",
        languageCode: lang,
    })) as {
        text?: string;
    };
    const heard = words(result.text ?? "");

    const tagWords = [...scene.voiceLine.matchAll(/\[([^\]]+)\]/g)]
        .flatMap((m) => words(m[1]))
        .filter((w) => !words(scene.spokenText).includes(w));
    const spokenTags = [...new Set(tagWords.filter((w) => heard.includes(w)))];
    const score = coverage(words(scene.spokenText), heard);

    const flags: string[] = [];
    if (spokenTags.length) flags.push(`tag read aloud: ${spokenTags.join(", ")}`);
    if (score < 0.9) flags.push(`only ${(score * 100).toFixed(0)}% of script words heard`);
    if (flags.length) problems++;
    console.log(
        `${flags.length ? "CHECK" : "ok   "}  ${scene.id}  ${(score * 100).toFixed(0)}%  ${flags.join("; ")}`,
    );
}

console.log(
    problems
        ? `\n${problems} scene(s) need a listen or a re-take.`
        : "\nAll scenes match the script.",
);
process.exitCode = problems ? 1 : 0;
