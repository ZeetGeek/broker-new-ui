/** Speech rate of the first 3 words vs the rest of each take: node voice/onset-report.ts en */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { toWords } from "../src/timeline.ts";
const lang = process.argv[2] ?? "en";
const dir = resolve(import.meta.dirname, "../public/voice", lang);
const m = JSON.parse(readFileSync(resolve(dir, "manifest.json"), "utf8"));
for (const s of m.scenes) {
    const t = JSON.parse(readFileSync(resolve(dir, `${s.id}.json`), "utf8"));
    const w = toWords(t);
    const chars = (ws: typeof w) => ws.reduce((n, x) => n + x.text.length, 0);
    const head = w.slice(0, 3),
        rest = w.slice(3);
    const rate = (ws: typeof w) => chars(ws) / ws.reduce((n, x) => n + (x.end - x.start), 0);
    const r1 = rate(head),
        r2 = rate(rest);
    console.log(
        `${s.id} first word at ${w[0].start.toFixed(2)}s  head ${r1.toFixed(1)} ch/s  rest ${r2.toFixed(1)} ch/s  ratio ${(r1 / r2).toFixed(2)}  "${head.map((x) => x.text).join(" ")}"`,
    );
}
