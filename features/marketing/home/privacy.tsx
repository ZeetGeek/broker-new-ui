import { Check, ShieldCheck, UserRoundX, UsersRound } from "@/components/shared/icons";

import { APP_NAME } from "@/config";
import { TRIAL_DAYS } from "@/config/pricing";

import { Pop, Reveal, RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";
import { SharedListingDemo } from "./shared-listing-demo";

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
 * is one sample listing with a switch between the client's view and yours.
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
                <SectionHeader
                    id="privacy-title"
                    eyebrow="What stays private"
                    lead="Share the listing."
                    accent="Keep the deal yours."
                    tone="dark"
                    align="center"
                    lede="When you send a listing, the client sees enough to want a viewing and nothing that lets them go around you."
                />

                {/* One sample listing, with a switch between the client's view and yours. */}
                <Reveal className="mbs-10 md:mbs-14">
                    <SharedListingDemo />
                </Reveal>

                {/* Dark glass cards, same as "How it starts": icon and number, title, one line,
                    then the promise in a tinted panel. Subgrid rows keep the panels level. */}
                <RevealList className="mbs-10 grid gap-3 md:mbs-14 md:gap-5 lg:grid-cols-3">
                    {PROMISES.map(({ icon: Icon, title, body, point }, i) => (
                        <RevealItem
                            key={title}
                            className="
                              group row-span-3 grid grid-rows-subgrid gap-y-0 rounded-card border border-canvas/10
                              bg-canvas/5 p-6 backdrop-blur-sm
                              transition-[translate,border-color,background-color] duration-160 ease-out
                              hover:-translate-y-1 hover:border-canvas/20 hover:bg-canvas/8
                              motion-reduce:transition-none md:p-8
                              md:max-lg:row-span-1 md:max-lg:grid-cols-2 md:max-lg:grid-rows-none md:max-lg:gap-x-8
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
                                        className="eyebrow tabular text-canvas/50 md:max-lg:hidden"
                                    >
                                        {String(i + 1).padStart(2, "0")}
                                    </span>
                                </div>
                                <h3 className="h4 text-canvas">{title}</h3>
                            </div>

                            <p className="body pbs-2 pbe-6 text-pretty text-canvas/70 md:max-lg:pbe-0">
                                {body}
                            </p>

                            {/* Tablets: the promise panel sits beside the title instead of under it. */}
                            <div className="flex items-start gap-3 rounded-inner border border-canvas/10 bg-canvas/10 p-3 sm:p-4 md:max-lg:col-start-2 md:max-lg:row-span-2 md:max-lg:row-start-1 md:max-lg:self-center">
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
