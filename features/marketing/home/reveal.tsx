"use client";

import { useRef } from "react";

import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";

import { reveal, spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/*
 * Scroll motion for the landing page. Every reveal plays once, as soon as a
 * sliver of the block is on screen, so a fast scroll never lands on a blank
 * area. Only transform and opacity move. Reduced motion is handled by
 * <MotionConfig reducedMotion="user"> at the root (transforms drop, opacity stays).
 */

const VIEWPORT = { once: true, amount: 0.15 } as const;

const TRANSITION = { duration: reveal.duration, ease: reveal.ease } as const;

/** Rises a short way into place. The default for text and cards. */
const rise: Variants = {
    hidden: { opacity: 0, y: reveal.distance },
    show: { opacity: 1, y: 0, transition: TRANSITION },
};

/** Rises and grows the last few percent, for a large picture or scene. */
const settle: Variants = {
    hidden: { opacity: 0, y: reveal.distance, scale: reveal.settleScale },
    show: { opacity: 1, y: 0, scale: 1, transition: TRANSITION },
};

/** A tick or small badge that pops in with its row. */
const pop: Variants = {
    hidden: { opacity: 0, scale: 0 },
    show: { opacity: 1, scale: 1, transition: spring.snappy },
};

/** A bar that draws itself from its leading edge. */
const draw: Variants = {
    hidden: { scaleX: 0 },
    show: { scaleX: 1, transition: TRANSITION },
};

/** Parents that only hand "show" down to their children, one after another. */
const group: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reveal.stagger } },
};
const groupTight: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reveal.staggerTight } },
};

const EFFECTS = { rise, settle } as const;

type Effect = keyof typeof EFFECTS;
/** `true` steps cards 80ms apart; `"tight"` steps short lines 50ms apart. */
type Stagger = boolean | "tight";

function staggerVariants(stagger: Stagger) {
    return stagger === "tight" ? groupTight : group;
}

const TAGS = { div: motion.div, header: motion.header } as const;

type RevealProps = {
    as?: keyof typeof TAGS;
    className?: string;
    id?: string;
    /** How the block arrives. Ignored when `stagger` is set. */
    effect?: Effect;
    /** Stay still and reveal the `RevealPart` children one after another instead. */
    stagger?: Stagger;
    children: React.ReactNode;
};

/** One block that rises into place when scrolled into view. */
export function Reveal({
    as = "div",
    className,
    id,
    effect = "rise",
    stagger = false,
    children,
}: RevealProps) {
    const Tag = TAGS[as];
    return (
        <Tag
            id={id}
            className={className}
            variants={stagger ? staggerVariants(stagger) : EFFECTS[effect]}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
        >
            {children}
        </Tag>
    );
}

const PARTS = {
    div: motion.div,
    p: motion.p,
    h2: motion.h2,
    h3: motion.h3,
} as const;

/** One step of a `Reveal stagger` block. It waits for its turn, then rises in. */
export function RevealPart({
    as = "div",
    className,
    id,
    children,
}: {
    as?: keyof typeof PARTS;
    className?: string;
    id?: string;
    children: React.ReactNode;
}) {
    const Tag = PARTS[as];
    return (
        <Tag id={id} className={className} variants={rise}>
            {children}
        </Tag>
    );
}

const LISTS = { ul: motion.ul, ol: motion.ol } as const;

/** A list whose `RevealItem` children rise in one after another. */
export function RevealList({
    as = "ul",
    className,
    tight = false,
    children,
    ...aria
}: {
    as?: keyof typeof LISTS;
    className?: string;
    /** Step short lines 50ms apart instead of 80ms. */
    tight?: boolean;
    children: React.ReactNode;
    "aria-label"?: string;
    "aria-labelledby"?: string;
}) {
    const Tag = LISTS[as];
    return (
        <Tag
            {...aria}
            className={className}
            variants={tight ? groupTight : group}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
        >
            {children}
        </Tag>
    );
}

/**
 * A list item that rises in. Inside a `RevealList` it follows the stagger;
 * with `standalone` it reveals on its own (for tall rows).
 */
export function RevealItem({
    className,
    standalone = false,
    children,
}: {
    className?: string;
    standalone?: boolean;
    children: React.ReactNode;
}) {
    return (
        <motion.li
            className={className}
            variants={rise}
            {...(standalone && { initial: "hidden", whileInView: "show", viewport: VIEWPORT })}
        >
            {children}
        </motion.li>
    );
}

/**
 * A decorative tick or badge that pops in when the reveal around it plays.
 * Outside a reveal it simply shows.
 */
export function Pop({ className, children }: { className?: string; children?: React.ReactNode }) {
    return (
        <motion.span aria-hidden="true" className={className} variants={pop}>
            {children}
        </motion.span>
    );
}

/** A decorative bar that draws from its leading edge when the reveal around it plays. */
export function Draw({ className }: { className?: string }) {
    return (
        <motion.span
            aria-hidden="true"
            className={className}
            variants={draw}
            style={{ originX: 0 }}
        />
    );
}

/**
 * A layer that starts a little low and rises to its place as the page scrolls it
 * up the screen. Tied to the scroll position, so it moves with the finger and never
 * plays on its own. Still under reduced motion.
 */
export function ScrollRise({
    className,
    children,
}: {
    className?: string;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    // From the moment its top edge enters the screen until that edge reaches the middle.
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "start center"] });
    const y = useTransform(scrollYProgress, [0, 1], reduce ? [0, 0] : [reveal.drift, 0]);

    return (
        <div ref={ref} className={className}>
            <motion.div style={{ y }}>{children}</motion.div>
        </div>
    );
}

/** Thin bar across the top of the screen that fills as the page is read. */
export function ScrollProgress() {
    const { scrollYProgress } = useScroll();
    return (
        <motion.span
            aria-hidden="true"
            style={{ scaleX: scrollYProgress, originX: 0 }}
            className="pointer-events-none fixed inset-x-0 inset-bs-0 z-50 bg-linear-to-r from-brand to-highlight block-0.5"
        />
    );
}

/**
 * Background layer that drifts slower than the page (parallax). Oversized by
 * 10% top and bottom so the drift never shows an edge. Still under reduced motion.
 */
export function ParallaxLayer({
    className,
    children,
}: {
    className?: string;
    children: React.ReactNode;
}) {
    const ref = useRef<HTMLDivElement>(null);
    const reduce = useReducedMotion();
    const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
    const y = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["-6%", "6%"]);

    return (
        <div
            ref={ref}
            aria-hidden="true"
            className={cn("absolute inset-0 overflow-clip", className)}
        >
            <motion.div style={{ y }} className="absolute inset-x-0 -inset-y-1/10">
                {children}
            </motion.div>
        </div>
    );
}
