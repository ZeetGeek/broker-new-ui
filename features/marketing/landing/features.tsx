import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { CallIcon, CheckCheck, MapPin, WhatsAppIcon } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";

import { SampleRange } from "./landing-currency";

/**
 * "What you get" — a bento of the broker's core tools. Each tile pairs one
 * plain sentence with a small, illustrative slice of the app (sample data).
 */

const CLIENTS = [
    {
        name: "Aisha Khan",
        need: "Buyer · 2-bed flat",
        stage: "New",
        dot: "bg-stage-1",
        pill: "bg-stage-1-soft",
    },
    {
        name: "Marco Silva",
        need: "Investor · Office space",
        stage: "Contacted",
        dot: "bg-stage-2",
        pill: "bg-stage-2-soft",
    },
    {
        name: "Priya Shah",
        need: "Buyer · 3-bed flat",
        stage: "Site visit",
        dot: "bg-stage-3",
        pill: "bg-stage-3-soft",
    },
    {
        name: "Sara Lopez",
        need: "Tenant · 1-bed flat",
        stage: "Contacted",
        dot: "bg-stage-2",
        pill: "bg-stage-2-soft",
    },
    {
        name: "Daniel Ross",
        need: "Tenant · Villa",
        stage: "Negotiation",
        dot: "bg-stage-4",
        pill: "bg-stage-4-soft",
    },
];

const VISITS = [
    { time: "09:00", client: "Sara Lopez", place: "1-bed flat, Old Town", done: true },
    { time: "10:30", client: "Priya Shah", place: "3-bed flat, Lakeside", done: true },
    { time: "12:00", client: "Daniel Ross", place: "Garden villa, Hillside", next: true },
    { time: "16:15", client: "Aisha Khan", place: "2-bed flat, Old Town" },
    { time: "17:30", client: "Marco Silva", place: "Office space, Riverside" },
];

const STAGES = [
    { label: "New", count: 8, bar: "bg-stage-1" },
    { label: "Contacted", count: 5, bar: "bg-stage-2" },
    { label: "Site visit", count: 3, bar: "bg-stage-3" },
    { label: "Negotiation", count: 2, bar: "bg-stage-4" },
];

export function LandingFeatures() {
    return (
        <section
            id="features"
            aria-labelledby="features-title"
            className="bg-canvas py-16 md:py-24"
        >
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <header className="mbe-10 grid items-end gap-4 md:mbe-12 lg:grid-cols-12 lg:gap-8">
                    <div className="flex flex-col gap-3 lg:col-span-7">
                        <p className="eyebrow">What you get</p>
                        <h2 id="features-title" className="display-3">
                            <span className="text-ink">Listings, clients and visits.</span>{" "}
                            <span className="text-brand">All in one place.</span>
                        </h2>
                    </div>
                    <p className="body-lg text-ink-muted lg:col-span-5">
                        No more searching WhatsApp chats, a diary and a spreadsheet for one number.
                        Every listing, client and visit is in one account on your phone.
                    </p>
                </header>

                <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-12">
                    <BentoCard
                        className="md:col-span-2 lg:col-span-6"
                        title="Property listings"
                        text="Photos, details and price in one record. Share it with a client in a tap."
                    >
                        <ListingPreview />
                    </BentoCard>

                    <BentoCard
                        className="lg:col-span-6"
                        title="Client records"
                        text="Buyers and tenants, each with a budget and what they are looking for."
                    >
                        <ClientsPreview />
                    </BentoCard>

                    <BentoCard
                        className="lg:col-span-6"
                        title="Site visits"
                        text="Your whole day in order, with the client and the place on every visit."
                    >
                        <VisitsPreview />
                    </BentoCard>

                    <BentoCard
                        tone="highlight"
                        className="lg:col-span-6"
                        title="Call or WhatsApp in one tap"
                        text="Reach a client or an owner straight from their record."
                    >
                        <ContactPreview />
                    </BentoCard>

                    <BentoCard
                        tone="dark"
                        className="md:col-span-2 lg:col-span-12"
                        title="Deal pipeline"
                        text="Follow each client from the first call to a closed deal. Nothing slips."
                    >
                        <PipelinePreview />
                    </BentoCard>
                </ul>
            </div>
        </section>
    );
}

/* ------------------------------------------------------------------ card */

const TONE = {
    light: {
        card: "border-border bg-surface text-ink",
        text: "text-ink-muted",
    },
    dark: {
        card: "border-canvas/10 bg-brand-gradient text-canvas",
        text: "text-canvas/75",
    },
    highlight: {
        card: "border-highlight bg-highlight text-highlight-ink",
        text: "text-highlight-ink/80",
    },
} as const;

function BentoCard({
    tone = "light",
    className,
    title,
    text,
    children,
}: {
    tone?: keyof typeof TONE;
    className?: string;
    title: string;
    text: string;
    children: ReactNode;
}) {
    const t = TONE[tone];
    return (
        <li
            className={cn(
                "group flex flex-col gap-6 overflow-hidden rounded-card border p-5 shadow-sm transition-[box-shadow,translate] duration-160 ease-out hover:-translate-y-0.5 hover:shadow-md md:p-6",
                t.card,
                className,
            )}
        >
            <div className="flex flex-col gap-3">
                <h3 className="h4">{title}</h3>
                <p className={cn("body max-inline-md", t.text)}>{text}</p>
            </div>
            <div aria-hidden="true" className="flex flex-1 flex-col justify-end">
                {children}
            </div>
        </li>
    );
}

/* -------------------------------------------------------------- previews */

function ListingPreview() {
    return (
        <div className="relative overflow-hidden rounded-inner min-block-72 lg:flex-1">
            <AppImage
                src="/properties/6.jpg"
                alt=""
                fill
                sizes="(min-width: 1024px) 720px, 100vw"
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-104"
            />
            <Badge color="emerald" blur className="absolute inset-s-4 inset-bs-4">
                Active
            </Badge>
            <Badge blur="dark" color="lime" className="absolute inset-e-4 inset-bs-4">
                Shared with 3 clients
            </Badge>
            <div className="absolute inset-x-4 inset-be-4 flex flex-col gap-3 rounded-inner bg-surface/95 p-4 shadow-lg backdrop-blur-sm sm:flex-row sm:items-end sm:justify-between sm:gap-4">
                <div className="flex flex-col gap-1 min-inline-0">
                    <span className="h6 text-ink">Farmhouse with a porch</span>
                    <span className="body-sm flex items-center gap-1 text-ink-subtle">
                        <MapPin className="shrink-0 block-3.5 inline-3.5" />
                        Hillside
                    </span>
                </div>
                <div className="flex shrink-0 gap-1.5">
                    <Badge color="stone">4 bed</Badge>
                    <Badge color="emerald">For sale</Badge>
                </div>
            </div>
        </div>
    );
}

function ClientsPreview() {
    return (
        <ul className="flex flex-col">
            {CLIENTS.map((client, index) => (
                <li
                    key={client.name}
                    className={cn(
                        "flex items-center gap-3 py-3",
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
                </li>
            ))}
        </ul>
    );
}

function VisitsPreview() {
    return (
        <ol className="relative flex flex-col gap-3 ps-5">
            <span className="absolute inset-y-2 inset-s-1.5 bg-border inline-px" />
            {VISITS.map((visit) => (
                <li key={visit.client} className="relative flex items-center gap-3">
                    <span
                        className={cn(
                            "absolute -inset-s-5 rounded-full ring-4 ring-surface block-3 inline-3",
                            visit.done
                                ? "bg-brand"
                                : visit.next
                                  ? "bg-highlight ring-brand/20"
                                  : "bg-border",
                        )}
                    />
                    <span className="body-sm tabular font-semibold text-ink inline-12">
                        {visit.time}
                    </span>
                    <span
                        className={cn(
                            "flex flex-1 flex-col rounded-inner px-3 py-2 min-inline-0",
                            visit.next ? "bg-brand-soft" : "bg-surface-muted",
                        )}
                    >
                        <span className="body-sm truncate font-semibold text-ink">
                            {visit.client}
                        </span>
                        <span className="body-xs truncate text-ink-subtle">{visit.place}</span>
                    </span>
                </li>
            ))}
        </ol>
    );
}

function PipelinePreview() {
    const total = STAGES.reduce((sum, stage) => sum + stage.count, 0);
    return (
        <div className="flex flex-col gap-4 rounded-inner border border-canvas/10 bg-brand-ink/40 p-4">
            <div className="flex items-baseline justify-between gap-4">
                <span className="body-sm text-canvas/70">Active deals</span>
                <span className="h5 tabular text-canvas">{total}</span>
            </div>
            <div className="flex gap-1 block-2.5">
                {STAGES.map((stage) => (
                    <span
                        key={stage.label}
                        className={cn("rounded-full", stage.bar)}
                        style={{ flexGrow: stage.count }}
                    />
                ))}
            </div>
            <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
                {STAGES.map((stage) => (
                    <li
                        key={stage.label}
                        className="body-sm flex items-center gap-2 text-canvas/80"
                    >
                        <span className={cn("shrink-0 rounded-full block-2 inline-2", stage.bar)} />
                        <span className="flex-1">{stage.label}</span>
                        <span className="tabular font-semibold text-canvas">{stage.count}</span>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function ContactPreview() {
    return (
        <div className="flex flex-col gap-3">
            <div
                className={`
                  rounded-be-sm flex flex-col gap-1 self-end rounded-2xl bg-surface/70 px-3.5
                  py-2.5 text-ink shadow-sm backdrop-blur-sm max-inline-xs
                `}
            >
                <span className="body-sm">
                    Hi Priya, the 3-bed in Lakeside is free to view on Saturday at 11. Shall I book
                    it?
                </span>
                <span className="body-xs flex items-center justify-end gap-1 text-ink-subtle">
                    10:42 <CheckCheck className="text-brand block-3.5 inline-3.5" />
                </span>
            </div>

            <div className="flex flex-col gap-4 rounded-inner bg-surface p-4 text-ink shadow-md">
                <div className="flex items-center gap-3">
                    <UserAvatar name="Priya Shah" size="md" framed={false} />
                    <span className="flex flex-1 flex-col min-inline-0">
                        <span className="body-sm truncate font-semibold">Priya Shah</span>
                        <span className="body-xs truncate text-ink-subtle">Buyer · 3-bed flat</span>
                    </span>
                    <Badge color="amber">Site visit</Badge>
                </div>
                <dl className="grid grid-cols-2 gap-3 rounded-inner bg-surface-muted p-3">
                    <div className="flex flex-col gap-0.5">
                        <dt className="body-xs text-ink-subtle">Budget</dt>
                        <dd className="body-sm font-semibold">
                            <SampleRange fromInr={12_000_000} toInr={15_000_000} />
                        </dd>
                    </div>
                    <div className="flex flex-col gap-0.5">
                        <dt className="body-xs text-ink-subtle">Areas</dt>
                        <dd className="body-sm truncate font-semibold">Lakeside, Old Town</dd>
                    </div>
                </dl>
                <div className="grid grid-cols-2 gap-2">
                    <span
                        className={cn(
                            buttonVariants({ size: "md", variant: "outline" }),
                            "font-semibold",
                        )}
                    >
                        <CallIcon /> Call
                    </span>
                    <span
                        className={cn(
                            buttonVariants({ size: "md", variant: "accent" }),
                            "font-semibold",
                        )}
                    >
                        <WhatsAppIcon /> WhatsApp
                    </span>
                </div>
            </div>
        </div>
    );
}
