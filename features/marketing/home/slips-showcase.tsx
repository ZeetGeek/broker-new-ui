"use client";

import { type ComponentType, type KeyboardEvent, type TouchEvent, useRef, useState } from "react";

import { motion, useInView, useReducedMotion } from "motion/react";

import { duration, ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import {
    type AppIcon,
    CalendarClock,
    Check,
    ChevronLeft,
    ChevronRight,
    ListChecks,
    MessageCircle,
    PhoneCall,
    Share2,
    Wallet,
} from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { ClientBypassScene } from "./scenes/client-bypass-scene";
import { DoubleBookingScene } from "./scenes/double-booking-scene";
import { LostNumberScene } from "./scenes/lost-number-scene";
import { MissedFollowUpScene } from "./scenes/missed-follow-up-scene";
import { OwnerUpdatesScene } from "./scenes/owner-updates-scene";
import type { SceneProps } from "./scenes/scene-stage";
import { UnclearEarningsScene } from "./scenes/unclear-earnings-scene";
import { ArtObject } from "./art-object";
import { type ArtSlot, LANDING_ART } from "./images";

type Slip = {
    /** Short name under the progress bar. */
    tab: string;
    art: ArtSlot;
    icon: AppIcon;
    /** Coded motion scene. Shown in place of the artwork slot when set. */
    scene?: ComponentType<SceneProps>;
    problem: string;
    cost: string;
    fix: string;
    how: string;
};

const SLIPS: Slip[] = [
    {
        tab: "Lost number",
        art: LANDING_ART.slipChats,
        icon: MessageCircle,
        scene: LostNumberScene,
        problem: "A client's number is buried somewhere in your chats.",
        cost: "By the time you find it, they have called another broker.",
        fix: "Every client sits on one card.",
        how: "Areas, budget and number together. Call or WhatsApp in one tap.",
    },
    {
        tab: "Double booking",
        art: LANDING_ART.slipDoubleBooked,
        icon: CalendarClock,
        scene: DoubleBookingScene,
        problem: "Two site visits end up booked for the same time.",
        cost: "One client waits at the gate while you are across town.",
        fix: "You only pick from free times.",
        how: "Choose the property, the client and a time you are free.",
    },
    {
        tab: "Client bypass",
        art: LANDING_ART.slipShared,
        icon: Share2,
        scene: ClientBypassScene,
        problem: "You share a listing and the client goes straight to the owner.",
        cost: "The deal closes without you, and so does your commission.",
        fix: "Shared listings hide the address.",
        how: "Clients see photos, details and price. The exact address stays with you.",
    },
    {
        tab: "Owner updates",
        art: LANDING_ART.slipOwnerCalls,
        icon: PhoneCall,
        scene: OwnerUpdatesScene,
        problem: "The owner calls again to ask if there is any news.",
        cost: "You scroll through old chats to remember who saw the place.",
        fix: "Each listing's progress in one place.",
        how: "See which clients are interested and where each deal stands.",
    },
    {
        tab: "Missed follow-up",
        art: LANDING_ART.slipFollowUp,
        icon: ListChecks,
        scene: MissedFollowUpScene,
        problem: "You promise to call back, then the day gets away from you.",
        cost: "The client hears from someone else first.",
        fix: "Follow-ups land on the right day.",
        how: "Type a task the way you say it. It shows up on the day and time.",
    },
    {
        tab: "Unclear earnings",
        art: LANDING_ART.slipEarnings,
        icon: Wallet,
        scene: UnclearEarningsScene,
        problem: "The month ends and you are not sure what you earned.",
        cost: "Your commission lives in your head and a few old messages.",
        fix: "See your estimated commission.",
        how: "Worked out from the commission set on each listing, month by month.",
    },
];

/** How long each problem stays up before the next one. */
const SLIP_MS = 7000;
/** A sideways swipe shorter than this is treated as a tap or a scroll. */
const SWIPE_PX = 40;

function slipNumber(index: number) {
    return String(index + 1).padStart(2, "0");
}

/**
 * Six everyday problems, one per slide: the problem and its fix beside one large picture.
 * The slide moves on by itself; the bars underneath show the timer and jump to any problem.
 * Design: Figma "Ogently Landing Page" → Landing page → Section / Where deals slip.
 */
export function SlipsShowcase({ header }: { header: React.ReactNode }) {
    const reduceMotion = useReducedMotion();
    const rootRef = useRef<HTMLDivElement>(null);
    const inView = useInView(rootRef, { amount: 0.3 });
    const [active, setActive] = useState(0);
    const [hovered, setHovered] = useState(false);
    const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
    const touchStartX = useRef<number | null>(null);

    // Moves on by itself. Hover pauses it, and so does being scrolled out of view.
    const autoplay = !reduceMotion;
    const paused = hovered || !inView;

    function go(index: number) {
        setActive((index + SLIPS.length) % SLIPS.length);
    }

    function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
        const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!step) return;
        event.preventDefault();
        const next = (active + step + SLIPS.length) % SLIPS.length;
        setActive(next);
        tabRefs.current[next]?.focus();
    }

    function onTouchStart(event: TouchEvent) {
        touchStartX.current = event.touches[0].clientX;
    }

    function onTouchEnd(event: TouchEvent) {
        if (touchStartX.current === null) return;
        const delta = event.changedTouches[0].clientX - touchStartX.current;
        touchStartX.current = null;
        if (Math.abs(delta) < SWIPE_PX) return;
        go(active + (delta < 0 ? 1 : -1));
    }

    return (
        <div
            ref={rootRef}
            onPointerEnter={(event) => event.pointerType === "mouse" && setHovered(true)}
            onPointerLeave={() => setHovered(false)}
        >
            <div className="flex items-end justify-between gap-6">
                {header}
                <div className="hidden shrink-0 gap-2 md:flex">
                    <Button
                        variant="outline"
                        size="icon-lg"
                        aria-label="Previous problem"
                        disabled={active === 0}
                        onClick={() => go(active - 1)}
                    >
                        <ChevronLeft aria-hidden="true" />
                    </Button>
                    <Button
                        variant="outline"
                        size="icon-lg"
                        aria-label="Next problem"
                        onClick={() => go(active + 1)}
                    >
                        <ChevronRight aria-hidden="true" />
                    </Button>
                </div>
            </div>

            {/* Every slide sits in the same grid cell, so the card is as tall as the tallest one
                and never jumps when the slide changes. */}
            <div
                onTouchStart={onTouchStart}
                onTouchEnd={onTouchEnd}
                className="
                  mbs-6 grid touch-pan-y rounded-card bg-surface p-3 shadow-sm ring-1
                  ring-border-warm/50
                  md:mbs-12
                  lg:p-4
                "
            >
                {SLIPS.map(({ art, icon, scene: Scene, problem, cost, fix, how }, i) => {
                    const on = i === active;
                    return (
                        <motion.div
                            key={problem}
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
                                `
                                  col-start-1 row-start-1 flex flex-col
                                  lg:flex-row lg:gap-4 lg:min-block-130
                                `,
                                !on && "pointer-events-none",
                            )}
                        >
                            {Scene ? (
                                <Scene
                                    active={on}
                                    paused={paused}
                                    className="
                                      aspect-square rounded-inner sm:aspect-4/3
                                      lg:order-last lg:aspect-auto lg:flex-1
                                    "
                                />
                            ) : (
                                <ArtObject
                                    art={art}
                                    icon={icon}
                                    sizes="(min-width: 1024px) 680px, 92vw"
                                    className="
                                      aspect-square rounded-inner sm:aspect-4/3
                                      lg:order-last lg:aspect-auto lg:flex-1
                                    "
                                />
                            )}

                            <div
                                className="
                                  flex flex-col justify-between gap-5 px-2 pbs-5 pbe-2
                                  lg:shrink-0 lg:gap-8 lg:p-8 lg:inline-5/12
                                "
                            >
                                <div className="flex flex-col gap-3 lg:gap-4">
                                    <p className="eyebrow">
                                        {slipNumber(i)} / {slipNumber(SLIPS.length - 1)}
                                    </p>
                                    <h3 className="h1 text-pretty text-ink">{problem}</h3>
                                    <p className="body-lg text-ink-muted">{cost}</p>
                                </div>

                                <div className="flex items-start gap-3 border-bs border-border-warm pbs-4 lg:pbs-5">
                                    <span
                                        aria-hidden="true"
                                        className="
                                          mbs-0.5 grid shrink-0 place-items-center rounded-full
                                          bg-highlight text-highlight-ink block-6 inline-6
                                        "
                                    >
                                        <Check className="block-4 inline-4" stroke={3} />
                                    </span>
                                    <div className="flex flex-col gap-1">
                                        <p className="h6 text-brand-text">{fix}</p>
                                        <p className="body text-ink-muted">{how}</p>
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    );
                })}
            </div>

            <div
                role="tablist"
                aria-label="Everyday problems"
                onKeyDown={onKeyDown}
                className="mbs-1 flex gap-1.5 lg:mbs-8 lg:gap-4"
            >
                {SLIPS.map(({ tab }, i) => {
                    const on = i === active;
                    return (
                        <button
                            key={tab}
                            ref={(el) => {
                                tabRefs.current[i] = el;
                            }}
                            type="button"
                            role="tab"
                            id={`slip-tab-${i}`}
                            aria-selected={on}
                            aria-controls={`slip-panel-${i}`}
                            aria-label={tab}
                            tabIndex={on ? 0 : -1}
                            onClick={() => setActive(i)}
                            className="
                              group touch-target flex flex-1 cursor-pointer flex-col justify-center gap-3 rounded-control text-start
                              min-block-11 min-inline-0
                              focus-visible:outline-none
                              lg:justify-start lg:min-block-0
                            "
                        >
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "block overflow-clip rounded-full block-1 inline-full",
                                    i < active ? "bg-brand" : "bg-border-warm",
                                )}
                            >
                                {on && (
                                    // The timer: when it fills, the next problem shows.
                                    <span
                                        key={active}
                                        className="block origin-left rounded-full bg-brand block-full"
                                        style={
                                            autoplay
                                                ? {
                                                      animation: `slip-progress ${SLIP_MS}ms linear forwards`,
                                                      animationPlayState: paused
                                                          ? "paused"
                                                          : "running",
                                                  }
                                                : undefined
                                        }
                                        onAnimationEnd={() => go(active + 1)}
                                    />
                                )}
                            </span>
                            <span
                                className={cn(
                                    "body-sm hidden truncate transition-colors duration-150 lg:block",
                                    on
                                        ? "font-semibold text-ink"
                                        : "text-ink-subtle group-hover:text-ink",
                                    // Keyboard focus shows as an underline, not a box.
                                    "group-focus-visible:text-ink group-focus-visible:underline group-focus-visible:underline-offset-4",
                                )}
                            >
                                {tab}
                            </span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
