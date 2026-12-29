"use client";

import { useId, useState } from "react";

import { AnimatePresence, motion } from "motion/react";

import { formatSampleAmount } from "@/lib/format/sample-amount";
import { duration, ease, spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import {
    Bath,
    Bed,
    Check,
    Eye,
    HandCoins,
    Lock,
    LockKeyhole,
    MapPin,
    Ruler,
    Tag,
} from "@/components/shared/icons";

import { useLandingCurrency } from "../landing/landing-currency";

type View = "client" | "you";

const VIEWS = [
    { value: "client", label: "Client's view", icon: Eye },
    { value: "you", label: "Your view", icon: LockKeyhole },
] as const;

/** Sample listing. Amounts are written in rupees and shown in the visitor's currency. */
const ASKING_INR = 12_500_000;
const LOWEST_INR = 11_800_000;
const COMMISSION_PERCENT = 2;

const COVER = "/property/full/16-living-room-cover.webp";
const GALLERY = [
    { src: "/property/full/06-high-rise-apartment-building.webp", label: "The building" },
    { src: "/property/full/03-modular-kitchen.webp", label: "Kitchen" },
    { src: "/property/full/04-master-bedroom.webp", label: "Bedroom" },
];
const MORE_PHOTOS = 6;

const FACTS = [
    { icon: Bed, label: "3 beds" },
    { icon: Bath, label: "2 baths" },
    { icon: Ruler, label: "1,450 sq ft" },
];

const IN_THE_LINK = ["Photos", "Property details", "Asking price"];

const CAPTION: Record<View, string> = {
    client: "Enough to want a viewing. Nothing to go around you.",
    you: "Only you see these. They never go in the link.",
};

const swap = {
    initial: { opacity: 0, y: 4, filter: "blur(4px)" },
    animate: { opacity: 1, y: 0, filter: "blur(0px)" },
    exit: { opacity: 0, y: -4, filter: "blur(4px)" },
    transition: { duration: duration.base, ease: ease.out },
};

/**
 * One sample listing with a switch between two views. The left side is the
 * page the client opens from your link; the right side lists what is in that
 * link and what never leaves your account, revealed in "Your view".
 */
export function SharedListingDemo() {
    const [view, setView] = useState<View>("client");
    const currency = useLandingCurrency();
    const panelId = useId();
    const mine = view === "you";

    const PRIVATE = [
        {
            icon: MapPin,
            label: "Exact address",
            value: "Flat 1204, Tower B",
            why: "To visit, they come back to you",
        },
        {
            icon: Tag,
            label: "Owner's lowest price",
            value: formatSampleAmount(LOWEST_INR, currency),
            why: "Your room to negotiate stays yours",
        },
        {
            icon: HandCoins,
            label: "Your commission",
            value: `${COMMISSION_PERCENT}%, about ${formatSampleAmount(
                (LOWEST_INR * COMMISSION_PERCENT) / 100,
                currency,
            )}`,
            why: "What you earn is for your eyes only",
        },
    ];

    return (
        <div className="mx-auto grid gap-4 rounded-card border border-canvas/10 bg-canvas/5 p-3 text-canvas backdrop-blur-sm max-inline-5xl sm:p-4 lg:grid-cols-12 lg:gap-5">
            {/* The listing as it opens from the link. */}
            <div className="flex flex-col gap-3 lg:col-span-7">
                <div className="relative aspect-video overflow-clip rounded-inner bg-brand-soft">
                    <AppImage
                        src={COVER}
                        alt="Sample listing: a bright living room with a balcony and city view at golden hour"
                        fill
                        sizes="(min-width: 1024px) 560px, 100vw"
                        className="object-cover"
                    />
                    <span className="body-xs absolute inset-s-3 inset-bs-3 rounded-full bg-canvas px-2.5 py-1 font-semibold text-ink shadow-xs">
                        For sale
                    </span>
                    <span className="body-xs absolute inset-e-3 inset-bs-3 flex items-center gap-1 rounded-full bg-brand-ink/80 px-2.5 py-1 font-medium text-canvas backdrop-blur-sm">
                        <Eye aria-hidden="true" className="block-3.5 inline-3.5" />
                        Opened from your link
                    </span>
                </div>

                <ul className="grid grid-cols-4 gap-2">
                    {GALLERY.map(({ src, label }) => (
                        <li
                            key={src}
                            className="relative aspect-4/3 overflow-clip rounded-inner bg-brand-soft"
                        >
                            <AppImage
                                src={src}
                                alt={label}
                                fill
                                sizes="(min-width: 1024px) 130px, 25vw"
                                className="object-cover"
                            />
                        </li>
                    ))}
                    <li className="body-sm grid aspect-4/3 place-items-center rounded-inner bg-canvas/10 font-semibold text-canvas/70">
                        +{MORE_PHOTOS} photos
                    </li>
                </ul>

                <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-2 pbs-1">
                    <div className="flex flex-col gap-1">
                        <p className="h4 text-canvas">3 bedroom apartment</p>
                        <p className="body-sm flex items-center gap-1.5 text-canvas/60">
                            <MapPin aria-hidden="true" className="block-4 inline-4" />
                            Lakeview Residency
                        </p>
                    </div>
                    <div className="flex flex-col items-end gap-0.5">
                        <span className="body-xs text-canvas/60">Asking price</span>
                        <span className="h3 tabular text-canvas">
                            {formatSampleAmount(ASKING_INR, currency)}
                        </span>
                    </div>
                </div>

                <ul className="flex flex-wrap gap-2">
                    {FACTS.map(({ icon: Icon, label }) => (
                        <li
                            key={label}
                            className="body-sm flex items-center gap-1.5 rounded-full bg-canvas/10 px-3 py-1.5 text-canvas"
                        >
                            <Icon aria-hidden="true" className="text-canvas/60 block-4 inline-4" />
                            {label}
                        </li>
                    ))}
                </ul>
            </div>

            {/* What is in the link, and what stays with you. */}
            <div className="flex flex-col gap-4 lg:col-span-5">
                <ViewSwitch value={view} onChange={setView} panelId={panelId} />

                <div id={panelId} role="tabpanel" className="flex flex-1 flex-col gap-4">
                    <div className="flex flex-col gap-3 rounded-inner border border-canvas/10 bg-canvas/5 p-4">
                        <p className="eyebrow flex items-center gap-2 text-highlight">
                            <Eye aria-hidden="true" className="block-4 inline-4" />
                            In the link
                        </p>
                        <ul className="flex flex-col gap-2.5">
                            {IN_THE_LINK.map((label) => (
                                <li
                                    key={label}
                                    className="body flex items-center gap-3 font-medium text-canvas"
                                >
                                    <span className="grid shrink-0 place-items-center rounded-full bg-highlight text-highlight-ink block-5 inline-5">
                                        <Check
                                            aria-hidden="true"
                                            className="block-3 inline-3"
                                            stroke={3}
                                        />
                                    </span>
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div
                        className={cn(
                            "flex flex-1 flex-col gap-3 rounded-inner p-4 transition-colors duration-220 ease-out motion-reduce:transition-none",
                            mine ? "bg-brand-deep" : "bg-canvas/5",
                        )}
                    >
                        <p
                            className={cn(
                                "eyebrow flex items-center gap-2",
                                mine ? "text-highlight" : "text-canvas/60",
                            )}
                        >
                            <LockKeyhole aria-hidden="true" className="block-4 inline-4" />
                            Never in the link
                        </p>
                        <ul className="flex flex-col gap-2">
                            {PRIVATE.map(({ icon: Icon, label, value, why }) => (
                                <li
                                    key={label}
                                    className="flex flex-col gap-1 rounded-inner bg-canvas/8 p-3 transition-colors duration-220 ease-out motion-reduce:transition-none"
                                >
                                    <span className="flex items-center justify-between gap-3">
                                        <span className="body-sm flex items-center gap-2 font-medium text-canvas">
                                            <Icon
                                                aria-hidden="true"
                                                className="shrink-0 block-4 inline-4"
                                            />
                                            {label}
                                        </span>
                                        <span className="grid shrink-0 items-center justify-items-end text-end min-block-6">
                                            <AnimatePresence mode="wait" initial={false}>
                                                {mine ? (
                                                    <motion.span
                                                        key="value"
                                                        {...swap}
                                                        className="body-sm font-semibold text-canvas"
                                                    >
                                                        {value}
                                                    </motion.span>
                                                ) : (
                                                    <motion.span
                                                        key="hidden"
                                                        {...swap}
                                                        className="flex items-center gap-1.5 text-canvas/50"
                                                    >
                                                        {/* Redacted: the value exists, the client cannot read it. */}
                                                        <span
                                                            aria-hidden="true"
                                                            className="rounded-full bg-canvas/15 block-2.5 inline-12"
                                                        />
                                                        <Lock
                                                            aria-hidden="true"
                                                            className="block-3.5 inline-3.5"
                                                        />
                                                        <span className="sr-only">
                                                            Hidden from your client
                                                        </span>
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </span>
                                    </span>
                                    <span className="body-xs ps-6 text-canvas/60">{why}</span>
                                </li>
                            ))}
                        </ul>
                        <p
                            aria-live="polite"
                            className="body-sm mbs-auto pbs-1 text-pretty text-canvas/70"
                        >
                            {CAPTION[view]}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

/**
 * Two-way switch for the dark card: a glass track with a highlight pill that
 * slides to the chosen view. Arrow keys move between the two tabs.
 */
function ViewSwitch({
    value,
    onChange,
    panelId,
}: {
    value: View;
    onChange: (view: View) => void;
    panelId: string;
}) {
    const pillId = useId();

    function onKeyDown(event: React.KeyboardEvent<HTMLDivElement>) {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const next = value === "client" ? "you" : "client";
        onChange(next);
        event.currentTarget.querySelector<HTMLButtonElement>(`[data-view="${next}"]`)?.focus();
    }

    return (
        <div
            role="tablist"
            aria-label="Whose view of the listing"
            onKeyDown={onKeyDown}
            className="grid grid-cols-2 gap-1 rounded-control border border-canvas/10 bg-canvas/8 p-1"
        >
            {VIEWS.map(({ value: option, label, icon: Icon }) => {
                const selected = option === value;
                return (
                    <button
                        key={option}
                        type="button"
                        role="tab"
                        data-view={option}
                        aria-selected={selected}
                        aria-controls={panelId}
                        tabIndex={selected ? 0 : -1}
                        onClick={() => onChange(option)}
                        className={cn(
                            "body-sm relative isolate flex items-center justify-center gap-2 rounded-inner font-semibold min-block-11",
                            "transition-colors duration-160 ease-out motion-reduce:transition-none",
                            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight",
                            selected ? "text-highlight-ink" : "text-canvas/70 hover:text-canvas",
                        )}
                    >
                        {selected && (
                            <motion.span
                                layoutId={pillId}
                                aria-hidden="true"
                                transition={spring.snappy}
                                className="absolute inset-0 -z-10 rounded-inner bg-highlight shadow-sm"
                            />
                        )}
                        <Icon aria-hidden="true" className="block-4 inline-4" />
                        {label}
                    </button>
                );
            })}
        </div>
    );
}
