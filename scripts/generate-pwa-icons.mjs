/**
 * Builds the PWA icon PNGs from the app-icon SVG.
 *
 *   node scripts/generate-pwa-icons.mjs
 *
 * Outputs to public/pwa/:
 *   icon-192.png, icon-512.png   purpose "any"      (rounded tile, as designed)
 *   icon-maskable-512.png        purpose "maskable" (full-bleed field, mark inside the safe zone)
 *   apple-touch-icon.png         180px, opaque, square (iOS rounds the corners itself)
 */
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

import sharp from "sharp";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const source = path.join(root, "public/logo/ogently-app-icon.svg");
const outDir = path.join(root, "public/pwa");

// brand-deep: the app icon's own field colour.
const FIELD = "#0F3D2E";

await mkdir(outDir, { recursive: true });

async function tile(size, file) {
    await sharp(source, { density: 384 })
        .resize(size, size)
        .png({ compressionLevel: 9 })
        .toFile(path.join(outDir, file));
}

/**
 * Full-bleed square. The rounded tile sits centred at `scale` of the canvas on
 * the same field colour, so its corners vanish and the mark stays well inside
 * the 80% maskable safe circle on every launcher shape.
 */
async function fullBleed(size, scale, file) {
    const inner = Math.round(size * scale);
    const art = await sharp(source, { density: 384 }).resize(inner, inner).png().toBuffer();
    await sharp({
        create: { width: size, height: size, channels: 4, background: FIELD },
    })
        .composite([{ input: art, gravity: "center" }])
        .flatten({ background: FIELD })
        .png({ compressionLevel: 9 })
        .toFile(path.join(outDir, file));
}

await tile(192, "icon-192.png");
await tile(512, "icon-512.png");
await fullBleed(512, 0.9, "icon-maskable-512.png");
await fullBleed(180, 1, "apple-touch-icon.png");

console.log("PWA icons written to public/pwa/");
