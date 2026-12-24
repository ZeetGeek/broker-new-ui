"use client";

import { useRef } from "react";

import { motion, useReducedMotion, useScroll, useTransform, type Variants } from "motion/react";

import { reveal } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

/*
 * Scroll reveals for the landing page. Each plays once, as soon as a sliver
 * of the block is on screen, so a fast scroll never lands on a blank area.
 * Reduced motion is handled by <MotionConfig reducedMotion="user"> at the root
 * (transforms drop, opacity stays).
 */

const VIEWPORT = { once: true, amount: 0.15 } as const;

const rise: Variants = {
    hidden: { opacity: 0, y: reveal.distance },
    show: {
        opacity: 1,
        y: 0,
        transition: { duration: reveal.duration, ease: reveal.ease },
    },
};

const group: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: reveal.stagger } },
};

const TAGS = { div: motion.div, header: motion.header } as const;

type RevealProps = {
    as?: keyof typeof TAGS;
    className?: string;
    id?: string;
    children: React.ReactNode;
};

/** One block that rises into place when scrolled into view. */
export function Reveal({ as = "div", className, id, children }: RevealProps) {
    const Tag = TAGS[as];
    return (
        <Tag
            id={id}
            className={className}
            variants={rise}
            initial="hidden"
            whileInView="show"
            viewport={VIEWPORT}
        >
            {children}
        </Tag>
    );
}

const LISTS = { ul: motion.ul, ol: motion.ol } as const;

/** A list whose `RevealItem` children rise in one after another. */
export function RevealList({
    as = "ul",
    className,
    children,
}: {
    as?: keyof typeof LISTS;
    className?: string;
    children: React.ReactNode;
}) {
    const Tag = LISTS[as];
    return (
        <Tag
            className={className}
            variants={group}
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
