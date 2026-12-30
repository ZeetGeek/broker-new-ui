import { cn } from "@/lib/utils";

import { ArrowRight, Check, UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { TRIAL_DAYS } from "@/config/pricing";

import { ActionLink } from "./action-link";
import { BannerPhoto } from "./art-object";
import { LANDING_ART } from "./images";
import { BROKER_SIGNUP_HREF } from "./links";
import { Pop, Reveal, RevealPart } from "./reveal";
import { SectionEyebrow } from "./section-eyebrow";

const FACTS = ["No card needed", `${TRIAL_DAYS} days free`];

/**
 * The last signup prompt before the footer.
 */
export function LandingTryCta() {
    return (
        <section aria-labelledby="try-title" className="bg-canvas pbe-14 md:pbe-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <Reveal
                    className="
                      relative isolate grid overflow-clip rounded-card bg-brand-deep text-canvas
                      lg:grid-cols-2
                    "
                >
                    <Reveal
                        stagger="tight"
                        className="flex flex-col items-start gap-5 p-6 sm:p-8 max-lg:items-center md:max-lg:py-14 max-lg:text-center lg:gap-6 lg:p-16"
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

                        <RevealPart className="flex flex-wrap items-center gap-3 pbs-1 max-lg:justify-center">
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
                            <ul className="flex flex-wrap gap-x-5 gap-y-2 max-lg:justify-center">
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

                    {/* Phones and tablets get the copy alone: below `lg` the photo crowds or covers the text. */}
                    <div className="max-lg:hidden lg:contents">
                        <BannerPhoto
                            src={LANDING_ART.tryCta.src}
                            videoSrc="/video/key-handoff.mp4"
                            belowCopy
                        />
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
