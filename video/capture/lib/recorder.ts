import { spawnSync } from "node:child_process";
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import type { CDPSession, Page } from "playwright";

import { DEVICE_SCALE, FFMPEG, FPS, VIDEO_SIZE, VIEWPORT } from "./config.ts";

/** A box in CSS pixels of the 1440×810 viewport. Multiply by `scale` for video pixels. */
export type Box = { x: number; y: number; width: number; height: number };

export type CaptureEvent =
    | { t: number; type: "move"; x: number; y: number }
    | { t: number; type: "click"; x: number; y: number; box?: Box; label?: string }
    | { t: number; type: "type"; box?: Box; text: string; durationSeconds: number }
    | { t: number; type: "scroll"; deltaY: number; durationSeconds: number }
    | { t: number; type: "mark"; name: string; box?: Box }
    /** Recording resumed after an off-camera stretch: a jump cut. */
    | { t: number; type: "cut" }
    /**
     * Start of a voice sentence. `t` is when it should be heard in the video; `voiceAt` is where it
     * starts in the voice audio. Remotion plays each sentence from here, so the voice waits for slow steps.
     */
    | { t: number; type: "beat"; phrase: string; voiceAt: number };

type Frame = { file: string; t: number };

/**
 * Records the page through Chrome's screencast (sharp JPEG frames at device resolution) and keeps an
 * event log on the same clock, so Remotion can draw the cursor and zoom where things happen.
 */
export class Recorder {
    private cdp?: CDPSession;
    private frames: Frame[] = [];
    private startEpoch = 0;
    private stopped = false;
    private index = 0;
    /** Epoch second the current off-camera stretch began, or null while rolling. */
    private pausedAt: number | null = null;
    /** Total off-camera seconds so far; the video clock skips them. */
    private offset = 0;
    private resumedEpoch = 0;
    readonly events: CaptureEvent[] = [];
    private readonly page: Page;
    private readonly outDir: string;

    constructor(page: Page, outDir: string) {
        this.page = page;
        this.outDir = outDir;
    }

    /** Seconds of recorded video so far (off-camera stretches don't count). */
    now(): number {
        return (this.pausedAt ?? Date.now() / 1000) - this.startEpoch - this.offset;
    }

    /** Stop taking frames until `resume()`. The video jumps straight from here to the resumed state. */
    pause(): void {
        if (this.pausedAt === null) this.pausedAt = Date.now() / 1000;
    }

    async resume(): Promise<void> {
        if (this.pausedAt === null) return;
        const epoch = Date.now() / 1000;
        this.offset += epoch - this.pausedAt;
        this.pausedAt = null;
        this.resumedEpoch = epoch;
        // The screencast only sends frames on change, so grab the new state now for the first frame after the cut.
        const shot = await this.cdp?.send("Page.captureScreenshot", {
            format: "jpeg",
            quality: 95,
        });
        if (shot) this.saveFrame(shot.data, this.now());
        this.log({ t: this.now(), type: "cut" });
    }

    private saveFrame(data: string, t: number): void {
        const file = resolve(
            this.outDir,
            "frames",
            `f${String(this.index++).padStart(6, "0")}.jpg`,
        );
        writeFileSync(file, Buffer.from(data, "base64"));
        this.frames.push({ file, t: Math.max(0, t) });
    }

    log(event: CaptureEvent): void {
        this.events.push(event);
    }

    async start(): Promise<void> {
        rmSync(this.outDir, { recursive: true, force: true });
        mkdirSync(resolve(this.outDir, "frames"), { recursive: true });
        this.cdp = await this.page.context().newCDPSession(this.page);
        this.startEpoch = Date.now() / 1000;

        this.cdp.on("Page.screencastFrame", async ({ data, metadata, sessionId }) => {
            if (this.stopped) return;
            const stamp = metadata.timestamp ?? Date.now() / 1000;
            if (this.pausedAt === null && stamp >= this.resumedEpoch) {
                this.saveFrame(data, stamp - this.startEpoch - this.offset);
            }
            await this.cdp?.send("Page.screencastFrameAck", { sessionId }).catch(() => {});
        });
        await this.cdp.send("Page.startScreencast", {
            format: "jpeg",
            quality: 95,
            maxWidth: VIDEO_SIZE.width,
            maxHeight: VIDEO_SIZE.height,
            everyNthFrame: 1,
        });
        // The screencast only sends frames on change: grab the opening frame directly.
        const shot = await this.cdp.send("Page.captureScreenshot", { format: "jpeg", quality: 95 });
        this.saveFrame(shot.data, 0);
    }

    /** Stop, encode `video.mp4` at a constant 30 fps, and write `events.json`. Returns the duration. */
    async stop(meta: Record<string, unknown> = {}): Promise<number> {
        const end = this.now();
        await this.cdp?.send("Page.stopScreencast").catch(() => {});
        this.stopped = true;
        await this.cdp?.detach().catch(() => {});

        const frames = this.frames.filter((f) => f.t <= end).sort((a, b) => a.t - b.t);
        if (frames.length === 0) throw new Error("No frames were captured");

        const lines = ["ffconcat version 1.0"];
        frames.forEach((frame, i) => {
            const next = i + 1 < frames.length ? frames[i + 1].t : end;
            lines.push(
                `file '${frame.file.replace(/\\/g, "/")}'`,
                `duration ${Math.max(0.001, next - frame.t).toFixed(4)}`,
            );
        });
        lines.push(`file '${frames[frames.length - 1].file.replace(/\\/g, "/")}'`);
        const list = resolve(this.outDir, "frames.ffconcat");
        writeFileSync(list, lines.join("\n"));

        writeFileSync(
            resolve(this.outDir, "events.json"),
            JSON.stringify(
                {
                    durationSeconds: Number(end.toFixed(3)),
                    viewport: VIEWPORT,
                    scale: DEVICE_SCALE,
                    frameCount: frames.length,
                    ...meta,
                    events: this.events,
                },
                null,
                2,
            ),
        );
        const out = resolve(this.outDir, "video.mp4");
        const result = spawnSync(
            FFMPEG,
            [
                "-y",
                "-hide_banner",
                "-loglevel",
                "error",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                list,
                // Remotion's ffmpeg build has no fps filter: resample to constant frames with -r instead.
                "-vf",
                `scale=${VIDEO_SIZE.width}:${VIDEO_SIZE.height}:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p`,
                "-fps_mode",
                "cfr",
                "-r",
                String(FPS),
                "-pix_fmt",
                "yuv420p",
                "-color_range",
                "tv",
                "-c:v",
                "libx264",
                "-preset",
                "medium",
                "-threads",
                "4",
                "-crf",
                "14",
                "-movflags",
                "+faststart",
                out,
            ],
            { encoding: "utf8" },
        );
        if (result.status !== 0) throw new Error(`ffmpeg failed: ${result.stderr}`);

        return end;
    }
}
