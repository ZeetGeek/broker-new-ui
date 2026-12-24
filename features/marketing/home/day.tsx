import { cn } from "@/lib/utils";

import {
    type AppIcon,
    CalendarClock,
    Check,
    Handshake,
    Home,
    ListChecks,
    Users,
    Wallet,
} from "@/components/shared/icons";

import { ArtObject } from "./art-object";
import { type ArtSlot, LANDING_ART } from "./images";
import { RevealItem } from "./reveal";
import { SectionHeader } from "./section-header";

const ROWS: {
    art: ArtSlot;
    icon: AppIcon;
    label: string;
    title: string;
    body: string;
    points: string[];
}[] = [
    {
        art: LANDING_ART.dayListings,
        icon: Home,
        label: "Listings",
        title: "Add a listing once. Share it anywhere.",
        body: "Photos, price and details stay together, with the owner linked to it.",
        points: [
            "Quick add, or save a draft and finish later",
            "Share on WhatsApp without the exact address",
            "See which clients are interested in each one",
        ],
    },
    {
        art: LANDING_ART.dayClients,
        icon: Users,
        label: "Clients and owners",
        title: "Every person on one card.",
        body: "Areas, budget and contact sit together, so you never search your chats again.",
        points: [
            "Call or WhatsApp in one tap",
            "Keep owners next to clients, linked to their listing",
            "Note if an owner is an individual, a builder or a company",
        ],
    },
    {
        art: LANDING_ART.dayVisits,
        icon: CalendarClock,
        label: "Site visits",
        title: "Book a site visit in seconds.",
        body: "Pick the property, the client and a time. The visit lands in your day.",
        points: [
            "Choose only from times you are free",
            "30, 45 or 60 minutes for each visit",
            "A reminder before you head out",
        ],
    },
    {
        art: LANDING_ART.dayDeals,
        icon: Handshake,
        label: "Deals",
        title: "Follow each deal to a close.",
        body: "Each client sits in one stage. Move the deal on as it moves.",
        points: [
            "See where every deal stands at a glance",
            "Today's visits, overdue tasks and active deals when you open the app",
            "Owner and client shown together on every deal",
        ],
    },
    {
        art: LANDING_ART.dayTasks,
        icon: ListChecks,
        label: "Tasks",
        title: "Plan your days.",
        body: "Follow-ups by day or by week. Nothing slips because you forgot.",
        points: [
            "Type a task the way you say it",
            "It lands on the right day and time",
            "Plan the whole week, one line at a time",
        ],
    },
    {
        art: LANDING_ART.dayEarnings,
        icon: Wallet,
        label: "Earnings",
        title: "See what you earn.",
        body: "Estimated commission from the commission set on each listing.",
        points: [
            "What you have earned this period",
            "Commission by month",
            "Which areas bring it in",
        ],
    },
];

/** "Your day, sorted" — the product in six rows. Replaces the old app-screenshot tour. */
export function LandingDay() {
    return (
        <section id="day" aria-labelledby="day-title" className="bg-surface py-14 md:py-32">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="day-title"
                    eyebrow="How it fits your day"
                    lead="From first listing."
                    accent="To closed deal."
                    align="center"
                />

                <ol className="mbs-12 flex flex-col gap-16 md:mbs-20 md:gap-28">
                    {ROWS.map((row, i) => (
                        <RevealItem
                            standalone
                            key={row.label}
                            className="grid items-center gap-8 md:grid-cols-2 md:gap-16"
                        >
                            <ArtObject
                                art={row.art}
                                icon={row.icon}
                                sizes="(min-width: 768px) 560px, 90vw"
                                className={cn(
                                    "aspect-video md:aspect-5/4",
                                    i % 2 === 1 && "md:order-2",
                                )}
                            />
                            <div className="flex flex-col gap-5">
                                <p className="eyebrow text-brand-text">
                                    {String(i + 1).padStart(2, "0")} · {row.label}
                                </p>
                                <h3 className="h1 text-ink">{row.title}</h3>
                                <p className="body-lg text-ink-muted">{row.body}</p>
                                <ul className="flex flex-col gap-3 border-bs border-border-warm pbs-5">
                                    {row.points.map((point) => (
                                        <li
                                            key={point}
                                            className="body flex items-start gap-3 text-ink"
                                        >
                                            <span
                                                aria-hidden="true"
                                                className="
                                                  mbs-0.5 grid shrink-0 place-items-center rounded-full
                                                  bg-highlight text-highlight-ink block-5 inline-5
                                                "
                                            >
                                                <Check
                                                    className="block-3.5 inline-3.5"
                                                    stroke={3}
                                                />
                                            </span>
                                            {point}
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        </RevealItem>
                    ))}
                </ol>
            </div>
        </section>
    );
}
