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

import { APP_NAME } from "@/config";

import { InViewScene, type InViewSceneName } from "./scenes/in-view-scene";
import { ArtObject } from "./art-object";
import { type ArtSlot, LANDING_ART } from "./images";
import { RevealItem } from "./reveal";
import { SectionHeader } from "./section-header";

const ROWS: {
    art: ArtSlot;
    icon: AppIcon;
    /** Coded motion scene. Shown in place of the artwork slot when set. */
    scene?: InViewSceneName;
    label: string;
    title: string;
    body: string;
    points: string[];
}[] = [
    {
        art: LANDING_ART.dayListings,
        icon: Home,
        scene: "listings",
        label: "Listings",
        title: "Add a listing once. Share it anywhere.",
        body: "Photos, price and details stay together, linked to the owner. Send the link on WhatsApp or paste it into any message.",
        points: [
            "Add a listing quickly, or save a draft and finish it later",
            "Clients see the photos, details and asking price",
            "The exact address, the owner's lowest price and your commission stay hidden",
            "See which clients are interested in each listing",
        ],
    },
    {
        art: LANDING_ART.dayClients,
        icon: Users,
        scene: "clients",
        label: "Clients and owners",
        title: "Every client and owner on one card",
        body: "Areas, budget and contact details sit together, so you don't have to search old chats.",
        points: [
            "Call or open WhatsApp in one tap",
            "Keep each owner linked to their listing",
            "Mark an owner as an individual, a builder or a company",
        ],
    },
    {
        art: LANDING_ART.dayVisits,
        icon: CalendarClock,
        scene: "viewings",
        label: "Viewings",
        title: "Book a viewing without double-booking yourself",
        body: "Pick the property, the client and a time. The viewing goes straight into your day.",
        points: [
            "Choose only from times you are free",
            "Set 30, 45 or 60 minutes for each showing",
            "Get a reminder before you head out",
        ],
    },
    {
        art: LANDING_ART.dayDeals,
        icon: Handshake,
        scene: "deals",
        label: "Deals",
        title: "Know where every deal stands",
        body: "Each deal sits in one stage. Move it along as things progress.",
        points: [
            "See all your deals by stage",
            `Open ${APP_NAME} to today's viewings, overdue tasks and active deals`,
            "See the owner and the client together on every deal",
        ],
    },
    {
        art: LANDING_ART.dayTasks,
        icon: ListChecks,
        scene: "tasks",
        label: "Tasks",
        title: "Write a task the way you say it",
        body: "Type “Call Maria tomorrow at 5pm” and it lands on the right day and time.",
        points: [
            "See your follow-ups by day or by week",
            "Plan the whole week, one line at a time",
        ],
    },
    {
        art: LANDING_ART.dayEarnings,
        icon: Wallet,
        scene: "earnings",
        label: "Earnings",
        title: "See what you earn",
        body: `${APP_NAME} estimates your commission from the commission you set on each listing.`,
        points: [
            "What you have earned this period",
            "Your commission month by month",
            "The areas that bring in the most",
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
                    eyebrow="Features"
                    lead="From first listing"
                    accent="to closed deal"
                    align="center"
                />

                <ol className="mbs-12 flex flex-col gap-16 md:mbs-20 md:gap-28">
                    {ROWS.map((row, i) => (
                        <RevealItem
                            standalone
                            key={row.label}
                            className="grid items-center gap-8 md:grid-cols-2 md:gap-16"
                        >
                            {row.scene ? (
                                <InViewScene
                                    name={row.scene}
                                    className={cn(
                                        "aspect-4/5 sm:aspect-4/3 md:aspect-5/4",
                                        i % 2 === 1 && "md:order-2",
                                    )}
                                />
                            ) : (
                                <ArtObject
                                    art={row.art}
                                    icon={row.icon}
                                    sizes="(min-width: 768px) 560px, 90vw"
                                    className={cn(
                                        "aspect-video md:aspect-5/4",
                                        i % 2 === 1 && "md:order-2",
                                    )}
                                />
                            )}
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
