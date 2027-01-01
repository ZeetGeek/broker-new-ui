// Cook harness: A/B the tile geometry at true 16px / 32px.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "cook/stills/r01");

const MARK = /<g[^>]*>[\s\S]*<\/g>/;
const svgOf = (file) => fs.readFile(path.join(ROOT, "public/logo", file), "utf8");

const VARIANTS = [
    { id: "A-s94-r96", scale: 0.94, radius: 96 },
    { id: "B-s100-r96", scale: 1, radius: 96 },
    { id: "C-s100-r80", scale: 1, radius: 80 },
    { id: "D-s90-r112", scale: 0.9, radius: 112 },
    { id: "E-s90-r0", scale: 0.9, radius: 0 },
];

/** Rewrite a built SVG's rect radius and group transform for a variant. */
function restyle(svg, { scale, radius }) {
    const TILE = 512;
    const x = (TILE - 367 * scale) / 2;
    const y = (TILE - 354 * scale) / 2;
    return svg
        .replace(/rx="[^"]*"/, `rx="${radius}"`)
        .replace(/transform="translate\([^"]*\) scale\([^"]*\)"/, `transform="translate(${x} ${y}) scale(${scale})"`);
}

const palettes = [
    { id: "dark-tile", file: "favicon-dark-tile.svg", strip: "#F1F3F4" },
    { id: "light-tile", file: "favicon-light-tile.svg", strip: "#202124" },
];

const built = [];
for (const p of palettes) {
    const base = await svgOf(p.file);
    for (const v of VARIANTS) {
        const svg = restyle(base, v);
        const p16 = await sharp(Buffer.from(svg)).resize(16, 16).png().toBuffer();
        const p32 = await sharp(Buffer.from(svg)).resize(32, 32).png().toBuffer();
        built.push({ key: `${p.id}-${v.id}`, p16, p32, strip: p.strip });
    }
}

const PAD = 14;
const ROW_H = 64;
const CELL = 64;
const width = PAD * 2 + built.length * (CELL + 10) - 10;
const height = PAD * 2 + ROW_H * 2 + 8;

const composites = [];
let x = PAD;
for (const b of built) {
    composites.push({ input: b.p16, left: x + (CELL - 16) / 2, top: PAD + (ROW_H - 16) / 2 });
    composites.push({ input: b.p32, left: x + (CELL - 32) / 2, top: PAD + ROW_H + 8 + (ROW_H - 32) / 2 });
    x += CELL + 10;
}

await sharp({ create: { width, height, channels: 4, background: "#FFFFFF" } })
    .composite([
        { input: await sharp({ create: { width, height: PAD + ROW_H + 4, channels: 4, background: "#F1F3F4" } }).png().toBuffer(), left: 0, top: 0 },
        { input: await sharp({ create: { width, height: height - (PAD + ROW_H + 4), channels: 4, background: "#202124" } }).png().toBuffer(), left: 0, top: PAD + ROW_H + 4 },
        ...composites,
    ])
    .png()
    .toFile(path.join(OUT, "variants.png"));

// Per-variant nearest zooms at 8x for pixel-level judgement, one row per palette.
async function zoomRow(id, file, bg) {
    const base = await svgOf(file);
    const v = VARIANTS.find((x2) => x2.id === id);
    const png = await sharp(Buffer.from(restyle(base, v))).resize(16, 16).png().toBuffer();
    return sharp(png).resize(160, 160, { kernel: "nearest" }).png().toBuffer();
}

const rows = [];
for (const p of palettes) {
    const row = await Promise.all(VARIANTS.map((v) => zoomRow(v.id, p.file, p.strip)));
    rows.push({ p, row });
}
const zoomW = 160 * VARIANTS.length + 12 * (VARIANTS.length - 1);
const zoomH = 2 * (160 + 40);
const zoomComps = [];
let y = 0;
for (const { p, row } of rows) {
    const bg = await sharp({ create: { width: zoomW, height: 180, channels: 4, background: p.strip } }).png().toBuffer();
    zoomComps.push({ input: bg, left: 0, top: y });
    let zx = 0;
    for (const img of row) {
        zoomComps.push({ input: img, left: zx, top: y + 10 });
        zx += 172;
    }
    y += 180;
}
await sharp({ create: { width: zoomW, height: zoomH, channels: 4, background: "#FFFFFF" } })
    .composite(zoomComps)
    .png()
    .toFile(path.join(OUT, "variants-zoom.png"));

console.log("variants + variants-zoom written");
