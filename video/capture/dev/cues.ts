import { loadCues } from "../lib/cues.ts";
const [scene, ...phrases] = process.argv.slice(2);
const c = loadCues("en", scene);
console.log("duration", c.duration);
for (const p of phrases) console.log(c.at(p).toFixed(2), "-", c.end(p).toFixed(2), p);
