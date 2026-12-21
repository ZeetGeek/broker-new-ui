"use client";

import { type ReactNode, useEffect, useState } from "react";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";

import { duration, ease, spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import {
    Building2,
    Calendar,
    CallIcon,
    CheckCircle2,
    Contact,
    MapPin,
    TrendingUp,
    UserPlus,
    WhatsAppIcon,
} from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";

/**
 * Home hero showcase: an app window that cycles through Listings, Clients,
 * Visits and Pipeline. Sample data only; the tabs are real buttons so a
 * visitor can jump to any feature.
 */

const SCENE_MS = 5000;

type SceneId = "listings" | "clients" | "visits" | "pipeline";

const SCENES: {
    id: SceneId;
    label: string;
    icon: typeof Building2;
    toast: { icon: ReactNode; title: string; text: string };
    stat: { icon: typeof Building2; period: string; value: string };
}[] = [
    {
        id: "listings",
        stat: { icon: Building2, period: "This week", value: "9 listings shared" },
        label: "Listings",
        icon: Building2,
        toast: {
            icon: <ToastIcon tone="brand" icon={<Building2 className="block-4 inline-4" />} />,
            title: "Listing added",
            text: "3-bed flat, Lakeside",
        },
    },
    {
        id: "clients",
        stat: { icon: UserPlus, period: "This week", value: "6 new clients" },
        label: "Clients",
        icon: Contact,
        toast: {
            icon: <ToastIcon tone="brand" icon={<UserPlus className="block-4 inline-4" />} />,
            title: "New client",
            text: "Aisha Khan · Buyer",
        },
    },
    {
        id: "visits",
        stat: { icon: Calendar, period: "This week", value: "14 site visits" },
        label: "Visits",
        icon: Calendar,
        toast: {
            icon: <ToastIcon tone="brand" icon={<CheckCircle2 className="block-4 inline-4" />} />,
            title: "Visit confirmed",
            text: "Priya Shah · 10:30",
        },
    },
    {
        id: "pipeline",
        stat: { icon: TrendingUp, period: "This month", value: "4 deals closed" },
        label: "Pipeline",
        icon: TrendingUp,
        toast: {
            icon: (
                <span className="flex items-center justify-center rounded-full bg-stage-4-soft block-8 inline-8">
                    <span className="rounded-full bg-stage-4 block-2.5 inline-2.5" />
                </span>
            ),
            title: "Moved to Negotiation",
            text: "Daniel Ross",
        },
    },
];

const sceneMotion = {
    initial: { opacity: 0, y: 12 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -8 },
    transition: { duration: duration.slow, ease: ease.out },
};

export function HeroShowcase({ className }: { className?: string }) {
    const reduceMotion = useReducedMotion();
    const [active, setActive] = useState(0);
    const [paused, setPaused] = useState(false);
    const autoplay = !reduceMotion && !paused;

    useEffect(() => {
        if (!autoplay) return;
        const timer = setTimeout(() => setActive((i) => (i + 1) % SCENES.length), SCENE_MS);
        return () => clearTimeout(timer);
    }, [active, autoplay]);

    const scene = SCENES[active];

    return (
        <div
            className={cn("relative", className)}
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
        >
            <div className="relative overflow-hidden rounded-card border border-surface/60 bg-canvas text-ink shadow-float">
                <div className="flex items-center gap-3 border-be border-border bg-surface px-4 py-3">
                    <span aria-hidden="true" className="hidden gap-1.5 xl:flex">
                        <span className="rounded-full bg-red-500 ring-1 ring-red-600/40 block-3 inline-3" />
                        <span className="rounded-full bg-amber-400 ring-1 ring-amber-500/50 block-3 inline-3" />
                        <span className="rounded-full bg-green-500 ring-1 ring-green-600/40 block-3 inline-3" />
                    </span>

                    <div
                        role="tablist"
                        aria-label="Product preview"
                        className="flex flex-1 justify-end gap-1"
                    >
                        {SCENES.map((item, index) => {
                            const selected = index === active;
                            const Icon = item.icon;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={selected}
                                    onClick={() => setActive(index)}
                                    className={cn(
                                        "body-xs relative flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold transition-colors duration-150",
                                        "focus-visible:outline-2 focus-visible:outline-brand",
                                        selected
                                            ? "text-brand-text"
                                            : "text-ink-muted hover:text-ink",
                                    )}
                                >
                                    {selected ? (
                                        <motion.span
                                            layoutId="hero-showcase-tab"
                                            transition={spring.snappy}
                                            className="absolute inset-0 rounded-full bg-brand-soft ring-1 ring-brand/20"
                                        />
                                    ) : null}
                                    <Icon
                                        aria-hidden="true"
                                        className="relative hidden block-3.5 inline-3.5 xl:block"
                                    />
                                    <span className="relative">{item.label}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div aria-hidden="true" className="relative bg-border block-0.5">
                    {autoplay ? (
                        <motion.span
                            key={active}
                            initial={{ scaleX: 0 }}
                            animate={{ scaleX: 1 }}
                            transition={{ duration: SCENE_MS / 1000, ease: "linear" }}
                            className="absolute inset-0 origin-left bg-brand"
                        />
                    ) : null}
                </div>

                <div role="tabpanel" aria-label={scene.label} className="relative p-5 block-84">
                    <AnimatePresence mode="wait" initial={false}>
                        <motion.div key={scene.id} {...sceneMotion} className="block-full">
                            {scene.id === "listings" ? <ListingsScene /> : null}
                            {scene.id === "clients" ? <ClientsScene /> : null}
                            {scene.id === "visits" ? <VisitsScene /> : null}
                            {scene.id === "pipeline" ? (
                                <PipelineScene animate={!reduceMotion} />
                            ) : null}
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>

            <div
                aria-hidden="true"
                className="absolute -inset-s-10 -inset-bs-20 z-10 xl:-inset-s-16"
            >
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={scene.id}
                        initial={{ opacity: 0, x: -16, scale: 0.96 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: -8, scale: 0.98 }}
                        transition={{ ...spring.gentle, delay: 0.35 }}
                    >
                        <Toast {...scene.toast} />
                    </motion.div>
                </AnimatePresence>
            </div>

            <div
                aria-hidden="true"
                className="absolute -inset-e-6 -inset-be-20 z-10 xl:-inset-e-10 xl:-inset-be-22"
            >
                <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                        key={scene.id}
                        initial={{ opacity: 0, x: 16, scale: 0.96 }}
                        animate={{ opacity: 1, x: 0, scale: 1 }}
                        exit={{ opacity: 0, x: 8, scale: 0.98 }}
                        transition={{ ...spring.gentle, delay: 0.5 }}
                    >
                        <StatCard {...scene.stat} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}

/* ---------------------------------------------------------------- scenes */

function SceneHeading({
    eyebrow,
    fact,
    meaning,
}: {
    eyebrow: string;
    fact: string;
    meaning: string;
}) {
    return (
        <div className="flex flex-col gap-1">
            <p className="eyebrow">{eyebrow}</p>
            <p className="h6">
                <span className="text-ink">{fact}</span>{" "}
                <span className="text-ink-muted">{meaning}</span>
            </p>
        </div>
    );
}

const itemMotion = (index: number) => ({
    initial: { opacity: 0, y: 8 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: duration.slow, ease: ease.out, delay: 0.08 + index * 0.06 },
});

const LISTINGS = [
    { image: "/properties/1.jpg", title: "3-bed flat", place: "Lakeside", status: "3 interested" },
    { image: "/properties/4.jpg", title: "Garden villa", place: "Hillside", status: "Visit today" },
];

function ListingsScene() {
    return (
        <div className="flex flex-col gap-4">
            <SceneHeading
                eyebrow="My listings"
                fact="12 listings."
                meaning="3 with new interest."
            />
            <div className="grid grid-cols-2 gap-3">
                {LISTINGS.map((listing, index) => (
                    <motion.div
                        key={listing.title}
                        {...itemMotion(index)}
                        className="overflow-hidden rounded-inner border border-border bg-surface shadow-md"
                    >
                        <div className="relative block-32">
                            <AppImage
                                src={listing.image}
                                alt=""
                                fill
                                sizes="240px"
                                className="object-cover"
                            />
                            <Badge color="emerald" blur className="absolute inset-s-2 inset-bs-2">
                                Active
                            </Badge>
                        </div>
                        <div className="flex flex-col gap-1 p-3">
                            <span className="body-sm font-semibold text-ink">{listing.title}</span>
                            <span className="body-xs flex items-center gap-1 text-ink-subtle">
                                <MapPin aria-hidden="true" className="block-3 inline-3" />
                                {listing.place}
                            </span>
                            <span className="body-xs mbs-1 font-semibold text-brand">
                                {listing.status}
                            </span>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
}

const CLIENTS = [
    {
        name: "Aisha Khan",
        need: "Buyer · 2-bed flat",
        stage: "New",
        dot: "bg-stage-1",
        pill: "bg-stage-1-soft",
    },
    {
        name: "Priya Shah",
        need: "Buyer · 3-bed flat",
        stage: "Site visit",
        dot: "bg-stage-3",
        pill: "bg-stage-3-soft",
    },
    {
        name: "Daniel Ross",
        need: "Tenant · Villa",
        stage: "Negotiation",
        dot: "bg-stage-4",
        pill: "bg-stage-4-soft",
    },
    {
        name: "Marco Oliveira",
        need: "Investor · Office",
        stage: "Contacted",
        dot: "bg-stage-2",
        pill: "bg-stage-2-soft",
    },
];

function ClientsScene() {
    return (
        <div className="flex flex-col gap-4">
            <SceneHeading eyebrow="Clients" fact="28 clients." meaning="6 looking this week." />
            <ul className="flex flex-col overflow-hidden rounded-inner border border-border bg-surface shadow-md">
                {CLIENTS.map((client, index) => (
                    <motion.li
                        key={client.name}
                        {...itemMotion(index)}
                        className={cn(
                            "flex items-center gap-3 px-3 py-2.5",
                            index > 0 && "border-bs border-border",
                        )}
                    >
                        <UserAvatar name={client.name} size="xs" framed={false} />
                        <span className="flex flex-1 flex-col min-inline-0">
                            <span className="body-sm truncate font-semibold text-ink">
                                {client.name}
                            </span>
                            <span className="body-xs truncate text-ink-subtle">{client.need}</span>
                        </span>
                        <span
                            className={cn(
                                "body-xs flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 font-semibold text-ink",
                                client.pill,
                            )}
                        >
                            <span className={cn("rounded-full block-1.5 inline-1.5", client.dot)} />
                            {client.stage}
                        </span>
                    </motion.li>
                ))}
            </ul>
        </div>
    );
}

const DAYS = [
    { day: "Mon", date: 20 },
    { day: "Tue", date: 21, active: true },
    { day: "Wed", date: 22 },
    { day: "Thu", date: 23 },
    { day: "Fri", date: 24 },
];

const VISITS = [
    {
        time: "10:30",
        client: "Priya Shah",
        place: "3-bed flat, Lakeside",
        status: "Confirmed",
        color: "emerald" as const,
        next: true,
    },
    {
        time: "12:00",
        client: "Daniel Ross",
        place: "Garden villa, Hillside",
        status: "Booked",
        color: "stone" as const,
    },
    {
        time: "16:15",
        client: "Aisha Khan",
        place: "2-bed flat, Old Town",
        status: "Booked",
        color: "stone" as const,
    },
];

function VisitsScene() {
    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-end justify-between gap-4">
                <SceneHeading eyebrow="Tuesday" fact="3 visits." meaning="First at 10:30." />
                <ul aria-hidden="true" className="flex gap-1">
                    {DAYS.map((d) => (
                        <li
                            key={d.day}
                            className={cn(
                                "flex flex-col items-center rounded-inner px-2 py-1",
                                d.active ? "bg-brand-ink text-canvas shadow-md" : "text-ink-muted",
                            )}
                        >
                            <span className="body-xs">{d.day}</span>
                            <span
                                className={cn(
                                    "body-xs tabular font-semibold",
                                    d.active ? "text-highlight" : "text-ink",
                                )}
                            >
                                {d.date}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
            <ol className="flex flex-col gap-2">
                {VISITS.map((visit, index) => (
                    <motion.li
                        key={visit.client}
                        {...itemMotion(index)}
                        className={cn(
                            "flex items-center gap-3 rounded-inner border bg-surface px-3 py-2.5 shadow-sm",
                            visit.next ? "border-brand/40" : "border-border",
                        )}
                    >
                        <span className="body-sm tabular font-semibold text-ink inline-12">
                            {visit.time}
                        </span>
                        <span className="flex flex-1 flex-col min-inline-0">
                            <span className="body-sm truncate font-semibold text-ink">
                                {visit.client}
                            </span>
                            <span className="body-xs flex items-center gap-1 truncate text-ink-subtle">
                                <MapPin aria-hidden="true" className="shrink-0 block-3 inline-3" />
                                {visit.place}
                            </span>
                        </span>
                        {visit.next ? (
                            <span aria-hidden="true" className="flex gap-1.5">
                                <span className="flex items-center justify-center rounded-full bg-brand-soft text-brand-text block-7 inline-7">
                                    <CallIcon className="block-3.5 inline-3.5" />
                                </span>
                                <span className="flex items-center justify-center rounded-full bg-brand-soft text-brand-text block-7 inline-7">
                                    <WhatsAppIcon className="block-3.5 inline-3.5" />
                                </span>
                            </span>
                        ) : (
                            <Badge color={visit.color}>{visit.status}</Badge>
                        )}
                    </motion.li>
                ))}
            </ol>
        </div>
    );
}

const STAGES = [
    { id: "new", label: "New", dot: "bg-stage-1", fill: "bg-stage-1-soft/40" },
    { id: "contacted", label: "Contacted", dot: "bg-stage-2", fill: "bg-stage-2-soft/40" },
    { id: "visit", label: "Site visit", dot: "bg-stage-3", fill: "bg-stage-3-soft/40" },
    { id: "negotiation", label: "Negotiation", dot: "bg-stage-4", fill: "bg-stage-4-soft/40" },
] as const;

type StageId = (typeof STAGES)[number]["id"];

const DEALS: { name: string; stage: StageId }[] = [
    { name: "Aisha K.", stage: "new" },
    { name: "Liam P.", stage: "new" },
    { name: "Marco O.", stage: "contacted" },
    { name: "Sara M.", stage: "contacted" },
    { name: "Priya S.", stage: "visit" },
    { name: "Noah B.", stage: "negotiation" },
];

const MOVING_DEAL = "Daniel R.";

function PipelineScene({ animate }: { animate: boolean }) {
    const [moved, setMoved] = useState(!animate);

    useEffect(() => {
        if (!animate) return;
        const timer = setTimeout(() => setMoved(true), 1400);
        return () => clearTimeout(timer);
    }, [animate]);

    const deals = [
        ...DEALS,
        { name: MOVING_DEAL, stage: (moved ? "negotiation" : "visit") as StageId },
    ];

    return (
        <div className="flex flex-col gap-4 block-full">
            <SceneHeading eyebrow="Pipeline" fact="18 deals." meaning="2 close to signing." />
            <div className="grid flex-1 grid-cols-4 gap-2">
                {STAGES.map((stage) => {
                    const items = deals.filter((deal) => deal.stage === stage.id);
                    return (
                        <div
                            key={stage.id}
                            className={cn("flex flex-col gap-2 rounded-inner p-2", stage.fill)}
                        >
                            <span className="body-xs flex items-center gap-1.5 font-semibold text-ink">
                                <span
                                    className={cn(
                                        "shrink-0 rounded-full block-2 inline-2",
                                        stage.dot,
                                    )}
                                />
                                <span className="truncate">{stage.label}</span>
                            </span>
                            {items.map((deal) => {
                                const isMoving = deal.name === MOVING_DEAL;
                                return (
                                    <motion.span
                                        key={deal.name}
                                        layout
                                        layoutId={`hero-deal-${deal.name}`}
                                        transition={spring.gentle}
                                        className={cn(
                                            "body-xs truncate rounded-lg bg-surface px-2 py-1.5 font-semibold text-ink shadow-sm",
                                            isMoving && moved && "shadow-lg ring-2 ring-stage-4/40",
                                        )}
                                    >
                                        {deal.name}
                                    </motion.span>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/* ---------------------------------------------------------------- chips */

function ToastIcon({ icon, tone }: { icon: ReactNode; tone: "brand" }) {
    return (
        <span
            className={cn(
                "flex items-center justify-center rounded-full block-8 inline-8",
                tone === "brand" && "bg-brand-soft text-brand",
            )}
        >
            {icon}
        </span>
    );
}

function Toast({ icon, title, text }: { icon: ReactNode; title: string; text: string }) {
    return (
        <div className="flex items-center gap-3 rounded-card border border-border bg-surface py-2.5 ps-2.5 pe-4 text-ink shadow-float">
            {icon}
            <span className="flex flex-col">
                <span className="body-sm font-semibold whitespace-nowrap">{title}</span>
                <span className="body-xs whitespace-nowrap text-ink-subtle">{text}</span>
            </span>
        </div>
    );
}

function StatCard({
    icon: Icon,
    period,
    value,
}: {
    icon: typeof Building2;
    period: string;
    value: string;
}) {
    return (
        <div className="flex items-center gap-3 rounded-card border border-border bg-surface py-2.5 ps-2.5 pe-4 text-ink shadow-float">
            <span className="flex items-center justify-center rounded-full bg-highlight text-highlight-ink block-9 inline-9">
                <Icon className="block-4 inline-4" />
            </span>
            <span className="flex flex-col">
                <span className="body-xs text-ink-subtle">{period}</span>
                <span className="body-sm font-semibold whitespace-nowrap">{value}</span>
            </span>
        </div>
    );
}
