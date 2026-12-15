// Cook harness: clean candidate comparison, one row per palette.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "cook/stills/r01");
const TILE = 512;

const CANDIDATES = [
    { id: "A", scale: 0.94, radius: 96 },
    { id: "B", scale: 1, radius: 96 },
    { id: "C", scale: 0.94, radius: 112 },
];

const palettes = [
    { id: "dark-tile", file: "favicon-dark-tile.svg", strip: "#F1F3F4", label: "light chrome" },
    { id: "light-tile", file: "favicon-light-tile.svg", strip: "#202124", label: "dark chrome" },
];

function restyle(svg, { scale, radius }) {
    const x = (TILE - 367 * scale) / 2;
    const y = (TILE - 354 * scale) / 2;
    return svg
        .replace(/rx="[^"]*"/, `rx="${radius}"`)
        .replace(/transform="translate\([^"]*\) scale\([^"]*\)"/, `transform="translate(${x} ${y}) scale(${scale})"`);
}

const SIZES = [16, 32, 48];
const ROW_H = 60;
const PAD = 12;
const widths = CANDIDATES.map(() => SIZES.reduce((w, s) => w + s + 10, 0) + 10);
const sheetW = PAD * 2 + widths.reduce((a, b) => a + b + 18, 0);

const comps = [];
let y = 0;
for (const p of palettes) {
    const base = await fs.readFile(path.join(ROOT, "public/logo", p.file), "utf8");
    const bg = await sharp({ create: { width: sheetW, height: ROW_H, channels: 4, background: p.strip } }).png().toBuffer();
    comps.push({ input: bg, left: 0, top: y });
    let x = PAD;
    for (const c of CANDIDATES) {
        const svg = restyle(base, c);
        let ix = x;
        for (const s of SIZES) {
            const buf = await sharp(Buffer.from(svg)).resize(s, s).png().toBuffer();
            comps.push({ input: buf, left: ix, top: y + (ROW_H - s) / 2 });
            ix += s + 10;
        }
        x += widths[CANDIDATES.indexOf(c)] + 18;
    }
    y += ROW_H;
}

await sharp({ create: { width: sheetW, height: y, channels: 4, background: "#FFFFFF" } })
    .composite(comps)
    .png()
    .toFile(path.join(OUT, "candidates.png"));

console.log("candidates written", { sheetW, sheetH: y });
