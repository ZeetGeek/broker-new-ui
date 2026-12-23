"use client";

import { useEffect, useRef } from "react";

/** Scroll a dropdown list so its (first) selected option sits in the middle. */
function centerSelectedOption(list: HTMLElement) {
    const item = list.querySelector<HTMLElement>("[data-selected]");
    if (!item || list.scrollHeight <= list.clientHeight) return;
    const offsetInList =
        item.getBoundingClientRect().top - list.getBoundingClientRect().top + list.scrollTop;
    list.scrollTop = offsetInList - (list.clientHeight - item.offsetHeight) / 2;
}

/**
 * Fade only scrollable edges, updating when results or viewport size change.
 *
 * Also centres the selected option when the list opens, so reopening a long
 * dropdown (countries, cities) shows the current choice in the middle with
 * its neighbours around it — not pinned to the bottom edge.
 */
export function useScrollFade() {
    const ref = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        const list = ref.current;
        if (!list) return;

        const updateFades = () => {
            const remaining = list.scrollHeight - list.clientHeight - list.scrollTop;
            list.style.setProperty("--scroll-fade-top", list.scrollTop > 1 ? "1.5rem" : "0rem");
            list.style.setProperty("--scroll-fade-bottom", remaining > 1 ? "1.5rem" : "0rem");
        };
        updateFades();
        list.addEventListener("scroll", updateFades, { passive: true });

        // The popup sizes itself over the first frames (available height,
        // Base UI's own scroll-into-view), so centre again until it settles —
        // and stop the moment the user scrolls or touches the list.
        let userTookOver = false;
        const stopCentering = () => {
            userTookOver = true;
        };
        const centerIfIdle = () => {
            if (!userTookOver) centerSelectedOption(list);
        };
        const userEvents = ["wheel", "touchstart", "pointerdown", "keydown"] as const;
        for (const type of userEvents) {
            list.addEventListener(type, stopCentering, { passive: true });
        }
        centerIfIdle();
        let frame = requestAnimationFrame(() => {
            centerIfIdle();
            frame = requestAnimationFrame(centerIfIdle);
        });
        const settleTimer = window.setTimeout(centerIfIdle, 120);
        const resizeObserver = new ResizeObserver(updateFades);
        resizeObserver.observe(list);
        const mutationObserver = new MutationObserver(updateFades);
        mutationObserver.observe(list, { childList: true, subtree: true, characterData: true });
        return () => {
            cancelAnimationFrame(frame);
            window.clearTimeout(settleTimer);
            for (const type of userEvents) list.removeEventListener(type, stopCentering);
            list.removeEventListener("scroll", updateFades);
            resizeObserver.disconnect();
            mutationObserver.disconnect();
        };
    }, []);

    return ref;
}
