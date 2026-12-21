"use client";

import { type RefObject, useEffect } from "react";

/**
 * Close a portalled popup when anything outside it scrolls.
 *
 * A dropdown rendered in a portal is not clipped by the form that scrolls
 * underneath it, so it would float over sticky headers once its field
 * scrolls away. Scrolling inside the popup itself (its option list) is kept.
 */
export function useCloseOnOutsideScroll(
    open: boolean,
    close: () => void,
    popupRef: RefObject<HTMLElement | null>,
) {
    useEffect(() => {
        if (!open) return undefined;
        const onScroll = (event: Event) => {
            const target = event.target;
            if (target instanceof Node && popupRef.current?.contains(target)) return;
            close();
        };
        document.addEventListener("scroll", onScroll, { capture: true, passive: true });
        return () => document.removeEventListener("scroll", onScroll, { capture: true });
    }, [close, open, popupRef]);
}
