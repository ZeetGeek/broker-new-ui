/**
 * Mix one continuous narration track for the walkthrough.
 *
 *   node voice/mix.ts --lang en
 *
 * Reads public/voice/<lang>/scene-NN.mp3 + timings and the recordings' beats, then writes
 *   public/voice/<lang>/narration.wav   48 kHz mono, every line placed on the walkthrough timeline
 *   public/voice/<lang>/timeline.json   scene starts, lengths and voice anchors Remotion renders with
 *
 * One pre-mixed file instead of many trimmed MP3 clips: MP3 seeking is not sample-accurate, so trimmed
 * clips could replay the end of a word or clip the start of the next. Here each line is cut at the
 * quietest point between phrases, with short fades, and every scene is levelled to the same loudness.
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

import {
    buildTimeline,
    FPS,
    toWords,
    type BeatEvent,
    type SceneInput,
    type Timing,
    type Word,
} from "../src/timeline.ts";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FFMPEG = resolve(ROOT, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const RATE = 48_000;
/** Speech level every scene is brought to (RMS of voiced blocks), and the peak ceiling. */
const TARGET_DB = -18;
const MAX_GAIN_DB = 6;
const FADE = 0.01;

const { values } = parseArgs({ options: { lang: { type: "string", default: "en" } } });
const lang = values.lang as string;
const voiceDir = resolve(ROOT, "public/voice", lang);
const readJson = <T>(path: string): T => JSON.parse(readFileSync(path, "utf8")) as T;

type Manifest = { scenes: { id: string; number: number; durationSeconds: number }[] };
const manifest = readJson<Manifest>(resolve(voiceDir, "manifest.json"));

const decode = (file: string): Float32Array => {
    // Remotion's bundled ffmpeg is a minimal build: 16-bit WAV is the raw output it can write.
    const wav = execFileSync(
        FFMPEG,
        [
            "-v",
            "error",
            "-i",
            file,
            "-ac",
            "1",
            "-ar",
            String(RATE),
            "-c:a",
            "pcm_s16le",
            "-f",
            "wav",
            "-",
        ],
        { maxBuffer: 1 << 30 },
    );
    const data = wav.indexOf("data", 12) + 8;
    const samples = Math.floor((wav.length - data) / 2);
    const pcm = new Float32Array(samples);
    for (let i = 0; i < samples; i++) pcm[i] = wav.readInt16LE(data + i * 2) / 32768;
    return pcm;
};

/** A take brought to the common speech level, so a connecting line matches the take after it. */
const scaled = (pcm: Float32Array): Float32Array => {
    const g = levelGain(pcm);
    return pcm.map((x) => x * g);
};

const rmsAt = (pcm: Float32Array, from: number, len: number): number => {
    let sum = 0;
    const end = Math.min(pcm.length, from + len);
    for (let i = Math.max(0, from); i < end; i++) sum += pcm[i] * pcm[i];
    return Math.sqrt(sum / Math.max(1, end - from));
};

/** Gain (linear) that brings the voiced parts of a take to TARGET_DB. */
const levelGain = (pcm: Float32Array): number => {
    const block = Math.round(0.05 * RATE);
    let power = 0;
    let n = 0;
    for (let i = 0; i + block <= pcm.length; i += block) {
        const r = rmsAt(pcm, i, block);
        if (r > 10 ** (-45 / 20)) {
            power += r * r;
            n++;
        }
    }
    const db = 10 * Math.log10(power / Math.max(1, n));
    const gainDb = Math.max(-MAX_GAIN_DB, Math.min(MAX_GAIN_DB, TARGET_DB - db));
    return 10 ** (gainDb / 20);
};

/**
 * Pauses in a take: runs of 10 ms blocks below SILENCE_DB lasting at least MIN_PAUSE.
 * Returns a snap function: the middle of the pause nearest a voice time, within SNAP_RANGE, or null.
 */
const SILENCE_DB = -50;
const MIN_PAUSE = 0.07;
const SNAP_RANGE = 0.45;
const pauseSnapper = (pcm: Float32Array) => {
    const block = Math.round(0.01 * RATE);
    const pauses: { from: number; to: number }[] = [];
    let runStart = -1;
    const blocks = Math.floor(pcm.length / block);
    for (let k = 0; k <= blocks; k++) {
        const quiet =
            k < blocks && 20 * Math.log10(rmsAt(pcm, k * block, block) + 1e-9) < SILENCE_DB;
        if (quiet && runStart < 0) runStart = k;
        if (!quiet && runStart >= 0) {
            if ((k - runStart) * 0.01 >= MIN_PAUSE)
                pauses.push({ from: runStart * 0.01, to: k * 0.01 });
            runStart = -1;
        }
    }
    return (voiceAt: number): number | null => {
        let best: number | null = null;
        for (const p of pauses) {
            const mid = (p.from + p.to) / 2;
            // Distance from the voice time to the pause itself (0 when inside it).
            const dist = voiceAt < p.from ? p.from - voiceAt : voiceAt > p.to ? voiceAt - p.to : 0;
            if (
                dist <= SNAP_RANGE &&
                (best === null || Math.abs(mid - voiceAt) < Math.abs(best - voiceAt))
            )
                best = mid;
        }
        return best;
    };
};

/** Quiet 10 ms blocks of a take, as [from, to) second ranges at least `min` long. */
const silences = (pcm: Float32Array, min: number): { from: number; to: number }[] => {
    const block = Math.round(0.01 * RATE);
    const out: { from: number; to: number }[] = [];
    let runStart = -1;
    const blocks = Math.floor(pcm.length / block);
    for (let k = 0; k <= blocks; k++) {
        const quiet =
            k < blocks && 20 * Math.log10(rmsAt(pcm, k * block, block) + 1e-9) < SILENCE_DB;
        if (quiet && runStart < 0) runStart = k;
        if (!quiet && runStart >= 0) {
            if ((k - runStart) * 0.01 >= min) out.push({ from: runStart * 0.01, to: k * 0.01 });
            runStart = -1;
        }
    }
    return out;
};

/**
 * Tighten a take the way an editor would: no dead air before the first word or after the last, and
 * (screen scenes) no pause inside the line longer than `maxPause`. Word times move with the audio.
 */
const LEAD_KEEP = 0.03;
const TRAIL_KEEP = 0.12;
const SCREEN_MAX_PAUSE = 0.45;
const STORY_MAX_PAUSE = 1.1;
const tighten = (pcm: Float32Array, words: Word[], maxPause: number) => {
    const dur = pcm.length / RATE;
    const quiet = silences(pcm, 0.05);
    const cuts: { from: number; to: number }[] = [];
    for (const q of quiet) {
        if (q.from <= 0.001) cuts.push({ from: 0, to: Math.max(0, q.to - LEAD_KEEP) });
        else if (q.to >= dur - 0.011) cuts.push({ from: q.from + TRAIL_KEEP, to: dur });
        else if (q.to - q.from > maxPause) {
            const keep = maxPause / 2;
            cuts.push({ from: q.from + keep, to: q.to - keep });
        }
    }
    const kept: Float32Array[] = [];
    let at = 0;
    for (const c of cuts.filter((c) => c.to - c.from > 0.005)) {
        kept.push(pcm.subarray(Math.round(at * RATE), Math.round(c.from * RATE)));
        at = c.to;
    }
    kept.push(pcm.subarray(Math.round(at * RATE)));
    const out = new Float32Array(kept.reduce((n, k) => n + k.length, 0));
    let o = 0;
    for (const k of kept) {
        out.set(k, o);
        o += k.length;
    }
    const map = (t: number) => {
        let removed = 0;
        for (const c of cuts) {
            if (t >= c.to) removed += c.to - c.from;
            else if (t > c.from) return c.from - removed;
        }
        return t - removed;
    };
    return {
        pcm: out,
        words: words.map((w) => ({ ...w, start: map(w.start), end: map(w.end) })),
    };
};

/** Silence between a connecting line and the scene's own take. */
const INTRO_GAP = 0.28;

// Scene inputs: words from the current voice take, beats from the recordings, pauses from the audio.
const pcms = new Map<string, Float32Array>();
const inputs: SceneInput[] = manifest.scenes.map((s) => {
    const words = toWords(readJson<Timing>(resolve(voiceDir, `${s.id}.json`)));
    const eventsPath = resolve(ROOT, "public/recordings", lang, s.id, "events.json");
    const recording = existsSync(eventsPath)
        ? (() => {
              const rec = readJson<{ durationSeconds: number; events: { type: string }[] }>(
                  eventsPath,
              );
              const beats = rec.events.filter((e): e is BeatEvent => e.type === "beat");
              return { duration: rec.durationSeconds, beats };
          })()
        : undefined;
    const screen = recording !== undefined || ![1, 2, 10].includes(s.number);
    const main = tighten(
        scaled(decode(resolve(voiceDir, `${s.id}.mp3`))),
        words,
        screen ? SCREEN_MAX_PAUSE : STORY_MAX_PAUSE,
    );
    let pcm = main.pcm;
    let allWords = main.words;
    let searchFrom = 0;
    const introMp3 = resolve(voiceDir, "intro", `${s.id}.mp3`);
    if (existsSync(introMp3)) {
        const intro = tighten(
            scaled(decode(introMp3)),
            toWords(readJson<Timing>(resolve(voiceDir, "intro", `${s.id}.json`))),
            SCREEN_MAX_PAUSE,
        );
        const gap = Math.round(INTRO_GAP * RATE);
        const shift = (intro.pcm.length + gap) / RATE;
        pcm = new Float32Array(intro.pcm.length + gap + main.pcm.length);
        pcm.set(intro.pcm, 0);
        pcm.set(main.pcm, intro.pcm.length + gap);
        allWords = [
            ...intro.words,
            ...main.words.map((w) => ({ ...w, start: w.start + shift, end: w.end + shift })),
        ];
        searchFrom = intro.words.length;
    }
    pcms.set(s.id, pcm);
    return {
        id: s.id,
        number: s.number,
        voiceDuration: pcm.length / RATE,
        words: allWords,
        searchFrom,
        recording,
        snap: pauseSnapper(pcm),
    };
});

const timeline = buildTimeline(inputs);
const out = new Float32Array(Math.ceil((timeline.totalFrames / FPS) * RATE));

for (const scene of timeline.scenes) {
    const pcm = pcms.get(scene.id)!;
    const gain = 1; // each take was levelled on decode (scaled)
    // Segments split at the anchors, which already sit in the middle of real pauses.
    const cuts = scene.anchors.map((a) => Math.round(a.voiceAt * RATE));
    cuts.push(pcm.length);
    const sceneStart = Math.round((scene.start / FPS) * RATE);
    const fade = Math.round(FADE * RATE);
    scene.anchors.forEach((a, i) => {
        const offset = Math.round((a.t - a.voiceAt) * RATE);
        const from = cuts[i];
        const to = cuts[i + 1];
        for (let s = from; s < to; s++) {
            const edge = Math.min(s - from, to - 1 - s);
            const env = edge < fade ? edge / fade : 1;
            const at = sceneStart + offset + s;
            if (at >= 0 && at < out.length) out[at] += pcm[s] * gain * env;
        }
    });
    console.log(
        `${scene.id}  ${scene.anchors.length} segments  ` +
            `${(scene.durationInFrames / FPS).toFixed(1)}s`,
    );
}

// Soft ceiling: anything above 0.7 bends towards 0.99 instead of clipping.
for (let i = 0; i < out.length; i++) {
    const x = Math.abs(out[i]);
    if (x > 0.7) out[i] = Math.sign(out[i]) * (0.7 + 0.29 * Math.tanh((x - 0.7) / 0.29));
}

const wav = Buffer.alloc(44 + out.length * 2);
wav.write("RIFF", 0);
wav.writeUInt32LE(36 + out.length * 2, 4);
wav.write("WAVEfmt ", 8);
wav.writeUInt32LE(16, 16);
wav.writeUInt16LE(1, 20);
wav.writeUInt16LE(1, 22);
wav.writeUInt32LE(RATE, 24);
wav.writeUInt32LE(RATE * 2, 28);
wav.writeUInt16LE(2, 32);
wav.writeUInt16LE(16, 34);
wav.write("data", 36);
wav.writeUInt32LE(out.length * 2, 40);
for (let i = 0; i < out.length; i++)
    wav.writeInt16LE(Math.round(Math.max(-1, Math.min(1, out[i])) * 32767), 44 + i * 2);

writeFileSync(resolve(voiceDir, "narration.wav"), wav);
writeFileSync(
    resolve(voiceDir, "timeline.json"),
    JSON.stringify({ fps: FPS, ...timeline }, null, 2),
);
console.log(`\nnarration.wav ${(out.length / RATE).toFixed(1)}s, ${timeline.totalFrames} frames`);
