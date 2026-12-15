// Cook harness: favicon candidates at true 16px, full-box scale.
import fs from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

const ROOT = path.resolve(import.meta.dirname, "../..");
const OUT = path.join(ROOT, "cook/stills/r05");

const MARK_PATH =
    "M86.2505 350.345C101.951 345.335 116.161 334.765 130.121 326.135C159.091 308.215 188.251 290.525 217.411 272.895C232.491 263.785 247.441 254.425 262.651 245.545C272.351 239.885 283.261 234.465 291.191 226.555C292.211 214.815 291.631 202.765 291.621 190.955C291.601 178.575 292.391 166.265 285.581 155.295C280.371 146.915 271.851 142.255 264.101 136.585C252.651 128.225 241.101 120.025 229.551 111.805C222.061 106.465 214.521 101.205 207.101 95.775C200.001 90.585 192.851 84.875 183.601 84.915C171.691 84.975 162.501 93.545 153.401 100.125C138.811 110.675 124.261 121.285 109.601 131.735C100.771 138.025 90.3605 143.785 83.6005 152.395C75.8405 162.285 75.5805 172.995 75.5705 185.005C75.5705 193.435 75.6005 201.875 75.5806 210.305C75.5305 240.965 75.6005 271.625 75.5405 302.275C75.5105 317.145 76.2606 332.285 75.2505 347.065C66.5206 345.515 58.3006 340.685 50.6106 335.845C26.4306 320.605 8.69054 294.715 2.71054 266.855C-1.04946 249.375 0.540554 230.765 0.580554 212.985C0.640554 182.475 -3.33945 149.755 8.75055 121.005C20.8606 92.215 47.1105 76.455 71.3805 58.885C85.0405 49.005 98.6006 39.005 112.331 29.225C125.531 19.815 138.151 10.125 153.701 4.86495C167.461 0.214953 182.401 -1.01504 196.791 0.804956C204.671 1.79496 212.661 3.94494 220.061 6.85494C239.151 14.3649 255.451 28.615 271.991 40.435C285.091 49.785 298.171 59.155 311.241 68.535C319.611 74.545 328.331 80.335 335.911 87.345C346.251 96.895 354.401 109.185 359.571 122.265C366.491 139.765 366.721 156.855 366.681 175.345C366.641 188.755 366.651 202.175 366.661 215.585C366.671 230.425 367.621 245.655 365.471 260.365C362.121 283.315 350.341 305.435 333.781 321.595C316.781 338.185 294.631 349.635 270.981 352.535C257.421 354.195 243.261 353.065 229.611 353.125C207.001 353.235 184.391 353.055 161.781 353.095C147.221 353.125 132.661 353.075 118.091 353.065C107.441 353.045 96.4106 353.545 86.2505 350.345Z";

const WEDGE =
    "M79.1205 355.245L289.121 229.245C322.121 207.245 358.121 179.245 368.121 161.245H381.121V377.245H79.1205V355.245Z";

const WINDOWS = [
    "M171.121 157.745H151.121C146.426 157.745 142.621 161.551 142.621 166.245V186.245C142.621 190.939 146.426 194.745 151.121 194.745H171.121C175.815 194.745 179.621 190.939 179.621 186.245V166.245C179.621 161.551 175.815 157.745 171.121 157.745Z",
    "M217.121 157.745H197.121C192.426 157.745 188.621 161.551 188.621 166.245V186.245C188.621 190.939 192.426 194.745 197.121 194.745H217.121C221.815 194.745 225.621 190.939 225.621 186.245V166.245C225.621 161.551 221.815 157.745 217.121 157.745Z",
    "M171.121 201.745H151.121C146.426 201.745 142.621 205.551 142.621 210.245V230.245C142.621 234.939 146.426 238.745 151.121 238.745H171.121C175.815 238.745 179.621 234.939 179.621 230.245V210.245C179.621 205.551 175.815 201.745 171.121 201.745Z",
    "M216.621 202.245H196.621C191.926 202.245 188.121 206.051 188.121 210.745V230.745C188.121 235.439 191.926 239.245 196.621 239.245H216.621C221.315 239.245 225.121 235.439 225.121 230.745V210.745C225.121 206.051 221.315 202.245 216.621 202.245Z",
];

const BOX = 512;
// Fill the box: 367 units wide -> 512.
const FILL = BOX / 367;

const CANDIDATES = [
    { id: "A-full", wedge: true, windows: true, scale: FILL },
    { id: "B-nowedge", wedge: false, windows: true, scale: FILL },
    { id: "C-nowin", wedge: false, windows: false, scale: FILL },
    { id: "D-wedge-noWin", wedge: true, windows: false, scale: FILL },
];

function svgFor(c, mark) {
    const x = (BOX - 367 * c.scale) / 2;
    const y = (BOX - 354 * c.scale) / 2;
    const wins = c.windows ? WINDOWS.map((d) => `<path d="${d}"/>`).join("") : "";
    const wedge = c.wedge
        ? `<g clip-path="url(#mclip)"><path d="${WEDGE}" fill="#FFFFFF" fill-opacity="0.22"/></g>`
        : "";
    return `<svg xmlns="http://www.w3.org/2000/svg" width="${BOX}" height="${BOX}" viewBox="0 0 ${BOX} ${BOX}"><clipPath id="mclip"><path d="${MARK_PATH}"/></clipPath><g transform="translate(${x} ${y}) scale(${c.scale})" fill="${mark}"><path d="${MARK_PATH}"/>${wedge}${wins}</g></svg>`;
}

await fs.mkdir(OUT, { recursive: true });

const PALS = [
    { name: "on-light", mark: "#1B7A5A", bg: "#F1F3F4" },
    { name: "on-dark", mark: "#EFEAE0", bg: "#202124" },
];
const SIZES = [16, 32, 48];
const CELL = 56;
const PAD = 10;

const rows = [];
for (const p of PALS) {
    const row = [];
    for (const c of CANDIDATES) {
        const svg = svgFor(c, p.mark);
        const imgs = [];
        for (const s of SIZES) imgs.push(await sharp(Buffer.from(svg)).resize(s, s).png().toBuffer());
        row.push(imgs);
    }
    rows.push({ p, row });
}

const width = PAD * 2 + CANDIDATES.length * (CELL + 12) - 12;
const height = PAD * 2 + rows.length * (CELL + 10) - 10;
const comps = [];
let y = PAD;
for (const { p, row } of rows) {
    comps.push({
        input: await sharp({ create: { width: width - PAD * 2, height: CELL, channels: 4, background: p.bg } }).png().toBuffer(),
        left: PAD,
        top: y,
    });
    let x = PAD;
    for (const imgs of row) {
        let ix = x;
        for (let i = 0; i < SIZES.length; i += 1) {
            comps.push({ input: imgs[i], left: ix, top: y + (CELL - SIZES[i]) / 2 });
            ix += SIZES[i] + 3;
        }
        x += CELL + 12;
    }
    y += CELL + 10;
}
await sharp({ create: { width, height, channels: 4, background: "#FFFFFF" } })
    .composite(comps)
    .png()
    .toFile(path.join(OUT, "candidates.png"));

// 16px nearest zooms, same order.
const zoomW = 200;
const zcomps = [];
let zy = 0;
for (const { p, row } of rows) {
    let zx = 0;
    for (const imgs of row) {
        const z = await sharp(imgs[0]).resize(zoomW, zoomW, { kernel: "nearest" }).png().toBuffer();
        zcomps.push({ input: await sharp({ create: { width: zoomW + 8, height: zoomW + 8, channels: 4, background: p.bg } }).png().toBuffer(), left: zx, top: zy });
        zcomps.push({ input: z, left: zx + 4, top: zy + 4 });
        zx += zoomW + 8;
    }
    zy += zoomW + 8;
}
await sharp({ create: { width: (zoomW + 8) * CANDIDATES.length, height: zy, channels: 4, background: "#fff" } })
    .composite(zcomps)
    .png()
    .toFile(path.join(OUT, "zoom-16.png"));

console.log("r05 candidates + zoom written");
