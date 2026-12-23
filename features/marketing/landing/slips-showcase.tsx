"use client";

import { type ComponentType, type KeyboardEvent, useRef, useState } from "react";

import { motion, useReducedMotion } from "motion/react";

import { duration, ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import {
    type AppIcon,
    ArrowRight,
    Calendar,
    CallIcon,
    Check,
    Contact,
    Lock,
} from "@/components/shared/icons";
import { Badge } from "@/components/ui/badge";

import { APP_NAME } from "@/config/index";

import {
    ChatPileMock,
    ClashMock,
    ClientCardMock,
    LeakyShareMock,
    MissedCallsMock,
    ProgressMock,
    SafeShareMock,
    SlotsMock,
} from "./slips-mocks";

type Mock = ComponentType<{ className?: string }>;

const SLIPS: { Bad: Mock; Good: Mock; Icon: AppIcon; problem: string; fix: string }[] = [
    {
        Bad: ChatPileMock,
        Icon: Contact,
        Good: ClientCardMock,
        problem: "A client's number is buried somewhere in your WhatsApp chats.",
        fix: "Every client on one card.",
    },
    {
        Bad: ClashMock,
        Icon: Calendar,
        Good: SlotsMock,
        problem: "Two site visits end up booked for the same time.",
        fix: "Only free times to choose from.",
    },
    {
        Bad: LeakyShareMock,
        Icon: Lock,
        Good: SafeShareMock,
        problem: "You share a listing and the client goes straight to the owner.",
        fix: "Share listings without the address.",
    },
    {
        Bad: MissedCallsMock,
        Icon: CallIcon,
        Good: ProgressMock,
        problem: "The owner calls again to ask if there is any update.",
        fix: "Each listing's progress in one place.",
    },
];

const SLIP_MS = 7000;

/** Tabbed "problem → fix" stage. Autoplays until the visitor picks a slip themselves. */
export function SlipsShowcase() {
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    const [hovered, setHovered] = useState(false);
    const [chosen, setChosen] = useState(false);
    // Autoplay runs until the visitor picks a slip. Hover only pauses it.
    const autoplay = !reduceMotion && !chosen;
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

    function pick(index: number) {
        setChosen(true);
        setActive(index);
    }

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = (active + step + SLIPS.length) % SLIPS.length;
        pick(next);
        tabRefs.current[next]?.focus();
    }

    return (
        <div
            className="grid gap-6 lg:grid-cols-12 lg:gap-8"
            onPointerEnter={() => setHovered(true)}
            onPointerLeave={() => setHovered(false)}
        >
            <div
                role="tablist"
                aria-label="Where deals slip"
                aria-orientation="vertical"
                onKeyDown={onKeyDown}
                className={`
                  flex flex-col overflow-hidden rounded-card border border-border bg-surface
                  lg:col-span-4
                  xl:col-span-5
                `}
            >
                {SLIPS.map(({ Icon, problem, fix }, i) => {
                    const on = i === active;
                    return (
                        <button
                            key={problem}
                            ref={(el) => {
                                tabRefs.current[i] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`slip-tab-${i}`}
                            aria-selected={on}
                            aria-controls={`slip-panel-${i}`}
                            tabIndex={on ? 0 : -1}
                            onClick={() => pick(i)}
                            className={cn(
                                `
                                  group relative flex flex-1 items-center gap-4 p-4 text-start
                                  transition-colors duration-200
                                  not-first:border-bs not-first:border-border
                                  focus-visible:z-10 focus-visible:outline-2
                                  focus-visible:-outline-offset-2 focus-visible:outline-brand
                                  md:p-5
                                `,
                                "hover:bg-canvas/60",
                            )}
                        >
                            <span
                                className={cn(
                                    `
                                      grid shrink-0 place-items-center rounded-inner
                                      transition-colors duration-200 block-11 inline-11
                                    `,
                                    on
                                        ? "bg-brand text-surface shadow-brand-glow-soft"
                                        : "bg-surface-muted text-ink-muted",
                                )}
                            >
                                <Icon className="block-5 inline-5" aria-hidden="true" />
                            </span>
                            <span className="flex flex-col gap-1 min-inline-0">
                                <span className="body font-semibold text-ink">{problem}</span>
                                {on && (
                                    <motion.span
                                        initial={reduceMotion ? false : { opacity: 0, y: 4 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        transition={{
                                            duration: duration.slow,
                                            ease: ease.smoothOut,
                                        }}
                                        className="body-sm flex items-center gap-1.5 font-medium text-brand-text"
                                    >
                                        <Check
                                            className="shrink-0 block-4 inline-4"
                                            aria-hidden="true"
                                        />
                                        {fix}
                                    </motion.span>
                                )}
                            </span>
                            {on && (
                                // The fill's end advances the slide, so a hover pause freezes both.
                                <span
                                    key={active}
                                    aria-hidden="true"
                                    className="absolute inset-x-0 inset-be-0 origin-left bg-brand block-0.5"
                                    style={
                                        autoplay
                                            ? {
                                                  animation: `slip-progress ${SLIP_MS}ms linear forwards`,
                                                  animationPlayState: hovered
                                                      ? "paused"
                                                      : "running",
                                              }
                                            : undefined
                                    }
                                    onAnimationEnd={() => setActive((i) => (i + 1) % SLIPS.length)}
                                />
                            )}
                        </button>
                    );
                })}
            </div>

            <div
                className={`
                  relative grid overflow-hidden rounded-card border border-border bg-canvas
                  p-5
                  md:p-8
                  lg:col-span-8
                  xl:col-span-7
                `}
            >
                {SLIPS.map(({ Bad, Good, fix }, i) => {
                    const on = i === active;
                    return (
                        <motion.div
                            key={fix}
                            id={`slip-panel-${i}`}
                            role="tabpanel"
                            aria-labelledby={`slip-tab-${i}`}
                            aria-hidden={!on}
                            inert={!on}
                            initial={false}
                            animate={{ opacity: on ? 1 : 0, y: on ? 0 : 12 }}
                            transition={{
                                duration: reduceMotion ? 0 : duration.slow,
                                ease: ease.smoothOut,
                            }}
                            className={cn(
                                "col-start-1 row-start-1 flex flex-col justify-center",
                                !on && "pointer-events-none",
                            )}
                        >
                            <div
                                className="relative grid gap-4 sm:grid-cols-2 sm:gap-10"
                                aria-hidden="true"
                            >
                                <figure className="hidden flex-col gap-3 sm:flex">
                                    <Badge color="red" className="self-start">
                                        Without
                                    </Badge>
                                    <Bad className="opacity-80 shadow-sm saturate-50" />
                                </figure>
                                <span
                                    className={`
                                      absolute inset-s-1/2 inset-bs-1/2 z-10 hidden -translate-1/2
                                      text-ink-subtle
                                      sm:block
                                    `}
                                >
                                    <ArrowRight className="block-6 inline-6" />
                                </span>
                                <figure className="flex flex-col gap-3">
                                    <Badge color="emerald" className="self-start">
                                        With {APP_NAME}
                                    </Badge>
                                    <Good className="shadow-lg" />
                                </figure>
                            </div>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
