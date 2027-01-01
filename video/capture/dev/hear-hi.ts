/** Transcribe the Hindi takes with local whisper.cpp (multilingual small): node capture/dev/hear-hi.ts */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { downloadWhisperModel, transcribe } from "@remotion/install-whisper-cpp";
const ROOT = resolve(import.meta.dirname, "../..");
const FF = resolve(ROOT, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const whisperPath = resolve(ROOT, "capture/out/whisper/whisper.cpp");
const model = (process.argv[2] ?? "small") as "small" | "medium";
await downloadWhisperModel({ model, folder: whisperPath, printOutput: false });
for (let n = 1; n <= 10; n++) {
    const id = `scene-${String(n).padStart(2, "0")}`;
    const out = resolve(ROOT, "capture/out/whisper/hear-hi.wav");
    execFileSync(FF, [
        "-y",
        "-v",
        "error",
        "-i",
        resolve(ROOT, `public/voice/hi/${id}.mp3`),
        "-ar",
        "16000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        out,
    ]);
    const { transcription } = await transcribe({
        inputPath: out,
        whisperPath,
        whisperCppVersion: "1.5.5",
        model,
        language: "hi",
        tokenLevelTimestamps: false,
        printOutput: false,
    });
    console.log(
        id,
        "→",
        transcription
            .map((s) => s.text)
            .join("")
            .trim(),
    );
}
