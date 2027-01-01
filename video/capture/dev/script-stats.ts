/** Scene count and characters of a script: node capture/dev/script-stats.ts hi */
import { resolve } from "node:path";
import { readScript } from "../../voice/script-parser.ts";
const s = readScript(
    (process.argv[2] ?? "en") as "en" | "hi",
    resolve(import.meta.dirname, "../.."),
);
for (const x of s) console.log(x.id, x.spokenText.length);
console.log(
    "scenes",
    s.length,
    "total chars",
    s.reduce((a, x) => a + x.spokenText.length, 0),
);
