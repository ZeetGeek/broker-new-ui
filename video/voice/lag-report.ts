/** Where the walkthrough can feel laggy: frozen picture, jumps, fast play, audio gaps. node voice/lag-report.ts en */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FPS, voiceToScene, type TimelineScene } from "../src/timeline.ts";
const lang = process.argv[2] ?? "en";
const root = resolve(import.meta.dirname, "..");
const tl = JSON.parse(
    readFileSync(resolve(root, "public/voice", lang, "timeline.json"), "utf8"),
) as { scenes: TimelineScene[] };
let prevEnd = 0;
for (const s of tl.scenes) {
    const t0 = s.start / FPS;
    const words = s.words!;
    const first = t0 + voiceToScene(s.anchors, words[0].start);
    const last = t0 + voiceToScene(s.anchors, words[words.length - 1].end);
    const notes: string[] = [`audio gap from previous scene ${(first - prevEnd).toFixed(2)}s`];
    if (s.video) {
        const rec = JSON.parse(
            readFileSync(resolve(root, "public/recordings", lang, s.id, "events.json"), "utf8"),
        );
        const dur = rec.durationSeconds;
        for (const [i, p] of s.video.entries()) {
            const sp = (p.r1 - p.r0) / (p.to - p.from);
            const at = (t0 + p.from).toFixed(1);
            const word = words.find((w) => voiceToScene(s.anchors, w.end) >= p.from)?.text ?? "";
            if (sp === 0 && p.to - p.from > 0.3)
                notes.push(
                    `FREEZE ${(p.to - p.from).toFixed(2)}s at ${at}s (${i === 0 ? "scene start" : "mid"}) near "${word}"`,
                );
            if (p.r1 > dur + 0.05)
                notes.push(
                    `FREEZE end: recording over at ${(t0 + p.from + (dur - p.r0) / (sp || 1)).toFixed(1)}s, held ${((p.r1 - dur) / (sp || 1)).toFixed(2)}s`,
                );
            if (sp > 1.35)
                notes.push(
                    `fast ${sp.toFixed(2)}x for ${(p.to - p.from).toFixed(2)}s at ${at}s near "${word}"`,
                );
            const prev = s.video[i - 1];
            if (prev && p.r0 - prev.r1 > 0.05)
                notes.push(`jump +${(p.r0 - prev.r1).toFixed(2)}s of recording at ${at}s`);
        }
    }
    for (let i = 1; i < s.anchors.length; i++) {
        const a = s.anchors[i],
            p = s.anchors[i - 1];
        const extra = a.t - p.t - (a.voiceAt - p.voiceAt);
        if (extra > 0.3) notes.push(`breath +${extra.toFixed(2)}s at ${(t0 + a.t).toFixed(1)}s`);
    }
    console.log(`${s.id} @${t0.toFixed(1)}s\n   ${notes.join("\n   ")}`);
    prevEnd = last;
}
