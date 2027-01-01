// Cook harness: contact sheet, one row per palette, sizes 16/32/48.
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const R = (p) => path.join(ROOT, "cook/stills/r01", p);

const ROWS = [
    { icon: "favicon-dark-tile", bg: "#F1F3F4" },
    { icon: "favicon-light-tile", bg: "#202124" },
];
const SIZES = [16, 32, 48];
const ROW_H = 64;
const PAD = 16;

const rowWidth = PAD * 2 + SIZES.reduce((w, s) => w + s + 14, 0) - 14;
const comps = [];
let y = 0;
for (const row of ROWS) {
    comps.push({
        input: await sharp({ create: { width: rowWidth, height: ROW_H, channels: 4, background: row.bg } }).png().toBuffer(),
        left: 0,
        top: y,
    });
    let x = PAD;
    for (const s of SIZES) {
        comps.push({ input: await sharp(R(`${row.icon}-${s}.png`)).toBuffer(), left: x, top: y + (ROW_H - s) / 2 });
        x += s + 14;
    }
    y += ROW_H;
}

await sharp({ create: { width: rowWidth, height: y, channels: 4, background: "#FFFFFF" } })
    .composite(comps)
    .png()
    .toFile(R("sheet.png"));

// Side by side: shipped app icon (R01) against the new dark tile, true 512.
const ref = await sharp(path.join(ROOT, "cook/refs/R01.png")).resize(512, 512).png().toBuffer();
const next = await sharp(R("favicon-dark-tile-512.png")).resize(512, 512).png().toBuffer();
await sharp({ create: { width: 1040, height: 512, channels: 4, background: "#FFFFFF" } })
    .composite([
        { input: ref, left: 0, top: 0 },
        { input: next, left: 528, top: 0 },
    ])
    .png()
    .toFile(R("compare-512.png"));

console.log("sheet + compare written");

// 16px nearest zoom, one tile per palette.
const zoomDark = await sharp(await sharp(R("favicon-dark-tile-16.png")).toBuffer())
    .resize(240, 240, { kernel: "nearest" })
    .png()
    .toBuffer();
const zoomLight = await sharp(await sharp(R("favicon-light-tile-16.png")).toBuffer())
    .resize(240, 240, { kernel: "nearest" })
    .png()
    .toBuffer();
await sharp({ create: { width: 496, height: 240, channels: 4, background: "#F1F3F4" } })
    .composite([
        { input: zoomDark, left: 0, top: 0 },
        { input: zoomLight, left: 256, top: 0 },
    ])
    .png()
    .toFile(R("zoom-16.png"));
console.log("zoom written");
