"use client";

import { type RefObject, useEffect, useState } from "react";

function scrollContainerOf(element: HTMLElement): HTMLElement {
    let node = element.parentElement;
    while (node && node !== document.body) {
        const { overflowY } = getComputedStyle(node);
        if (overflowY === "auto" || overflowY === "scroll") return node;
        node = node.parentElement;
    }
    return (document.scrollingElement as HTMLElement | null) ?? document.documentElement;
}

/**
 * True when the content around `ref` is taller than its scroll container, so
 * the user had to scroll to get here. The element's own height is left out:
 * an end-of-list line must not make a short page scroll and then justify itself.
 */
export function useNeedsScroll(ref: RefObject<HTMLElement | null>, enabled = true) {
    const [needsScroll, setNeedsScroll] = useState(false);

    useEffect(() => {
        const element = ref.current;
        if (!enabled || !element) return;
        const container = scrollContainerOf(element);
        const isDocument = container === document.scrollingElement;

        const measure = () => {
            const viewport = isDocument ? window.innerHeight : container.clientHeight;
            const content = container.scrollHeight - element.offsetHeight;
            setNeedsScroll(content > viewport + 1);
        };

        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(isDocument ? document.body : container);
        if (element.parentElement) observer.observe(element.parentElement);
        for (const child of Array.from((isDocument ? document.body : container).children)) {
            if (child instanceof HTMLElement) observer.observe(child);
        }
        window.addEventListener("resize", measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [ref, enabled]);

    return enabled && needsScroll;
}
