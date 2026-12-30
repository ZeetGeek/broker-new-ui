"use client";

import { useSyncExternalStore } from "react";

/**
 * Lets other screens (the landing menu) offer "Install" through the one install
 * sheet mounted in the root layout. The sheet reports whether this device can
 * install and registers how to open itself; callers only read and request.
 */
let available = false;
let opener: (() => void) | null = null;
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function setInstallAvailable(next: boolean, open: (() => void) | null) {
    opener = next ? open : null;
    if (available === next) return;
    available = next;
    listeners.forEach((listener) => listener());
}

/** True when the app can be installed here and is not already installed. */
export function useInstallAvailable(): boolean {
    return useSyncExternalStore(
        subscribe,
        () => available,
        () => false,
    );
}

/** Opens the install sheet, skipping the "Not now" snooze: the user asked for it. */
export function openInstallSheet() {
    opener?.();
}
