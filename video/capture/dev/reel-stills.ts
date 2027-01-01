// Renders stills of a reel at given fractions of its length, one bundle for all.
// node capture/dev/reel-stills.ts <compositionId> <outDir> [frame,frame,...]
import path from "node:path";
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";

const [id, outDir, list] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const comp = await selectComposition({ serveUrl, id });
const n = comp.durationInFrames;
const frames = list
    ? list.split(",").map((f) => (f.startsWith("-") ? n + Number(f) : Number(f)))
    : [0.02, 0.1, 0.25, 0.4, 0.55, 0.65, 0.78, 0.88, 0.97].map((k) => Math.round(n * k));
for (const frame of frames) {
    const output = path.join(outDir, `${id}-${String(frame).padStart(5, "0")}.jpg`);
    await renderStill({
        serveUrl,
        composition: comp,
        frame,
        output,
        imageFormat: "jpeg",
        scale: 0.5,
    });
    console.log(output);
}
