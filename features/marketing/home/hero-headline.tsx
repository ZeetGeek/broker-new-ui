"use client";

import { useEffect, useRef, useState } from "react";

import { AnimatePresence, LayoutGroup, motion, useInView, useReducedMotion } from "motion/react";

import { spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/** What the CRM keeps, one word at a time. The first one is what the server renders. */
const WORDS = ["listing", "client", "viewing", "deal"];
/** How long each word stays before the next rolls in. */
const WORD_MS = 2600;

/**
 * The hero headline: "The real estate CRM for every listing / client / viewing / deal".
 * The last word rolls up to the next one and the line re-centres smoothly around it.
 * Screen readers and search engines get the whole sentence once; reduced motion keeps
 * the first word still.
 */
export function HeroHeadline({ className }: { className?: string }) {
    const reduceMotion = useReducedMotion();
    const [index, setIndex] = useState(0);
    const ref = useRef<HTMLHeadingElement>(null);
    // Scrolled past, the headline holds its word: nothing animates off screen.
    const inView = useInView(ref);

    useEffect(() => {
        if (reduceMotion || !inView) return;
        const timer = setInterval(() => {
            // A hidden tab keeps its word, so it never catches up in a burst.
            if (!document.hidden) setIndex((current) => (current + 1) % WORDS.length);
        }, WORD_MS);
        return () => clearInterval(timer);
    }, [reduceMotion, inView]);

    const word = WORDS[index];

    return (
        <h1
            ref={ref}
            className={cn(
                "display-2 text-center text-canvas [text-shadow:0_2px_24px_var(--color-brand-ink)]",
                className,
            )}
        >
            <span className="sr-only">
                The real estate CRM for every {WORDS.slice(0, -1).join(", ")} and {WORDS.at(-1)}
            </span>
            <span aria-hidden="true" className="block text-balance">
                The real estate CRM
            </span>
            <LayoutGroup>
                <span
                    aria-hidden="true"
                    className="flex flex-wrap items-baseline justify-center gap-x-[0.25em]"
                >
                    <motion.span layout="position" transition={spring.gentle}>
                        for every
                    </motion.span>
                    {/* The window clips the rolling words; padding keeps descenders (g, y) whole. */}
                    <motion.span
                        layout
                        transition={spring.gentle}
                        className="relative my-[-0.12em] inline-flex overflow-clip py-[0.12em] text-highlight"
                    >
                        <AnimatePresence mode="popLayout" initial={false}>
                            <motion.span
                                key={word}
                                initial={{ y: "110%", opacity: 0 }}
                                animate={{ y: "0%", opacity: 1 }}
                                exit={{ y: "-110%", opacity: 0 }}
                                transition={spring.gentle}
                                className="whitespace-nowrap"
                            >
                                {word}
                            </motion.span>
                        </AnimatePresence>
                    </motion.span>
                </span>
            </LayoutGroup>
        </h1>
    );
}
