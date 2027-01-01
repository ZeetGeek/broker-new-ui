import "dotenv/config";

import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..");

export type Lang = "en" | "hi";

/** Per-language account and market settings. Secrets come from video/.env. */
export const ACCOUNTS: Record<
    Lang,
    { url: string; email: string; password: string; timezoneId: string; locale: string }
> = {
    en: {
        url: process.env.CAPTURE_URL ?? "https://ogently.com",
        email: process.env.CAPTURE_EMAIL ?? "",
        password: process.env.CAPTURE_PASSWORD ?? "",
        // The app shows every time in IST (lib/datetime/timezone.ts), so the browser matches it.
        timezoneId: "Asia/Kolkata",
        locale: "en-US",
    },
    hi: {
        url: process.env.CAPTURE_HI_URL ?? process.env.CAPTURE_URL ?? "https://ogently.com",
        email: process.env.CAPTURE_HI_EMAIL ?? "",
        password: process.env.CAPTURE_HI_PASSWORD ?? "",
        timezoneId: "Asia/Kolkata",
        locale: "en-IN",
    },
};

/**
 * Layout width the app is designed and screenshotted at, scaled up to a 1920×1080 video.
 * 1440 × 4/3 = 1920, 810 × 4/3 = 1080.
 */
export const VIEWPORT = { width: 1440, height: 810 } as const;
export const DEVICE_SCALE = 4 / 3;
export const VIDEO_SIZE = { width: 1920, height: 1080 } as const;
export const FPS = 30;

export const FFMPEG = resolve(
    ROOT,
    "node_modules",
    "@remotion",
    "compositor-win32-x64-msvc",
    "ffmpeg.exe",
);
