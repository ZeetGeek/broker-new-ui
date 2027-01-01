/** Transcribe audio files with the local whisper.cpp: node capture/dev/hear.ts file.mp3 ... */
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { transcribe } from "@remotion/install-whisper-cpp";
const ROOT = resolve(import.meta.dirname, "../..");
const FF = resolve(ROOT, "node_modules/@remotion/compositor-win32-x64-msvc/ffmpeg.exe");
const whisperPath = resolve(ROOT, "capture/out/whisper/whisper.cpp");
for (const f of process.argv.slice(2)) {
    const out = resolve(ROOT, "capture/out/whisper/hear.wav");
    const args = [
        "-y",
        "-v",
        "error",
        "-i",
        f,
        "-ar",
        "16000",
        "-ac",
        "1",
        "-c:a",
        "pcm_s16le",
        out,
    ];
    execFileSync(FF, args);
    const { transcription } = await transcribe({
        inputPath: out,
        whisperPath,
        whisperCppVersion: "1.5.5",
        model: "small.en",
        tokenLevelTimestamps: false,
        printOutput: false,
    });
    console.log(
        f.split(/[\\/]/).pop(),
        "→",
        transcription
            .map((s) => s.text)
            .join("")
            .trim(),
    );
}
