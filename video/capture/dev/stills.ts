/**
 * Renders preview stills of the walkthrough: node capture/dev/stills.ts 120 400 ... (frame numbers).
 * Bundles once, writes out/stills/f<frame>.jpg.
 */
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const frames = process.argv.slice(2).map(Number);
const root = path.resolve(import.meta.dirname, "../..");
const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts") });
const composition = await selectComposition({
    serveUrl,
    id: `Walkthrough-${process.env.LANG_ID ?? "en"}`,
    inputProps: { lang: process.env.LANG_ID ?? "en" },
});
for (const frame of frames) {
    const output = path.join(root, "out/stills", `f${frame}.jpg`);
    await renderStill({
        serveUrl,
        composition,
        frame,
        output,
        imageFormat: "jpeg",
        jpegQuality: 80,
        inputProps: composition.props,
    });
    console.log(output);
}
