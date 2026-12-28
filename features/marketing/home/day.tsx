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
import { Pop, Reveal, RevealItem, RevealList, RevealPart } from "./reveal";
import { SectionHeader } from "./section-header";

const ROWS: {
    art: ArtSlot;
    icon: AppIcon;
    /** Coded motion scene. Shown in place of the artwork slot when set. */
    scene?: InViewSceneName;
    label: string;
    /** The everyday problem this feature fixes. Shown above the title. */
    slip: string;
    title: string;
    body: string;
    points: string[];
}[] = [
    {
        art: LANDING_ART.dayListings,
        icon: Home,
        scene: "listings",
        label: "Listings",
        slip: "You share a listing and the client goes straight to the owner.",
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
        slip: "A client's number is buried somewhere in your chats.",
        title: "Every client and owner on one card",
        body: "Each lead becomes a client card. Areas, budget and contact details sit together, so you don't have to search old chats.",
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
        slip: "Two site visits end up booked for the same time.",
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
        slip: "The owner calls again to ask if there is any news.",
        title: "Know where every deal stands",
        body: "Your sales pipeline at a glance. Each deal sits in one stage, and you move it along as things progress.",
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
        slip: "You promise to call back, then the day gets away from you.",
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
        slip: "The month ends and you are not sure what you earned.",
        title: "See what you earn",
        body: `${APP_NAME} estimates your commission from the commission you set on each listing.`,
        points: [
            "What you have earned this period",
            "Your commission month by month",
            "The areas that bring in the most",
        ],
    },
];

/** Six everyday slips and the feature that fixes each one. One row per feature. */
export function LandingDay() {
    return (
        <section id="day" aria-labelledby="day-title" className="bg-canvas py-14 md:py-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="day-title"
                    eyebrow="Features"
                    lead="Small slips cost deals."
                    accent="One real estate CRM fixes each one."
                    lede={`Six everyday gaps that cost agents and brokers their clients, and how ${APP_NAME} closes each one.`}
                    align="center"
                />

                <ol className="mbs-10 flex flex-col gap-14 md:mbs-16 md:gap-24">
                    {ROWS.map((row, i) => (
                        // The picture, the copy and the points each reveal when they
                        // reach the screen: on a phone they are stacked and arrive in turn.
                        <li
                            key={row.label}
                            className="grid items-center gap-8 md:grid-cols-2 md:gap-16"
                        >
                            <Reveal effect="settle" className={cn(i % 2 === 1 && "md:order-2")}>
                                {row.scene ? (
                                    <InViewScene
                                        name={row.scene}
                                        className="aspect-4/5 sm:aspect-4/3 md:aspect-5/4"
                                    />
                                ) : (
                                    <ArtObject
                                        art={row.art}
                                        icon={row.icon}
                                        sizes="(min-width: 768px) 560px, 90vw"
                                        className="aspect-video md:aspect-5/4"
                                    />
                                )}
                            </Reveal>
                            <div className="flex flex-col gap-5">
                                <Reveal stagger="tight" className="flex flex-col gap-5">
                                    <RevealPart as="p" className="eyebrow text-brand-text">
                                        {String(i + 1).padStart(2, "0")} · {row.label}
                                    </RevealPart>
                                    <RevealPart
                                        as="p"
                                        className="body border-s-2 border-border-warm ps-3 text-pretty text-ink-muted"
                                    >
                                        “{row.slip}”
                                    </RevealPart>
                                    <RevealPart as="h3" className="h2 text-ink">
                                        {row.title}
                                    </RevealPart>
                                    <RevealPart as="p" className="body-lg text-ink-muted">
                                        {row.body}
                                    </RevealPart>
                                </Reveal>
                                <RevealList
                                    tight
                                    className="flex flex-col gap-3 border-bs border-border-warm pbs-5"
                                >
                                    {row.points.map((point) => (
                                        <RevealItem
                                            key={point}
                                            className="body flex items-start gap-3 text-ink"
                                        >
                                            <Pop
                                                className="
                                                  mbs-0.5 grid shrink-0 place-items-center rounded-full
                                                  bg-highlight text-highlight-ink block-5 inline-5
                                                "
                                            >
                                                <Check
                                                    className="block-3.5 inline-3.5"
                                                    stroke={3}
                                                />
                                            </Pop>
                                            {point}
                                        </RevealItem>
                                    ))}
                                </RevealList>
                            </div>
                        </li>
                    ))}
                </ol>
            </div>
        </section>
    );
}
