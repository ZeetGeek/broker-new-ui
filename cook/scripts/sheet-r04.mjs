// Cook harness: round 04 sheet, transparent marks on real tab-strip colours.
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const R = (p) => path.join(ROOT, "cook/stills/r04", p);

const ROWS = [
    { icon: "favicon-on-light", bg: "#F1F3F4" },
    { icon: "favicon-on-dark", bg: "#202124" },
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

const zoom = async (name, size = 240) =>
    sharp(await sharp(R(`${name}-16.png`)).toBuffer()).resize(size, size, { kernel: "nearest" }).png().toBuffer();
const zoomLight = await sharp({ create: { width: 240, height: 240, channels: 4, background: "#F1F3F4" } })
    .composite([{ input: await zoom("favicon-on-light"), left: 0, top: 0 }])
    .png()
    .toBuffer();
const zoomDark = await sharp({ create: { width: 240, height: 240, channels: 4, background: "#202124" } })
    .composite([{ input: await zoom("favicon-on-dark"), left: 0, top: 0 }])
    .png()
    .toBuffer();
await sharp({ create: { width: 496, height: 240, channels: 4, background: "#FFFFFF" } })
    .composite([
        { input: zoomLight, left: 0, top: 0 },
        { input: zoomDark, left: 256, top: 0 },
    ])
    .png()
    .toFile(R("zoom-16.png"));

// Pair check: shipped app icon against the new transparent mark at 512.
const ref = await sharp(path.join(ROOT, "cook/refs/R01.png")).resize(512, 512).png().toBuffer();
const next = await sharp(path.join(ROOT, "public/logo/favicon-on-light.svg")).resize(512, 512).png().toBuffer();
await sharp({ create: { width: 1040, height: 512, channels: 4, background: "#EFEAE0" } })
    .composite([
        { input: ref, left: 0, top: 0 },
        { input: next, left: 528, top: 0 },
    ])
    .png()
    .toFile(R("compare-512.png"));

console.log("r04 sheet, zoom, compare written");
