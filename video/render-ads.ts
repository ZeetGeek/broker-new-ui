/**
 * Render the four ads and master their audio to -14 LUFS (where Meta and YouTube play back).
 *
 *   node render-ads.ts                 all four
 *   node render-ads.ts Ad-Meta-9x16    one
 *
 * Writes out/ads/<id>.mp4. Needs ffmpeg on PATH.
 */
import { execFileSync } from "node:child_process";
import { mkdirSync, renameSync, rmSync } from "node:fs";

const ALL = ["Ad-Meta-9x16", "Ad-Meta-4x5", "Ad-Google-16x9", "Ad-Google-9x16"];
const ids = process.argv.slice(2).length ? process.argv.slice(2) : ALL;
mkdirSync("out/ads", { recursive: true });

for (const id of ids) {
    const raw = `out/ads/${id}.raw.mp4`;
    const out = `out/ads/${id}.mp4`;
    execFileSync(
        "npx",
        ["remotion", "render", "src/index.ts", id, raw, "--crf=18", "--log=error"],
        { stdio: "inherit", shell: true },
    );
    execFileSync(
        "ffmpeg",
        [
            "-v",
            "error",
            "-y",
            "-i",
            raw,
            "-c:v",
            "copy",
            "-af",
            "loudnorm=I=-14:TP=-1.5:LRA=11",
            "-ar",
            "48000",
            "-c:a",
            "aac",
            "-b:a",
            "192k",
            "-movflags",
            "+faststart",
            `${out}.tmp.mp4`,
        ],
        { stdio: "inherit" },
    );
    rmSync(raw);
    renameSync(`${out}.tmp.mp4`, out);
    console.log(`done  ${out}`);
}
