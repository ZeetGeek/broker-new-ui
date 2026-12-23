/** Browser checks for the install flow. Call only in the browser. */

/** Chromium's install event. Not in lib.dom yet. */
export type BeforeInstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

/** Already running as the installed app (Android, desktop, or iOS home screen). */
export function isStandaloneDisplay(): boolean {
    const iosStandalone = (navigator as Navigator & { standalone?: boolean }).standalone === true;
    return iosStandalone || window.matchMedia("(display-mode: standalone)").matches;
}

/** iPhone, iPod, or iPad (iPadOS reports itself as a Mac with touch). */
export function isIosDevice(): boolean {
    const ua = navigator.userAgent;
    if (/iphone|ipad|ipod/i.test(ua)) return true;
    return /macintosh/i.test(ua) && navigator.maxTouchPoints > 1;
}

/** Phone-width layout, the same breakpoint the app switches to its mobile shell at. */
export function isMobileViewport(): boolean {
    return window.matchMedia("(max-width: 767px)").matches;
}

export function readSnoozedUntil(key: string): number {
    try {
        return Number(window.localStorage.getItem(key)) || 0;
    } catch {
        return 0;
    }
}

export function writeSnoozedUntil(key: string, until: number): void {
    try {
        window.localStorage.setItem(key, String(until));
    } catch {
        // Private mode or storage full: the sheet may show again next visit. Acceptable.
    }
}
