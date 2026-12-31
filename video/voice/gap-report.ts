/** Report inserted silences and scene-to-scene voice gaps: node voice/gap-report.ts en */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { FPS, toWords, voiceToScene, type Anchor } from "../src/timeline.ts";

const lang = process.argv[2] ?? "en";
const dir = resolve(import.meta.dirname, "../public/voice", lang);
const tl = JSON.parse(readFileSync(resolve(dir, "timeline.json"), "utf8"));
type Piece = { from: number; to: number; r0: number; r1: number };
const scenes = (tl.scenes ?? tl) as {
    id: string;
    start: number;
    durationInFrames: number;
    anchors: Anchor[];
    words?: ReturnType<typeof toWords>;
    video?: Piece[];
}[];
let prevEnd = 0;
let totalInserted = 0;
for (const s of scenes) {
    const words =
        s.words ?? toWords(JSON.parse(readFileSync(resolve(dir, `${s.id}.json`), "utf8")));
    const start = s.start / FPS;
    const first = start + voiceToScene(s.anchors, words[0].start);
    const last = start + voiceToScene(s.anchors, words[words.length - 1].end);
    const gaps: string[] = [];
    for (let i = 1; i < s.anchors.length; i++) {
        const a = s.anchors[i],
            p = s.anchors[i - 1];
        const extra = a.t - p.t - (a.voiceAt - p.voiceAt);
        if (extra > 0.05) {
            const w = words.find((w) => w.start >= a.voiceAt - 0.01);
            gaps.push(`+${extra.toFixed(1)}s before "${w?.text}"`);
            totalInserted += extra;
        }
    }
    console.log(
        `${s.id} start ${start.toFixed(1)}  silence-from-prev-scene ${(first - prevEnd).toFixed(1)}s  first-word-after-cut ${(first - start).toFixed(1)}s`,
    );
    if (gaps.length) console.log("    " + gaps.join("\n    "));
    if (s.video) {
        let held = 0,
            cut = 0,
            maxSpeed = 0;
        s.video.forEach((p, i) => {
            const sp = (p.r1 - p.r0) / (p.to - p.from);
            if (sp === 0) held += p.to - p.from;
            else maxSpeed = Math.max(maxSpeed, sp);
            const prev = s.video![i - 1];
            if (prev && p.r0 - prev.r1 > 0.02) cut += p.r0 - prev.r1;
        });
        console.log(
            `    video: held ${held.toFixed(1)}s, cut ${cut.toFixed(1)}s of idle recording, fastest ${maxSpeed.toFixed(2)}x`,
        );
    }
    prevEnd = last;
}
console.log(`total inserted silence ${totalInserted.toFixed(1)}s`);
