/** Check every cue phrase in capture/scenes/<lang> exists in that scene's voice: node capture/dev/check-cues.ts hi */
import { readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";
import { ROOT } from "../lib/config.ts";
const lang = process.argv[2] ?? "hi";
const dir = resolve(ROOT, "capture/scenes", lang);
let bad = 0;
for (const f of readdirSync(dir).filter((f) => f.endsWith(".ts"))) {
    const id = f.replace(".ts", "");
    const src = readFileSync(resolve(dir, f), "utf8");
    const text = (
        JSON.parse(readFileSync(resolve(ROOT, "public/voice", lang, `${id}.json`), "utf8"))
            .characters as string[]
    )
        .join("")
        .toLowerCase();
    const phrases = [...src.matchAll(/(?:beat|cues\.at)\("([^"]+)"/g)].map((m) => m[1]);
    let last = -1;
    for (const p of phrases) {
        const i = text.indexOf(p.toLowerCase());
        if (i < 0) {
            console.log(`MISSING ${id}: "${p}"`);
            bad++;
            continue;
        }
        if (i < last) console.log(`order   ${id}: "${p}" comes before the previous cue`);
        last = Math.max(last, i);
    }
    console.log(`${id}: ${phrases.length} cues`);
}
process.exit(bad ? 1 : 0);
