"use client";

import { useEffect } from "react";

/** Below this, a visual-viewport change is browser chrome (URL bar), not a keyboard. */
const KEYBOARD_MIN_PX = 80;

/**
 * Publishes the on-screen keyboard's height as CSS variables on <html>.
 *
 * iOS Safari and Android Chrome (108+) shrink only the *visual* viewport when
 * the keyboard opens; anything pinned to `bottom: 0` stays behind the keys.
 * Bottom sheets read these to sit on top of the keyboard instead:
 *
 * - `--keyboard-inset`: keyboard height in px (0 when closed)
 * - `--visual-viewport-height`: height of the area still visible
 * - `--keyboard-safe-bottom`: 0px while open, so the home-indicator padding
 *   does not leave a gap above the keys
 */
export function KeyboardInset() {
    useEffect(() => {
        const viewport = window.visualViewport;
        if (!viewport) return;
        const root = document.documentElement;
        let frame = 0;

        const update = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(() => {
                const covered = window.innerHeight - viewport.height - viewport.offsetTop;
                const inset = covered > KEYBOARD_MIN_PX ? Math.round(covered) : 0;
                root.style.setProperty("--keyboard-inset", `${inset}px`);
                root.style.setProperty(
                    "--visual-viewport-height",
                    `${Math.round(viewport.height)}px`,
                );
                if (inset) root.style.setProperty("--keyboard-safe-bottom", "0px");
                else root.style.removeProperty("--keyboard-safe-bottom");
            });
        };

        update();
        viewport.addEventListener("resize", update);
        viewport.addEventListener("scroll", update);
        return () => {
            cancelAnimationFrame(frame);
            viewport.removeEventListener("resize", update);
            viewport.removeEventListener("scroll", update);
            root.style.removeProperty("--keyboard-inset");
            root.style.removeProperty("--visual-viewport-height");
            root.style.removeProperty("--keyboard-safe-bottom");
        };
    }, []);

    return null;
}
