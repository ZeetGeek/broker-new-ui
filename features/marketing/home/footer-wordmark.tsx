"use client";

import { type RefObject, useEffect, useRef, useState } from "react";

import { motion } from "motion/react";

import { wordmark } from "@/lib/motion/tokens";

type Glyph = { char: string; x: number; width: number };

const FONT_SIZE = 270;
const BASELINE = 200;
/** How much of the wordmark must be uncovered before the letters rise. */
const REVEAL_AT = 0.35;

/**
 * The product name set huge across the footer. The letters rise one after
 * another the first time the wordmark is uncovered, once per page load.
 *
 * Layout comes from one hidden `<text>` stretched to the container width, so
 * the ink still meets the container edges; each letter is then drawn at its
 * measured position so it can move on its own.
 *
 * `coverRef` is the element that scrolls over a pinned footer. An
 * IntersectionObserver cannot see that cover, so reveal is checked against
 * the cover's bottom edge instead.
 */
export function FooterWordmark({
    text,
    coverRef,
}: {
    text: string;
    coverRef: RefObject<Element | null>;
}) {
    const svgRef = useRef<SVGSVGElement>(null);
    const measureRef = useRef<SVGTextElement>(null);
    const [glyphs, setGlyphs] = useState<Glyph[] | null>(null);
    const [shown, setShown] = useState(false);

    // Measure each letter once the display font has loaded.
    useEffect(() => {
        let cancelled = false;
        void document.fonts.ready.then(() => {
            const node = measureRef.current;
            if (cancelled || !node) return;
            setGlyphs(
                Array.from(text, (char, index) => {
                    const start = node.getStartPositionOfChar(index).x;
                    const end = node.getEndPositionOfChar(index).x;
                    return { char, x: start, width: end - start };
                }),
            );
        });
        return () => {
            cancelled = true;
        };
    }, [text]);

    // Rise once the wordmark is on screen and nothing covers it.
    useEffect(() => {
        if (!glyphs || shown) return;
        let frame = 0;
        const check = () => {
            frame = 0;
            const svg = svgRef.current;
            if (!svg) return;
            const box = svg.getBoundingClientRect();
            const line = box.top + box.height * REVEAL_AT;
            const coverBottom = coverRef.current?.getBoundingClientRect().bottom ?? -Infinity;
            if (line <= window.innerHeight && coverBottom <= line) setShown(true);
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(check);
        };
        check();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
            cancelAnimationFrame(frame);
        };
    }, [coverRef, glyphs, shown]);

    return (
        // Tall enough for the "g" and "y" descenders, so no letter is cut.
        <svg
            ref={svgRef}
            aria-hidden="true"
            viewBox="0 0 1000 272"
            className="block overflow-visible block-auto inline-full"
        >
            <defs>
                {/* One gradient across the whole word, not per letter. */}
                <linearGradient
                    id="footer-wordmark-fill"
                    gradientUnits="userSpaceOnUse"
                    x1="0"
                    y1="-40"
                    x2="0"
                    y2="268"
                >
                    <stop offset="0" stopColor="var(--color-canvas)" stopOpacity="0.9" />
                    <stop offset="1" stopColor="var(--color-canvas)" stopOpacity="0.08" />
                </linearGradient>
            </defs>

            <text
                ref={measureRef}
                // A little wider than the box, so the letters' ink (not their side
                // spacing) meets the page container's edges.
                x="499"
                y={BASELINE}
                textAnchor="middle"
                textLength="1024"
                lengthAdjust="spacingAndGlyphs"
                visibility="hidden"
                className="font-display font-bold tracking-tight"
                fontSize={FONT_SIZE}
            >
                {text}
            </text>

            {glyphs?.map((glyph, index) => (
                <motion.g
                    key={`${glyph.char}-${index}`}
                    style={{ transformBox: "fill-box", transformOrigin: "50% 100%" }}
                    initial={{ opacity: 0, y: wordmark.rise, filter: `blur(${wordmark.blur}px)` }}
                    animate={shown ? { opacity: 1, y: 0, filter: "blur(0px)" } : undefined}
                    transition={{
                        duration: wordmark.duration,
                        ease: wordmark.ease,
                        delay: index * wordmark.stagger,
                    }}
                >
                    <text
                        x={glyph.x}
                        y={BASELINE}
                        textLength={glyph.width}
                        lengthAdjust="spacingAndGlyphs"
                        fill="url(#footer-wordmark-fill)"
                        className="font-display font-bold"
                        fontSize={FONT_SIZE}
                    >
                        {glyph.char}
                    </text>
                </motion.g>
            ))}
        </svg>
    );
}
