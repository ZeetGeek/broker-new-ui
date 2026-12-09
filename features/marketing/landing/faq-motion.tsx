"use client";

import { useEffect } from "react";

const DURATION_MS = 420;
const EASING = "cubic-bezier(.16, 1, .3, 1)";

const running = new WeakMap<HTMLDetailsElement, Animation>();
// Where each item is heading; `open` stays true until a closing animation ends.
const target = new WeakMap<HTMLDetailsElement, boolean>();

function animate(d: HTMLDetailsElement, open: boolean) {
    const summary = d.querySelector("summary");
    if (!summary) return;

    running.get(d)?.cancel();
    target.set(d, open);
    const frame = d.offsetHeight - d.clientHeight; // borders
    const collapsed = summary.offsetHeight + frame;
    const from = d.offsetHeight;

    if (open) d.open = true;
    const to = open ? d.scrollHeight + frame : collapsed;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

    d.style.overflow = "hidden";
    const anim = d.animate(
        { height: [`${from}px`, `${to}px`] },
        { duration: reduced ? 0 : DURATION_MS, easing: EASING },
    );
    running.set(d, anim);
    anim.onfinish = () => {
        d.open = open;
        d.style.overflow = "";
        running.delete(d);
    };
    anim.oncancel = () => {
        d.style.overflow = "";
    };
}

/**
 * Smooth open/close for the FAQ <details> items. Without JS the items still
 * toggle natively; this only adds the height animation.
 */
export function FaqMotion() {
    useEffect(() => {
        const root = document.getElementById("faq");
        if (!root) return;

        const onClick = (e: MouseEvent) => {
            const summary = (e.target as Element).closest("summary");
            const d = summary?.parentElement;
            if (!(d instanceof HTMLDetailsElement) || !root.contains(d)) return;
            e.preventDefault();

            const next = !(target.get(d) ?? d.open);
            if (next) {
                root.querySelectorAll<HTMLDetailsElement>("details").forEach((o) => {
                    if (o !== d && (target.get(o) ?? o.open)) animate(o, false);
                });
            }
            animate(d, next);
        };

        root.addEventListener("click", onClick);
        return () => root.removeEventListener("click", onClick);
    }, []);

    return null;
}
