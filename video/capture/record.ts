/**
 * Record one scene of the walkthrough, paced to its voice track.
 *
 *   node capture/record.ts --lang en --scene 4
 *   node capture/record.ts --lang en --scene 4 --dry     # run it on screen without recording
 *
 * Output: public/recordings/<lang>/scene-NN/video.mp4 and events.json (cursor, clicks, zoom marks).
 */
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { parseArgs } from "node:util";

import { Actor } from "./lib/actor.ts";
import { closeSession, openSession } from "./lib/browser.ts";
import { type Lang, ROOT } from "./lib/config.ts";
import { loadCues } from "./lib/cues.ts";
import { Recorder } from "./lib/recorder.ts";
import { LEAD_IN, type SceneContext, type SceneScript, TAIL } from "./lib/scene.ts";

const { values } = parseArgs({
    options: {
        lang: { type: "string", default: "en" },
        scene: { type: "string" },
        dry: { type: "boolean", default: false },
    },
});
const lang = values.lang as Lang;
if (!values.scene) throw new Error("Pass --scene <number>");
const id = `scene-${values.scene.padStart(2, "0")}`;

const script = (
    await import(pathToFileURL(resolve(ROOT, "capture", "scenes", lang, `${id}.ts`)).href)
).default as SceneScript;
const cues = loadCues(lang, id);
const session = await openSession(lang, { signedIn: script.signedIn });
const { page, baseUrl } = session;

if (script.clock) await page.clock.setFixedTime(new Date(script.clock));

const outDir = resolve(ROOT, "public", "recordings", lang, id);
const recorder = values.dry ? undefined : new Recorder(page, outDir);
let started = 0;
const now = () => recorder?.now() ?? Date.now() / 1000 - started;
const late: string[] = [];
/** Seconds the voice has been pushed back by slow steps so far. */
let shift = 0;

const ctx: SceneContext = {
    a: new Actor(page, recorder, 1),
    page,
    baseUrl,
    lang,
    cues,
    async until(voiceSeconds, label) {
        const wait = LEAD_IN + voiceSeconds + shift - now();
        if (wait > 0) await new Promise((r) => setTimeout(r, wait * 1000));
        else if (wait < -0.4)
            late.push(`${label ?? voiceSeconds.toFixed(1) + "s"} ran ${(-wait).toFixed(1)}s late`);
    },
    async beat(phrase, lead = 0) {
        const voiceAt = cues.at(phrase);
        const wait = LEAD_IN + voiceAt + shift - lead - now();
        if (wait > 0) await new Promise((r) => setTimeout(r, wait * 1000));
        const heardAt = now() + lead;
        shift = Math.max(shift, heardAt - (LEAD_IN + voiceAt));
        recorder?.log({ t: heardAt, type: "beat", phrase, voiceAt });
    },
};

try {
    await script.setup(ctx);
    await recorder?.start();
    started = Date.now() / 1000;
    await script.run(ctx);
    await ctx.until(cues.duration + TAIL, "end");
    const duration = await recorder?.stop({
        lang,
        scene: id,
        leadIn: LEAD_IN,
        voiceSeconds: cues.duration,
        voiceShift: shift,
    });
    console.log(
        `${values.dry ? "dry" : "recorded"} ${lang}/${id}${duration ? ` · ${duration.toFixed(1)}s` : ""} · voice pushed ${shift.toFixed(1)}s`,
    );
    if (late.length) console.log(`  late:\n    ${late.join("\n    ")}`);
} catch (error) {
    const shot = resolve(ROOT, "capture", "dev", "out", `record-fail-${lang}-${id}.png`);
    await page.screenshot({ path: shot }).catch(() => {});
    console.error(`FAIL ${lang}/${id} · screenshot ${shot}`);
    throw error;
} finally {
    await closeSession(session);
}
