import {
    Check,
    Eye,
    LockKeyhole,
    ShieldCheck,
    UserRoundX,
    UsersRound,
} from "@/components/shared/icons";

import { APP_NAME } from "@/config";
import { TRIAL_DAYS } from "@/config/pricing";

import { Draw, Pop, Reveal, RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

/** What a shared listing shows. Mirrors the FAQ answer. */
const SHOWN = ["Photos", "Property details", "Asking price"];

/** What a shared listing never shows, and why that matters to the broker. */
const HIDDEN = [
    { label: "Exact address", why: "To visit, they come back to you" },
    { label: "Owner's lowest price", why: "Your room to negotiate stays yours" },
    { label: "Your commission", why: "What you earn is for your eyes only" },
];

/** Promises about the account itself. Only facts the product already enforces. */
const PROMISES = [
    {
        icon: UserRoundX,
        title: "Clients need no account",
        body: "They open your link and look.",
        point: "No sign-up, no app, no password to forget",
    },
    {
        icon: UsersRound,
        title: "Your contacts are only yours",
        body: "Clients and owners are records you keep for yourself.",
        point: `Each ${APP_NAME} account is one person's workspace`,
    },
    {
        icon: ShieldCheck,
        title: "Your data stays after the free days",
        body: `After ${TRIAL_DAYS} days nothing is deleted.`,
        point: "You can still open everything you saved, and subscribing lets you keep adding",
    },
];

/**
 * What a shared listing hides, and what happens to your data. The centrepiece
 * is one card split in two: what the client sees, and what stays with you
 * (drawn as redacted bars).
 */
export function LandingPrivacy() {
    return (
        <section
            id="privacy"
            aria-labelledby="privacy-title"
            className="relative isolate overflow-clip bg-brand-ink py-14 text-canvas md:py-24"
        >
            {/* Faint glows, the same depth as the other dark bands. */}
            <span
                aria-hidden="true"
                className="absolute -inset-s-32 -inset-bs-32 -z-10 rounded-full bg-brand/30 blur-3xl block-96 inline-96"
            />
            <span
                aria-hidden="true"
                className="absolute -inset-e-24 -inset-be-24 -z-10 rounded-full bg-highlight/10 blur-3xl block-96 inline-96"
            />

            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <div className="grid items-center gap-10 md:grid-cols-12 md:gap-12">
                    <SectionHeader
                        id="privacy-title"
                        eyebrow="What stays private"
                        lead="Share the listing."
                        accent="Keep the deal yours."
                        tone="dark"
                        lede="When you send a listing, the client sees enough to want a viewing and nothing that lets them go around you."
                        className="md:col-span-5"
                    />

                    {/* One shared listing, split: seen by the client, kept by you. */}
                    <Reveal className="md:col-span-7">
                        <div className="overflow-clip rounded-card border border-canvas/10 bg-canvas text-ink shadow-xl">
                            <div className="flex items-center justify-between gap-3 border-be border-border-warm px-5 py-3 md:px-6">
                                <p className="body-sm font-semibold text-ink">A shared listing</p>
                                <p className="body-xs rounded-full bg-brand-soft px-2.5 py-1 font-medium text-brand-text">
                                    Opened from your link
                                </p>
                            </div>

                            <div className="grid sm:grid-cols-2">
                                <div className="flex flex-col gap-4 p-5 md:p-6">
                                    <p className="eyebrow flex items-center gap-2 text-brand-text">
                                        <Eye aria-hidden="true" className="block-4 inline-4" />
                                        Your client sees
                                    </p>
                                    <RevealList tight className="flex flex-col gap-3">
                                        {SHOWN.map((label) => (
                                            <RevealItem
                                                key={label}
                                                className="body flex items-center gap-3 font-medium text-ink"
                                            >
                                                <Pop className="grid shrink-0 place-items-center rounded-full bg-highlight text-highlight-ink block-5 inline-5">
                                                    <Check
                                                        className="block-3 inline-3"
                                                        stroke={3}
                                                    />
                                                </Pop>
                                                {label}
                                            </RevealItem>
                                        ))}
                                    </RevealList>
                                </div>

                                <div className="flex flex-col gap-4 bg-brand-deep p-5 text-canvas md:p-6">
                                    <p className="eyebrow flex items-center gap-2 text-highlight">
                                        <LockKeyhole
                                            aria-hidden="true"
                                            className="block-4 inline-4"
                                        />
                                        Stays with you
                                    </p>
                                    <RevealList tight className="flex flex-col gap-4">
                                        {HIDDEN.map(({ label, why }) => (
                                            <RevealItem
                                                key={label}
                                                className="flex flex-col gap-1.5"
                                            >
                                                <div className="flex items-center justify-between gap-3">
                                                    <span className="body font-medium text-canvas">
                                                        {label}
                                                    </span>
                                                    {/* Redacted bar: the value is there, the client cannot read it.
                                                        It draws across as the row arrives, like a marker stroke. */}
                                                    <Draw className="shrink-0 rounded-full bg-canvas/25 block-2.5 inline-16" />
                                                    <span className="sr-only">is hidden</span>
                                                </div>
                                                <span className="body-xs text-canvas/65">
                                                    {why}
                                                </span>
                                            </RevealItem>
                                        ))}
                                    </RevealList>
                                </div>
                            </div>
                        </div>
                    </Reveal>
                </div>

                {/* Dark glass cards, same as "How it starts": icon and number, title, one line,
                    then the promise in a tinted panel. Subgrid rows keep the panels level. */}
                <RevealList className="mbs-10 grid gap-3 md:mbs-14 md:grid-cols-3 md:gap-5">
                    {PROMISES.map(({ icon: Icon, title, body, point }, i) => (
                        <RevealItem
                            key={title}
                            className="
                              group row-span-3 grid grid-rows-subgrid gap-y-0 rounded-card border border-canvas/10
                              bg-canvas/5 p-6 backdrop-blur-sm
                              transition-[translate,border-color,background-color] duration-160 ease-out
                              hover:-translate-y-1 hover:border-canvas/20 hover:bg-canvas/8
                              motion-reduce:transition-none md:p-8
                            "
                        >
                            <div className="flex flex-col gap-4">
                                <div className="flex items-start justify-between">
                                    <span
                                        aria-hidden="true"
                                        className="
                                          grid place-items-center rounded-inner border border-canvas/10
                                          bg-highlight/15 text-highlight
                                          transition-[scale,rotate,background-color] duration-160 ease-out block-12 inline-12
                                          group-hover:scale-105 group-hover:-rotate-3 group-hover:bg-highlight/25
                                          motion-reduce:transition-none
                                        "
                                    >
                                        <Icon className="block-6 inline-6" stroke={1.75} />
                                    </span>
                                    <span
                                        aria-hidden="true"
                                        className="eyebrow tabular text-canvas/50"
                                    >
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <h3 className="h4 text-canvas">{title}</h3>
                            </div>

                            <p className="body pbs-2 pbe-6 text-pretty text-canvas/70">{body}</p>

                            <div className="flex items-start gap-3 rounded-inner border border-canvas/10 bg-canvas/10 p-3 sm:p-4">
                                <Pop className="mbs-0.5 grid shrink-0 place-items-center rounded-full bg-highlight/20 text-highlight block-5 inline-5">
                                    <Check className="block-3 inline-3" stroke={3} />
                                </Pop>
                                <p className="body font-medium text-pretty text-canvas">{point}</p>
                            </div>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
