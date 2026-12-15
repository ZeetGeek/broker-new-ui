// Cook harness: mark scale sweep at 16 and 48, per palette.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "cook/stills/r01");
const TILE = 512;
const SCALES = [0.94, 1.05, 1.15];
const PALS = [
    { file: "favicon-dark-tile.svg", bg: "#F1F3F4" },
    { file: "favicon-light-tile.svg", bg: "#202124" },
];

const restyle = (svg, scale) => {
    const x = (TILE - 367 * scale) / 2;
    const y = (TILE - 354 * scale) / 2;
    return svg.replace(/translate\([^"]*\) scale\([^"]*\)/, `translate(${x} ${y}) scale(${scale})`);
};

const ROW = 84;
const comps = [];
let y = 0;
for (const p of PALS) {
    const base = await fs.readFile(path.join(ROOT, "public/logo", p.file), "utf8");
    comps.push({
        input: await sharp({ create: { width: 420, height: ROW, channels: 4, background: p.bg } }).png().toBuffer(),
        left: 0,
        top: y,
    });
    let x = 20;
    for (const s of SCALES) {
        const svg = restyle(base, s);
        const big = await sharp(Buffer.from(svg)).resize(48, 48).png().toBuffer();
        const small = await sharp(Buffer.from(svg)).resize(16, 16).png().toBuffer();
        comps.push({ input: small, left: x, top: y + 34 });
        comps.push({ input: big, left: x + 24, top: y + 18 });
        x += 96;
    }
    y += ROW;
}
await sharp({ create: { width: 420, height: y, channels: 4, background: "#fff" } })
    .composite(comps)
    .png()
    .toFile(path.join(OUT, "scale-sweep.png"));
console.log("scale-sweep written");
