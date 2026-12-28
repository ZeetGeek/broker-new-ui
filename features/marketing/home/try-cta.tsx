import { cn } from "@/lib/utils";

import { ArrowRight, Check, UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { TRIAL_DAYS } from "@/config/pricing";

import { ActionLink } from "./action-link";
import { BROKER_SIGNUP_HREF } from "./links";
import { Pop, Reveal, RevealPart } from "./reveal";
import { SectionEyebrow } from "./section-eyebrow";

const FACTS = ["No card needed", `${TRIAL_DAYS} days free`];

/**
 * Nudge right after the three start steps. A dark green card: the ask on the left,
 * a full-height photo on the right that the green fades into.
 */
export function LandingTryCta() {
    return (
        <section aria-labelledby="try-title" className="bg-canvas pbe-14 md:pbe-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <Reveal
                    className="
                      relative isolate grid overflow-clip rounded-card bg-brand-deep text-canvas
                      md:grid-cols-2
                    "
                >
                    <Reveal
                        stagger="tight"
                        className="flex flex-col items-start gap-5 p-6 sm:p-10 md:gap-6 lg:p-16"
                    >
                        <RevealPart>
                            <SectionEyebrow tone="dark">Start small</SectionEyebrow>
                        </RevealPart>
                        <RevealPart as="h2" id="try-title" className="display-3 text-balance">
                            <span className="text-canvas">Try the free CRM</span>{" "}
                            <span className="text-highlight">with one listing.</span>
                        </RevealPart>
                        <RevealPart
                            as="p"
                            className="body-lg text-pretty text-canvas/80 max-inline-md"
                        >
                            Add one property, share it with a client and book the viewing. Bring the
                            rest over when you are ready.
                        </RevealPart>

                        <RevealPart className="flex flex-wrap items-center gap-3 pbs-1">
                            <ActionLink
                                href={BROKER_SIGNUP_HREF}
                                size="lg"
                                variant="highlight"
                                icon={<UserPlus aria-hidden="true" />}
                            >
                                Create free account
                            </ActionLink>
                            <a
                                href="#pricing"
                                className={cn(
                                    buttonVariants({ size: "lg", variant: "link" }),
                                    "group text-canvas",
                                )}
                            >
                                See pricing
                                <ArrowRight
                                    aria-hidden="true"
                                    data-icon="inline-end"
                                    className="transition-transform duration-160 ease-out group-hover:translate-x-0.5 motion-reduce:transition-none"
                                />
                            </a>
                        </RevealPart>

                        <RevealPart>
                            <ul className="flex flex-wrap gap-x-5 gap-y-2">
                                {FACTS.map((fact) => (
                                    <li
                                        key={fact}
                                        className="body-sm flex items-center gap-2 text-canvas/75"
                                    >
                                        <Pop className="grid place-items-center">
                                            <Check
                                                className="text-highlight block-4 inline-4"
                                                stroke={3}
                                            />
                                        </Pop>
                                        {fact}
                                    </li>
                                ))}
                            </ul>
                        </RevealPart>
                    </Reveal>

                    {/* Photo slot on the right, empty for now. The card's green fades over it from the text side.
                        Hidden on phones while empty; remove `max-md:hidden` once a photo is added. */}
                    <div
                        aria-hidden="true"
                        className="
                          relative -z-10 aspect-4/3 max-md:hidden md:absolute md:inset-y-0 md:inset-e-0 md:aspect-auto
                          md:inline-3/5
                        "
                    >
                        <span
                            className="
                              absolute inset-x-0 inset-bs-0 bg-linear-to-b from-brand-deep to-transparent block-1/2
                              md:inset-y-0 md:inset-s-0 md:bg-linear-to-r md:from-brand-deep md:from-0%
                              md:via-brand-deep/60 md:via-35% md:to-transparent md:to-75% md:block-full
                            "
                        />
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
