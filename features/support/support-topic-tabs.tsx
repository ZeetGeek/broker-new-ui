"use client";

import { useReducedMotion } from "motion/react";

import { spring } from "@/lib/motion/tokens";
import type { SupportTopicId } from "@/lib/support/report";
import { cn } from "@/lib/utils";

import { AnimatedBackground } from "@/components/motion-primitives/animated-background";

const TOPIC_OPTIONS: { value: SupportTopicId; label: string }[] = [
    { value: "bug", label: "Bug" },
    { value: "question", label: "Question" },
    { value: "account", label: "Account" },
    { value: "idea", label: "Idea" },
];

/**
 * Same look as TextSegmentedToggle, sized for a form. On a phone the tabs
 * stretch to fill the card, sharing spare room by label length (fits 320px);
 * from `sm` up they take their natural width.
 */
export function SupportTopicTabs({
    value,
    onValueChange,
}: {
    value: SupportTopicId;
    onValueChange: (value: SupportTopicId) => void;
}) {
    const reduceMotion = useReducedMotion();

    return (
        <div
            role="group"
            aria-label="What is this about?"
            className="
              flex gap-1 rounded-control border border-border-warm bg-surface p-1 shadow-sm
              inline-full
              sm:self-start sm:inline-auto
            "
        >
            <AnimatedBackground
                defaultValue={value}
                onValueChange={(id) => {
                    if (id) onValueChange(id as SupportTopicId);
                }}
                className="rounded-md border border-brand bg-brand-soft shadow-none"
                transition={reduceMotion ? { duration: 0 } : spring.snappy}
            >
                {TOPIC_OPTIONS.map((option) => {
                    const isActive = value === option.value;
                    return (
                        <button
                            key={option.value}
                            data-id={option.value}
                            type="button"
                            aria-pressed={isActive}
                            className={cn(
                                `
                                  relative z-10 inline-flex flex-auto items-center justify-center
                                  rounded-md px-1 text-sm font-semibold whitespace-nowrap
                                  transition-[color] duration-160 block-9
                                  sm:flex-none sm:px-5
                                `,
                                isActive ? "text-brand-text" : "text-ink-muted hover:text-ink",
                            )}
                        >
                            {option.label}
                        </button>
                    );
                })}
            </AnimatedBackground>
        </div>
    );
}
