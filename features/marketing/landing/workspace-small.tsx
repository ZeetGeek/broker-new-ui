"use client";

import { useEffect, useRef, useState } from "react";

import { X } from "@/components/shared/icons";

const SMALL = "(max-width: 767px)";

/**
 * Picking a screen (row, dot or "Show all screens") scrolls just enough to keep the
 * screens and the step line in view, so the screen that opens is never off-screen.
 *
 * On phones the workspace shows one screen at a time instead of the scroll-driven
 * fan. The fan's own "none selected" state has no single screen to show, so on
 * small viewports start on screen 1 and return to the fan when the viewport grows.
 *
 * Also on phones: tapping a screen opens it in a lightbox that fits the screen, because
 * the thumbnail is too small to read. Any tap closes it; pinch-zoom is left to the browser.
 */
export function WorkspaceSmall() {
    const dialog = useRef<HTMLDialogElement>(null);
    const [shot, setShot] = useState<{ src: string; alt: string } | null>(null);

    useEffect(() => {
        if (shot && !dialog.current?.open) dialog.current?.showModal();
    }, [shot]);

    useEffect(() => {
        const mq = matchMedia(SMALL);
        let auto = false; // true while screen 1 is selected only because the viewport is small
        const sync = () => {
            const radios = [...document.querySelectorAll<HTMLInputElement>('input[name="jr"]')];
            const first = document.getElementById("jr1") as HTMLInputElement | null;
            if (!first) return;
            const picked = radios.some((r) => r.checked && r.id !== "jr0");
            if (mq.matches && !picked) {
                first.checked = true;
                auto = true;
            } else if (!mq.matches && auto) {
                first.checked = false;
                auto = false;
            }
        };
        sync();
        mq.addEventListener("change", sync);

        const keepInView = (event: Event) => {
            const fan = document.querySelector<HTMLElement>(".lp-fan");
            const line = document.querySelector<HTMLElement>(".lp-jrl");
            if (!fan || !line || (event.target as HTMLInputElement).id === "jr0") return;
            const top = fan.getBoundingClientRect().top;
            const bottom = line.getBoundingClientRect().bottom;
            const gap = 16;
            // Fit both when they fit, otherwise keep the screens themselves in view.
            let delta = 0;
            if (bottom - top > innerHeight - gap * 2) delta = top - gap;
            else if (top < gap) delta = top - gap;
            else if (bottom > innerHeight - gap) delta = bottom - (innerHeight - gap);
            if (delta)
                scrollBy({
                    top: delta,
                    behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
                        ? "auto"
                        : "smooth",
                });
        };
        const openViewer = (event: Event) => {
            const img = (event.target as HTMLElement).closest<HTMLImageElement>(".lp-fan img");
            if (img && mq.matches) setShot({ src: img.currentSrc || img.src, alt: img.alt });
        };
        const group = document.querySelector(".lp-jrw");
        group?.addEventListener("change", keepInView);
        document.querySelector(".lp-fan")?.addEventListener("click", openViewer);
        return () => {
            mq.removeEventListener("change", sync);
            group?.removeEventListener("change", keepInView);
            document.querySelector(".lp-fan")?.removeEventListener("click", openViewer);
        };
    }, []);

    return (
        <dialog
            ref={dialog}
            className="lp-zoom"
            aria-label={shot?.alt ?? "Screen preview"}
            onClose={() => setShot(null)}
            onClick={() => dialog.current?.close()}
        >
            <button type="button" className="lp-zoom-close" aria-label="Close">
                <X aria-hidden="true" width={20} height={20} />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element -- static WebP screenshot */}
            {shot && <img src={shot.src} alt={shot.alt} />}
        </dialog>
    );
}
