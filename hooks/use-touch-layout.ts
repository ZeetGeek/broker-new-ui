"use client";

import { useSyncExternalStore } from "react";

/**
 * Phone width, or any touch-only device (tablets in portrait or landscape).
 * A tablet with a trackpad reports `hover: hover`, so it counts as desktop.
 *
 * Use for behaviour that depends on touch, not on width alone:
 * - pickers open the bottom sheet instead of a searchable combobox, because a
 *   combobox focuses its input on tap and pops the on-screen keyboard;
 * - keyboard-only affordances (the shortcuts list) are hidden.
 *
 * Layout and menus stay on `useMobileMenu` (width only).
 */
const QUERY = "(max-width: 767px), (hover: none) and (pointer: coarse)";

function subscribe(onChange: () => void) {
    const media = window.matchMedia(QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}
const getSnapshot = () => window.matchMedia(QUERY).matches;
const getServerSnapshot = () => false;

export function useTouchLayout() {
    return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
