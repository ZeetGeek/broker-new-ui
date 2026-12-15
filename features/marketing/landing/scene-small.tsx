"use client";

import { useEffect } from "react";

const SMALL = "(max-width: 767px)";
const TABLET = "(min-width: 768px) and (max-width: 1279px)";
const CARD_TOP = 84; // keep in step with scroll-margin-top on .lp-dc

/**
 * Phone behaviour for the "One property, start to finish" scene: the step chips
 * stay pinned while the cards scroll, the chip for the card under them is marked
 * active (data-active on .lp-ds), and tapping a chip scrolls to its card.
 */
export function SceneSmall() {
    useEffect(() => {
        const ds = document.querySelector<HTMLElement>(".lp-ds");
        const nav = ds?.querySelector<HTMLElement>(".lp-dsnav");
        const scroller = ds?.querySelector<HTMLElement>(".lp-dsscroll");
        if (!ds || !nav || !scroller) return;
        const cards = [...ds.querySelectorAll<HTMLElement>(".lp-dc")];
        const small = matchMedia(SMALL);
        const tablet = matchMedia(TABLET);
        const reduced = matchMedia("(prefers-reduced-motion: reduce)");
        ds.dataset.active = "1";
        let tapping = false; // a chip tap is scrolling the page

        // Fade the chips out only on a side that has more chips beyond it.
        const fade = () => {
            const max = scroller.scrollWidth - scroller.clientWidth;
            scroller.style.setProperty("--fl", scroller.scrollLeft > 2 ? "32px" : "0px");
            scroller.style.setProperty("--fr", scroller.scrollLeft < max - 2 ? "32px" : "0px");
        };
        scroller.addEventListener("scroll", fade, { passive: true });
        fade();

        const setActive = (n: number) => {
            if (ds.dataset.active === String(n)) return;
            ds.dataset.active = String(n);
            const chip = ds.querySelector<HTMLElement>(`.lp-dsr${n}`);
            if (!chip) return;
            // Glide while the visitor scrolls; jump while a chip tap is scrolling the page,
            // because a smooth scroll here would cancel the page's own smooth scroll.
            scroller.scrollTo({
                left: chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2,
                behavior: tapping || reduced.matches ? "auto" : "smooth",
            });
        };

        // The current step is the last card whose top has reached the pinned chips.
        let frame = 0;
        const update = () => {
            frame = 0;
            if (!small.matches) return;
            const line = nav.getBoundingClientRect().bottom + 24;
            let current = 1;
            cards.forEach((c, i) => {
                if (c.getBoundingClientRect().top <= line) current = i + 1;
            });
            setActive(current);
        };
        const onScroll = () => {
            if (!frame) frame = requestAnimationFrame(update);
        };
        addEventListener("scroll", onScroll, { passive: true });
        addEventListener("resize", onScroll);
        addEventListener("resize", fade);
        update();

        const onClick = (e: MouseEvent) => {
            const chip = (e.target as Element).closest<HTMLAnchorElement>("a.lp-dsr");
            if (!chip) return;
            e.preventDefault(); // wide layouts show every card already: nothing to scroll to
            if (tablet.matches) {
                // Every card is on screen: tapping a step highlights its card instead.
                const n = chip.className.match(/lp-dsr(\d)/)?.[1];
                if (n) ds.dataset.pick = ds.dataset.pick === n ? "" : n;
                return;
            }
            if (!small.matches) return;
            const card = document.querySelector<HTMLElement>(chip.getAttribute("href") ?? "");
            if (!card) return;
            const behavior = reduced.matches ? "auto" : "smooth";
            card.scrollIntoView({ behavior, block: "start" });
            // Cards slide in as they arrive, so the first measurement can be off by
            // their entry offset: settle on the real position once the scroll ends.
            tapping = true;
            const stop = () => {
                tapping = false;
                removeEventListener("scrollend", settle);
                clearTimeout(timer);
            };
            const settle = () => {
                stop();
                const off = card.getBoundingClientRect().top - CARD_TOP;
                if (Math.abs(off) > 3 && Math.abs(off) < 160) {
                    card.scrollIntoView({ behavior: "auto", block: "start" });
                }
            };
            const timer = setTimeout(
                "onscrollend" in window ? stop : settle,
                "onscrollend" in window ? 1500 : 700,
            );
            if ("onscrollend" in window) addEventListener("scrollend", settle);
        };
        ds.addEventListener("click", onClick);

        return () => {
            removeEventListener("scroll", onScroll);
            removeEventListener("resize", onScroll);
            removeEventListener("resize", fade);
            scroller.removeEventListener("scroll", fade);
            if (frame) cancelAnimationFrame(frame);
            ds.removeEventListener("click", onClick);
        };
    }, []);

    return null;
}
