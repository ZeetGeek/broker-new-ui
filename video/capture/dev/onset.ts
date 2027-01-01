/** First 400 ms of each take in 10 ms blocks (dB): node capture/dev/onset.ts en */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
const ROOT = resolve(import.meta.dirname, "../..");
const FF = resolve(ROOT, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const lang = process.argv[2] ?? "en";
for (let n = 1; n <= 10; n++) {
    const id = `scene-${String(n).padStart(2, "0")}`;
    const wav = execFileSync(
        FF,
        [
            "-v",
            "error",
            "-i",
            resolve(ROOT, `public/voice/${lang}/${id}.mp3`),
            "-ac",
            "1",
            "-ar",
            "48000",
            "-c:a",
            "pcm_s16le",
            "-f",
            "wav",
            "-",
        ],
        { maxBuffer: 1 << 30 },
    );
    const d = wav.indexOf("data", 12) + 8;
    const out: string[] = [];
    for (let b = 0; b < 40; b++) {
        let s = 0;
        for (let i = 0; i < 480; i++) {
            const v = wav.readInt16LE(d + (b * 480 + i) * 2) / 32768;
            s += v * v;
        }
        out.push(String(Math.round(10 * Math.log10(s / 480 + 1e-12))));
    }
    console.log(id, out.join(" "));
}
