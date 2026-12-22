import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import {
    CallIcon,
    Check,
    EyeOff,
    Lock,
    Search,
    TrendingUp,
    WhatsAppIcon,
} from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { buttonVariants } from "@/components/ui/button";

import { SampleAmount, SampleRange } from "./landing-currency";

/*
 * Small illustrations for the "Where deals slip" section. Each pair shows the slip (the "bad"
 * half) and what the app shows instead (the "good" half). They are decorative (aria-hidden by
 * the parent); the real copy lives in slips.tsx. Names and figures are sample data.
 */

const CARD = "rounded-card border border-border bg-surface p-4 body-sm text-ink";

function Pill({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <span
            className={cn(
                `
                  body-xs inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-semibold
                  whitespace-nowrap
                `,
                className,
            )}
        >
            {children}
        </span>
    );
}

const FAKE_BUTTON = "pointer-events-none font-semibold";

/* 1. Client numbers --------------------------------------------------------------------- */

const CHATS = [
    ["Broker group", "Anyone has a 3-bed flat in Lakeside?"],
    ["Owner Sharma", "Photos sent"],
    ["Rahul S.", "Call me after 5"],
    ["Plot 14 owner", "Is it still available?"],
];

export function ChatPileMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-1", className)}>
            <div className="mbe-2 flex items-center gap-2 rounded-full bg-surface-muted px-3 py-1.5">
                <Search className="text-ink-subtle block-4 inline-4" aria-hidden="true" />
                <span className="flex-1 text-ink-subtle">Rahul number…</span>
                <Pill className="bg-danger-soft text-danger">98 chats</Pill>
            </div>
            {CHATS.map(([name, text], i) => (
                <div
                    key={name}
                    className={cn(
                        "flex items-center gap-3 py-2",
                        i > 0 && "border-bs border-surface-muted",
                        i === 2 && "opacity-70",
                        i === 3 && "opacity-40",
                    )}
                >
                    <span className="shrink-0 rounded-full bg-border block-8 inline-8" />
                    <div className="min-inline-0">
                        <p className="font-semibold">{name}</p>
                        <p className="body-xs truncate text-ink-subtle">{text}</p>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ClientCardMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-4", className)}>
            <div className="flex items-center gap-3">
                <UserAvatar name="Rahul S." size="md" framed={false} />
                <div className="flex-1 min-inline-0">
                    <p className="h6 text-ink">Rahul S.</p>
                    <p className="text-ink-subtle">
                        <SampleRange fromInr={40_000_000} toInr={50_000_000} />
                    </p>
                </div>
                <Pill className="bg-brand-soft text-brand-text">Buyer</Pill>
            </div>
            <div className="flex flex-wrap gap-1.5">
                {["Lakeside", "Hillside", "Old Town"].map((area) => (
                    <Pill key={area} className="bg-surface-muted text-ink-muted">
                        {area}
                    </Pill>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-2">
                <span
                    className={cn(buttonVariants({ size: "md", variant: "outline" }), FAKE_BUTTON)}
                >
                    <CallIcon aria-hidden="true" /> Call
                </span>
                <span
                    className={cn(buttonVariants({ size: "md", variant: "accent" }), FAKE_BUTTON)}
                >
                    <WhatsAppIcon aria-hidden="true" /> WhatsApp
                </span>
            </div>
        </div>
    );
}

/* 2. Double-booked visits --------------------------------------------------------------- */

export function ClashMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-3", className)}>
            <div className="flex items-center justify-between">
                <p className="h6 text-ink">Today</p>
                <Pill className="bg-danger text-surface">2 visits at 5 PM</Pill>
            </div>
            <div className="flex flex-col">
                <TimeRow label="4 PM" />
                <TimeRow label="5 PM">
                    <div className="flex flex-col">
                        <div className="rounded-inner border border-brand/40 bg-brand-soft px-3 pbs-2 pbe-5">
                            <p className="font-semibold">Villa with a pool</p>
                            <p className="body-xs text-ink-subtle">5:00 PM · Rahul S.</p>
                        </div>
                        <div
                            className={`
                              relative ms-6 -mbs-3 rotate-2 rounded-inner border border-danger/50
                              bg-danger-soft px-3 py-2 shadow-md
                            `}
                        >
                            <p className="font-semibold">Bungalow</p>
                            <p className="body-xs text-ink-subtle">5:00 PM · Priya K.</p>
                        </div>
                    </div>
                </TimeRow>
                <TimeRow label="6 PM" />
            </div>
        </div>
    );
}

function TimeRow({ label, children }: { label: string; children?: ReactNode }) {
    return (
        <div className="flex gap-3 border-bs border-dashed border-border py-2">
            <span className="body-xs shrink-0 text-ink-subtle inline-10">{label}</span>
            <div className="flex-1 min-inline-0">{children}</div>
        </div>
    );
}

const SLOTS = ["4:30 PM", "5:30 PM", "6:00 PM", "6:30 PM"];

export function SlotsMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-4", className)}>
            <div className="flex items-center justify-between">
                <p className="h6 text-ink">Pick a time</p>
                <Pill className="bg-surface-muted text-ink-muted">30 min</Pill>
            </div>
            <div className="grid grid-cols-2 gap-2">
                {SLOTS.map((slot) => {
                    const on = slot === "5:30 PM";
                    return (
                        <span
                            key={slot}
                            className={cn(
                                `
                                  flex items-center justify-center gap-1.5 rounded-control border
                                  py-2.5 font-semibold
                                `,
                                on
                                    ? "border-brand bg-brand text-surface"
                                    : "border-border bg-surface text-ink",
                            )}
                        >
                            {on && <Check className="block-4 inline-4" aria-hidden="true" />}
                            {slot}
                        </span>
                    );
                })}
            </div>
            <p className="body-xs text-ink-subtle">Times you have already booked are hidden.</p>
        </div>
    );
}

/* 3. Shared listing --------------------------------------------------------------------- */

function ListingHead() {
    return (
        <div className="flex items-center gap-3">
            <div className="relative shrink-0 overflow-hidden rounded-inner block-16 inline-20">
                <AppImage
                    src="/properties/1.jpg"
                    alt=""
                    fill
                    sizes="80px"
                    className="object-cover"
                />
            </div>
            <div className="min-inline-0">
                <p className="h6 text-ink">Villa with a pool</p>
                <p className="truncate text-ink-subtle">4-bed · 3,200 sq ft</p>
            </div>
        </div>
    );
}

const LEAKS: [label: string, value: ReactNode][] = [
    ["Address", "Plot 14, Sector 21"],
    ["Owner", "Mr. Sharma · 98•••"],
    ["Lowest price", <SampleAmount key="lowest-price" inr={42_000_000} />],
    ["Your commission", "2%"],
];

export function LeakyShareMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-3", className)}>
            <ListingHead />
            <dl className="flex flex-col gap-2">
                {LEAKS.map(([label, value]) => (
                    <div key={label} className="flex items-center justify-between gap-3">
                        <dt className="text-ink-subtle">{label}</dt>
                        <dd className="text-end font-semibold text-danger">{value}</dd>
                    </div>
                ))}
            </dl>
        </div>
    );
}

const HIDDEN = ["Address", "Lowest price", "Commission"];

export function SafeShareMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-3", className)}>
            <ListingHead />
            <dl className="flex flex-col gap-2">
                <div className="flex items-center justify-between">
                    <dt className="text-ink-subtle">Asking price</dt>
                    <dd className="h5 text-brand tabular-nums">
                        <SampleAmount inr={48_000_000} />
                    </dd>
                </div>
                {HIDDEN.map((label) => (
                    <div key={label} className="flex items-center justify-between">
                        <dt className="text-ink-subtle">{label}</dt>
                        <dd className="flex items-center gap-2 text-brand">
                            <span className="rounded-full bg-surface-muted block-2.5 inline-16" />
                            <Lock className="block-4 inline-4" aria-hidden="true" />
                        </dd>
                    </div>
                ))}
            </dl>
            <span className={cn(buttonVariants({ size: "md", variant: "accent" }), FAKE_BUTTON)}>
                <EyeOff aria-hidden="true" /> Ask your broker
            </span>
        </div>
    );
}

/* 4. Owner updates ---------------------------------------------------------------------- */

const BUBBLES = ["Any update on my flat?", "Hello?", "Please call me back"];

export function MissedCallsMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-2", className)}>
            <div className="mbe-1 flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-inline-0">
                    <UserAvatar name="Owner Sharma" size="xs" framed={false} />
                    <p className="truncate font-semibold">Owner Sharma</p>
                </div>
                <Pill className="bg-danger text-surface">
                    <CallIcon className="block-3 inline-3" aria-hidden="true" /> 3 missed
                </Pill>
            </div>
            {BUBBLES.map((text, i) => (
                <span
                    key={text}
                    className={cn(
                        "rounded-2xl px-3 py-2",
                        i % 2 ? "self-end bg-danger-soft" : "self-start bg-surface-muted",
                    )}
                >
                    {text}
                </span>
            ))}
        </div>
    );
}

const PROGRESS = [
    { label: "Clients attached", value: "4", bar: "inline-2/5" },
    { label: "Site visits done", value: "6", bar: "inline-3/5" },
    {
        label: "Highest offer",
        value: <SampleAmount key="highest-offer" inr={46_000_000} />,
        bar: "inline-full",
    },
];

export function ProgressMock({ className }: { className?: string }) {
    return (
        <div className={cn(CARD, "flex flex-col gap-4", className)}>
            <div className="flex items-center justify-between">
                <p className="h6 text-ink">Villa with a pool</p>
                <Pill className="bg-brand-soft text-brand-text">
                    <TrendingUp className="block-3 inline-3" aria-hidden="true" /> Active
                </Pill>
            </div>
            {PROGRESS.map(({ label, value, bar }) => (
                <div key={label} className="flex flex-col gap-1.5">
                    <div className="flex items-center justify-between">
                        <span className="text-ink-subtle">{label}</span>
                        <span className="font-semibold tabular-nums">{value}</span>
                    </div>
                    <div className="rounded-full bg-surface-muted block-1.5">
                        <div className={cn("rounded-full bg-brand block-full", bar)} />
                    </div>
                </div>
            ))}
        </div>
    );
}
