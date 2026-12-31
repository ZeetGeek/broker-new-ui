/**
 * Generate narration for one language with ElevenLabs.
 *
 *   node voice/generate.ts --lang en              every scene that has no audio yet
 *   node voice/generate.ts --lang en --scene 7    one scene (re-take)
 *   node voice/generate.ts --lang en --force      regenerate everything
 *   node voice/generate.ts --lang en --samples    scene 1 in each sample voice, to compare
 *   node voice/generate.ts --lang en --dry-run    parse the script only, no API calls
 *
 * Writes public/voice/<lang>/scene-NN.mp3, scene-NN.json (character timings for captions)
 * and manifest.json (durations Remotion reads to time each scene).
 */
import "dotenv/config";

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import { ElevenLabsClient } from "@elevenlabs/elevenlabs-js";

import { type Lang, readScript, type ScriptScene, stripTags } from "./script-parser.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

type VoiceConfig = {
    voiceName: string | null;
    fallbackVoiceNames: string[];
    sampleVoiceNames: string[];
    modelId: string;
    languageCode: string;
    /** Same seed every take, so a re-generated scene sounds like its neighbours. */
    seed?: number;
    settings: {
        stability: number;
        similarityBoost: number;
        style?: number;
        useSpeakerBoost: boolean;
        speed?: number;
    };
};

/** Eleven v3 reads [audio tags]; the other models would speak them, and can spell out CAPS words. */
const isV3 = (modelId: string) => modelId === "eleven_v3";

function textFor(scene: ScriptScene): string {
    if (isV3(config.modelId)) return scene.voiceLine;
    const text = stripTags(scene.voiceLine).replace(/\b[A-Z]{2,}\b/g, (w) => w.toLowerCase());
    return values.pad ? `… ${text}` : text;
}

type Timing = { characters: string[]; starts: number[]; ends: number[] };

type ManifestScene = {
    id: string;
    number: number;
    title: string;
    file: string;
    durationSeconds: number;
    spokenText: string;
    modelId?: string;
};

const { values } = parseArgs({
    options: {
        lang: { type: "string", default: "en" },
        scene: { type: "string" },
        force: { type: "boolean", default: false },
        samples: { type: "boolean", default: false },
        "dry-run": { type: "boolean", default: false },
        /** Override the configured seed for a re-take (e.g. a take that starts clipped). */
        seed: { type: "string" },
        /** Lead the text with a pause ("… "): stops a take whose first sound starts at sample 0, clipped. */
        pad: { type: "boolean", default: false },
    },
});

const lang = values.lang as Lang;
if (lang !== "en" && lang !== "hi")
    throw new Error(`--lang must be en or hi, got "${values.lang}"`);

const config = (
    JSON.parse(readFileSync(resolve(ROOT, "voice", "voices.json"), "utf8")) as Record<
        Lang,
        VoiceConfig
    >
)[lang];
const scenes = readScript(lang, ROOT);
const outDir = resolve(ROOT, "public", "voice", lang);

if (values["dry-run"]) {
    for (const s of scenes) {
        console.log(
            `${s.id}  ${s.title}  (${s.voiceLine.length} chars)\n  ${s.spokenText.replace(/\n+/g, " ")}\n`,
        );
    }
    process.exit(0);
}

const apiKey = process.env.ELEVENLABS_API_KEY;
if (!apiKey) throw new Error("ELEVENLABS_API_KEY is missing. Add it to video/.env");
const client = new ElevenLabsClient({ apiKey });

async function findVoiceId(name: string): Promise<string | null> {
    const { voices } = await client.voices.getAll();
    const match = voices.find(
        (v) => v.name?.toLowerCase().split(/[\s-]/)[0] === name.toLowerCase(),
    );
    return match?.voiceId ?? null;
}

async function resolveVoice(): Promise<{ name: string; id: string }> {
    const names = [config.voiceName, ...config.fallbackVoiceNames].filter((n): n is string =>
        Boolean(n),
    );
    for (const name of names) {
        const id = await findVoiceId(name);
        if (id) return { name, id };
        console.warn(`Voice "${name}" not found in this ElevenLabs account, trying the next one.`);
    }
    throw new Error(`None of these voices exist in the account: ${names.join(", ")}`);
}

async function speak(
    voiceId: string,
    text: string,
    context: { previousText?: string; nextText?: string } = {},
): Promise<{ audio: Buffer; timing: Timing }> {
    const response = await client.textToSpeech.convertWithTimestamps(voiceId, {
        text,
        modelId: config.modelId,
        languageCode: config.languageCode,
        outputFormat: "mp3_44100_128",
        voiceSettings: config.settings,
        seed: values.seed ? Number(values.seed) : config.seed,
        // Neighbouring lines keep tone and pace continuous across scene files (not supported by v3).
        ...(isV3(config.modelId) ? {} : context),
    });
    const alignment = response.alignment ?? response.normalizedAlignment;
    return {
        audio: Buffer.from(response.audioBase64, "base64"),
        timing: {
            characters: alignment?.characters ?? [],
            starts: alignment?.characterStartTimesSeconds ?? [],
            ends: alignment?.characterEndTimesSeconds ?? [],
        },
    };
}

function durationOf(timing: Timing): number {
    return timing.ends.length ? Math.max(...timing.ends) : 0;
}

async function generateSamples(): Promise<void> {
    const first = scenes[0];
    const dir = resolve(outDir, "samples");
    mkdirSync(dir, { recursive: true });
    for (const name of config.sampleVoiceNames) {
        const id = await findVoiceId(name);
        if (!id) {
            console.warn(`Sample voice "${name}" not found, skipped.`);
            continue;
        }
        const { audio, timing } = await speak(id, textFor(first));
        const file = resolve(dir, `${first.id}-${name.toLowerCase()}.mp3`);
        writeFileSync(file, audio);
        console.log(`sample  ${name.padEnd(10)} ${durationOf(timing).toFixed(1)}s  ${file}`);
    }
}

async function generateScenes(): Promise<void> {
    mkdirSync(outDir, { recursive: true });
    const voice = await resolveVoice();
    console.log(`Voice: ${voice.name} (${voice.id}), model ${config.modelId}`);

    const manifestPath = resolve(outDir, "manifest.json");
    const previous: ManifestScene[] = existsSync(manifestPath)
        ? (JSON.parse(readFileSync(manifestPath, "utf8")).scenes as ManifestScene[])
        : [];
    const byId = new Map(previous.map((s) => [s.id, s]));

    const only = values.scene ? Number(values.scene) : null;
    const targets: ScriptScene[] = only ? scenes.filter((s) => s.number === only) : scenes;
    if (only && targets.length === 0)
        throw new Error(`Scene ${only} not found in script/${lang}.md`);

    for (const scene of targets) {
        const mp3 = resolve(outDir, `${scene.id}.mp3`);
        const known = byId.get(scene.id);
        const unchanged =
            known?.spokenText === scene.spokenText &&
            known?.modelId === config.modelId &&
            existsSync(mp3);
        if (unchanged && !values.force && !only) {
            console.log(`skip    ${scene.id}  (already generated, text unchanged)`);
            continue;
        }
        const i = scenes.indexOf(scene);
        const { audio, timing } = await speak(voice.id, textFor(scene), {
            // No previousText: with it, the model sometimes starts mid-syllable (first sound cut off).
            nextText: i < scenes.length - 1 ? textFor(scenes[i + 1]) : undefined,
        });
        writeFileSync(mp3, audio);
        writeFileSync(resolve(outDir, `${scene.id}.json`), JSON.stringify(timing));
        const entry: ManifestScene = {
            id: scene.id,
            number: scene.number,
            title: scene.title,
            file: `voice/${lang}/${scene.id}.mp3`,
            durationSeconds: Number(durationOf(timing).toFixed(3)),
            spokenText: scene.spokenText,
            modelId: config.modelId,
        };
        byId.set(scene.id, entry);
        console.log(`done    ${scene.id}  ${entry.durationSeconds.toFixed(1)}s  ${scene.title}`);
    }

    const ordered = scenes.map((s) => byId.get(s.id)).filter((s): s is ManifestScene => Boolean(s));
    const total = ordered.reduce((sum, s) => sum + s.durationSeconds, 0);
    writeFileSync(
        manifestPath,
        JSON.stringify(
            {
                lang,
                voice,
                modelId: config.modelId,
                totalSeconds: Number(total.toFixed(3)),
                scenes: ordered,
            },
            null,
            4,
        ),
    );
    console.log(
        `\n${ordered.length}/${scenes.length} scenes, ${total.toFixed(1)}s of narration. Manifest: ${manifestPath}`,
    );
}

await (values.samples ? generateSamples() : generateScenes());
