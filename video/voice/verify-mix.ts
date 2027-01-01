/**
 * Check the mixed narration by ear-proxy: transcribe it locally with whisper.cpp and compare the words
 * with the script, scene by scene. Flags repeated, missing and extra words.
 *
 *   node voice/verify-mix.ts --lang en
 *
 * First run downloads whisper.cpp and the small.en model into capture/out/whisper (gitignored).
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { downloadWhisperModel, installWhisperCpp, transcribe } from "@remotion/install-whisper-cpp";

import { FPS, type TimelineScene } from "../src/timeline.ts";
import { readScript, type Lang } from "./script-parser.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FFMPEG = resolve(ROOT, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const { values } = parseArgs({ options: { lang: { type: "string", default: "en" } } });
const lang = values.lang as Lang;

const dir = resolve(ROOT, "capture/out/whisper");
mkdirSync(dir, { recursive: true });
const whisperPath = resolve(dir, "whisper.cpp");
await installWhisperCpp({ to: whisperPath, version: "1.5.5", printOutput: false });
const model = lang === "en" ? "small.en" : "small";
await downloadWhisperModel({ model, folder: whisperPath, printOutput: false });

const norm = (w: string) =>
    w
        .toLowerCase()
        .replace(/’/g, "'")
        .replace(/[^\p{L}\p{M}\p{N}']/gu, "");
const numberWords: Record<string, string> = {
    "60": "sixty",
    "940": "nineforty",
    "941": "nineforty",
};
const words = (s: string) =>
    s
        .split(/\s+/)
        .map(norm)
        .map((w) => numberWords[w] ?? w)
        .filter(Boolean);

const timeline = JSON.parse(
    readFileSync(resolve(ROOT, "public/voice", lang, "timeline.json"), "utf8"),
) as {
    scenes: TimelineScene[];
};
const script = readScript(lang, ROOT);

/**
 * Each scene is cut out of the mix and transcribed on its own: whisper's timestamps drift over a
 * four-minute file, which blames words on the wrong scene. Slices skip the crossfade overlap.
 */
const hear = async (from: number, seconds: number): Promise<string> => {
    const slice = resolve(dir, `slice-${lang}.wav`);
    execFileSync(FFMPEG, [
        "-y",
        "-v",
        "error",
        "-ss",
        from.toFixed(3),
        "-t",
        seconds.toFixed(3),
        "-i",
        resolve(ROOT, "public/voice", lang, "narration.wav"),
        "-ar",
        "16000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        slice,
    ]);
    const { transcription } = await transcribe({
        inputPath: slice,
        whisperPath,
        whisperCppVersion: "1.5.5",
        model,
        language: lang === "en" ? "en" : "hi",
        tokenLevelTimestamps: false,
        printOutput: false,
    });
    return transcription
        .map((t) => t.text)
        .join("")
        .replace(/\[[A-Z_]+\]/g, " ");
};

let problems = 0;
for (const [k, scene] of timeline.scenes.entries()) {
    // Start a little early: whisper drops a word spoken in the first instant of a slice.
    const from = Math.max(0, scene.start / FPS - 0.5);
    const next = timeline.scenes[k + 1];
    const to = (next ? next.start : scene.start + scene.durationInFrames) / FPS;
    // The words as mixed (connecting line included); older timelines fall back to the script.
    const expected = words(
        scene.words?.map((w) => w.text).join(" ") ??
            script.find((s) => s.id === scene.id)?.spokenText ??
            "",
    );
    const got = words(await hear(from, to - from));
    // Word-level diff (LCS) so a repeat or a skip shows exactly where it is.
    const n = expected.length;
    const m = got.length;
    const dp = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--)
        for (let j = m - 1; j >= 0; j--)
            dp[i][j] =
                expected[i] === got[j]
                    ? dp[i + 1][j + 1] + 1
                    : Math.max(dp[i + 1][j], dp[i][j + 1]);
    const issues: string[] = [];
    let i = 0;
    let j = 0;
    while (i < n || j < m) {
        if (i < n && j < m && expected[i] === got[j]) {
            i++;
            j++;
        } else if (j < m && (i >= n || dp[i][j + 1] >= dp[i + 1][j])) {
            issues.push(`+${got[j++]}`);
        } else {
            issues.push(`-${expected[i++]}`);
        }
    }
    const match = n ? Math.round((dp[0][0] / n) * 100) : 100;
    problems += issues.length;
    console.log(`${scene.id}  ${match}% match  ${issues.length ? issues.join(" ") : "clean"}`);
}
console.log(
    problems
        ? `\n${problems} word differences (some are transcription noise: check by ear).`
        : "\nAll scenes match the script.",
);
