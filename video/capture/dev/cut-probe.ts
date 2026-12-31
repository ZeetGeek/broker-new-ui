/** Energy around each segment cut in the voice takes: node capture/dev/cut-probe.ts en */
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { toWords, type Timing, type TimelineScene } from "../../src/timeline.ts";
const lang = process.argv[2] ?? "en";
const ROOT = resolve(import.meta.dirname, "../..");
const FF = resolve(ROOT, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const R = 48000;
const tl = JSON.parse(
    readFileSync(resolve(ROOT, `public/voice/${lang}/timeline.json`), "utf8"),
) as { scenes: TimelineScene[] };
const db = (pcm: Float32Array, a: number, b: number) => {
    let s = 0;
    for (let i = Math.max(0, a); i < b; i++) s += pcm[i] ** 2;
    return (10 * Math.log10(s / Math.max(1, b - a) + 1e-12)).toFixed(0);
};
for (const sc of tl.scenes) {
    if (sc.anchors.length < 2) continue;
    const wav = execFileSync(
        FF,
        [
            "-v",
            "error",
            "-i",
            resolve(ROOT, `public/voice/${lang}/${sc.id}.mp3`),
            "-ac",
            "1",
            "-ar",
            String(R),
            "-c:a",
            "pcm_s16le",
            "-f",
            "wav",
            "-",
        ],
        { maxBuffer: 1 << 30 },
    );
    const d = wav.indexOf("data", 12) + 8;
    const pcm = new Float32Array((wav.length - d) >> 1);
    for (let i = 0; i < pcm.length; i++) pcm[i] = wav.readInt16LE(d + i * 2) / 32768;
    const words = toWords(
        JSON.parse(
            readFileSync(resolve(ROOT, `public/voice/${lang}/${sc.id}.json`), "utf8"),
        ) as Timing,
    );
    for (const a of sc.anchors.slice(1)) {
        const i = words.findIndex((w) => Math.abs(w.start - a.voiceAt) < 1e-6);
        const prev = words[i - 1];
        const s = Math.round(a.voiceAt * R);
        // first 10ms block that rises above -40 dB in the 300 ms before the aligned start: real onset
        let onset = s;
        for (let k = Math.round((prev?.end ?? a.voiceAt - 0.3) * R); k < s + 0.1 * R; k += 480) {
            if (Number(db(pcm, k, k + 480)) > -40) {
                onset = k;
            } else if (k < s) onset = s;
        }
        console.log(
            `${sc.id} "${words[i]?.text}" gap ${((a.voiceAt - (prev?.end ?? 0)) * 1000).toFixed(0)}ms  pre30 ${db(pcm, s - 1440, s)}dB  post30 ${db(pcm, s, s + 1440)}dB  -80..-50ms ${db(pcm, s - 3840, s - 2400)}dB`,
        );
    }
}
