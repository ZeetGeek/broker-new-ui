import {
    type AppIcon,
    CalendarCheck,
    Check,
    Handshake,
    Images,
    ListChecks,
    Users,
    Wallet,
    WhatsAppIcon,
} from "@/components/shared/icons";

import { APP_NAME } from "@/config";

import { Pop, Reveal, RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

/**
 * Each row: where that part of the work lives today, and where it lives in the app.
 * Only shipped features. The wording stays different from the Features section's
 * problem lines, and what a shared listing hides is left to the Private sharing section.
 */
const ROWS: { topic: string; icon: AppIcon; before: string; after: string }[] = [
    {
        topic: "Clients",
        icon: Users,
        before: "Names and numbers are saved across chats and contacts",
        after: "One card per client, with areas, budget and phone together",
    },
    {
        topic: "Listings",
        icon: Images,
        before: "Property photos are spread across your gallery and old messages",
        after: "Photos, price and details saved once, shared as one link",
    },
    {
        topic: "Viewings",
        icon: CalendarCheck,
        before: "Visit times are kept in your head or a diary",
        after: "Viewings are booked only into times you are free",
    },
    {
        topic: "Deals",
        icon: Handshake,
        before: "You try to remember where each deal stands",
        after: "Every deal in a pipeline, stage by stage",
    },
    {
        topic: "Tasks",
        icon: ListChecks,
        before: "Follow-ups live on loose pages of a notebook",
        after: "Tasks and follow-ups in one list for the day",
    },
    {
        topic: "Earnings",
        icon: Wallet,
        before: "Commission is added up by hand at the end of the month",
        after: "Earnings by month and by area, worked out for you",
    },
];

/**
 * Before and after: running the work on WhatsApp and a notebook, then in the app.
 * One card per job: the topic, how it goes today, then the fix in a soft green panel.
 * Each card spans three shared grid rows, so the fixes line up across a row
 * however long the text above them runs.
 */
export function LandingCompare() {
    return (
        <section id="compare" aria-labelledby="compare-title" className="bg-surface py-14 md:py-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="compare-title"
                    eyebrow="Why switch"
                    align="center"
                    lead="WhatsApp and a notebook got you here."
                    accent={`${APP_NAME} keeps it all together.`}
                    lede="The same work you do today, without hunting through chats and pages."
                />

                <RevealList
                    as="ul"
                    className="mbs-10 grid gap-2 rounded-card bg-canvas p-2 sm:gap-3 sm:p-3 md:mbs-14 md:grid-cols-2 md:gap-5 md:p-5 lg:grid-cols-3"
                >
                    {ROWS.map(({ topic, icon: Icon, before, after }, i) => (
                        <RevealItem
                            key={topic}
                            className="
                              group row-span-3 grid grid-rows-subgrid gap-y-0 rounded-card border border-border-warm/60
                              bg-surface p-5 shadow-sm transition-[translate,box-shadow] duration-(--duration-fast)
                              ease-(--ease-smooth-out) hover:-translate-y-1
                              hover:shadow-lg motion-reduce:transition-none
                              sm:p-6 md:p-7
                            "
                        >
                            {/* Topic */}
                            <div className="flex flex-col gap-4">
                                <div className="flex items-start justify-between">
                                    <span
                                        aria-hidden="true"
                                        className="
                                          grid place-items-center rounded-inner border border-brand/10
                                          bg-linear-to-br from-brand-soft to-surface text-brand shadow-xs
                                          transition-[scale,rotate] duration-160 ease-out block-12 inline-12
                                          group-hover:scale-105 group-hover:-rotate-3
                                          motion-reduce:transition-none
                                        "
                                    >
                                        <Icon className="block-6 inline-6" stroke={1.75} />
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="eyebrow tabular text-ink-subtle"
                                    >
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <h3 className="h5 text-ink">{topic}</h3>
                            </div>

                            {/* Today */}
                            <p className="body pbs-2 pbe-6 text-pretty text-ink-muted">
                                <span className="sr-only">Today: </span>
                                {before}
                            </p>

                            {/* With the app: a soft green panel, so the fix is where the eye lands. */}
                            <div className="flex items-start gap-3 rounded-inner bg-brand-soft/60 p-3 sm:p-4">
                                <Pop className="mbs-0.5 grid shrink-0 place-items-center rounded-full bg-brand text-surface block-5 inline-5">
                                    <Check className="block-3 inline-3" stroke={3} />
                                </Pop>
                                <p className="body font-medium text-pretty text-ink">
                                    <span className="sr-only">With {APP_NAME}: </span>
                                    {after}
                                </p>
                            </div>
                        </RevealItem>
                    ))}
                </RevealList>

                {/* The switch is small: WhatsApp stays, the app opens it. */}
                <Reveal className="relative isolate mbs-3 flex flex-col overflow-clip rounded-card bg-brand text-canvas md:mbs-5">
                    {/* Photo slot. The image goes in here as `fill`, under the fade. */}
                    <div
                        aria-hidden="true"
                        className="relative -z-10 bg-canvas/10 block-32 md:absolute md:inset-y-0 md:inset-e-0 md:block-auto md:inline-1/2"
                    >
                        <span className="absolute inset-0 bg-linear-to-t from-brand to-transparent md:bg-linear-to-r md:via-brand/60" />
                    </div>

                    <div className="flex flex-col gap-4 p-6 md:flex-row md:items-center md:gap-6 md:p-10 md:max-inline-3/5">
                        <Pop className="grid shrink-0 place-items-center rounded-inner bg-surface text-whatsapp shadow-sm block-14 inline-14">
                            <WhatsAppIcon className="block-7 inline-7" />
                        </Pop>
                        <div className="flex flex-col gap-2">
                            <p className="h4 text-canvas">You keep WhatsApp.</p>
                            <p className="body text-pretty text-canvas/85">
                                {APP_NAME} opens the chat in one tap from any client card.
                            </p>
                        </div>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
