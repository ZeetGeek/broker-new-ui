import { cn } from "@/lib/utils";

import { Check, MailIcon, UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { SUPPORT_EMAIL } from "@/config/constants";
import { TRIAL_DAYS } from "@/config/pricing";

import { ActionLink } from "./action-link";
import { BROKER_SIGNUP_HREF } from "./links";
import { Pop, Reveal, RevealItem, RevealList, RevealPart } from "./reveal";
import { SectionEyebrow } from "./section-eyebrow";

type Step = {
    title: string;
    body: string;
    /** The small result each step leaves behind, shown as a chip at the foot of the card. */
    result: string;
};

const STEPS: Step[] = [
    {
        title: "Create your free account",
        body: "Choose your country, then sign up with your email or Google.",
        result: `${TRIAL_DAYS} days free`,
    },
    {
        title: "Add your first listing",
        body: "Photos, price and details. The last step asks for the owner, so you add them right there.",
        result: "Owner linked",
    },
    {
        title: "Add a client and book a viewing",
        body: "The deal starts in your pipeline, and the viewing goes into your day.",
        result: "Viewing in your day",
    },
];

/**
 * "How it starts". Three cards, each ending in the result that step
 * leaves behind, with the sign-up action beside the heading.
 */
export function LandingSteps() {
    return (
        <section
            id="how"
            aria-labelledby="how-title"
            className="relative isolate overflow-clip bg-brand-ink py-14 text-canvas md:py-24"
        >
            {/* Faint lime glow top right, so the dark band has depth. */}
            <span
                aria-hidden="true"
                className="absolute -inset-e-24 -inset-bs-24 -z-10 rounded-full bg-highlight/10 blur-3xl block-96 inline-96"
            />

            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                    <Reveal
                        as="header"
                        stagger="tight"
                        className="flex flex-col gap-4 max-inline-3xl"
                    >
                        <RevealPart className="flex">
                            <SectionEyebrow tone="dark">How it starts</SectionEyebrow>
                        </RevealPart>
                        <RevealPart as="h2" id="how-title" className="display-3 text-balance">
                            <span className="text-canvas">Set up your CRM in three steps.</span>{" "}
                            <span className="text-highlight">Right in your browser.</span>
                        </RevealPart>
                    </Reveal>
                    <Reveal className="shrink-0">
                        <ActionLink
                            href={BROKER_SIGNUP_HREF}
                            size="lg"
                            variant="highlight"
                            icon={<UserPlus aria-hidden="true" />}
                        >
                            Create free account
                        </ActionLink>
                    </Reveal>
                </div>

                <RevealList as="ol" className="mbs-8 grid gap-4 md:mbs-10 md:grid-cols-3 md:gap-6">
                    {STEPS.map(({ title, body, result }, i) => (
                        <RevealItem
                            key={title}
                            className="
                              relative flex flex-col gap-5 rounded-card border border-canvas/10
                              bg-canvas/5 p-6 backdrop-blur-sm
                              transition-[translate,border-color,background-color] duration-160 ease-out
                              hover:-translate-y-1 hover:border-canvas/20 hover:bg-canvas/8
                              motion-reduce:transition-none md:p-8
                            "
                        >
                            <span aria-hidden="true" className="eyebrow text-highlight">
                                Step {i + 1}
                            </span>

                            <div className="flex flex-1 flex-col gap-2">
                                <h3 className="h4 text-canvas">{title}</h3>
                                <p className="body text-pretty text-canvas/70">{body}</p>
                            </div>

                            <p
                                className="
                                  body-sm flex items-center gap-2 self-start rounded-control
                                  border border-canvas/10 bg-canvas/10 py-1.5 ps-2 pe-3
                                  font-medium text-canvas
                                "
                            >
                                <Pop className="grid place-items-center rounded-full bg-highlight/20 text-highlight block-5 inline-5">
                                    <Check className="block-3 inline-3" stroke={3} />
                                </Pop>
                                {result}
                            </p>
                        </RevealItem>
                    ))}
                </RevealList>

                {/* Onboarding is done by hand for now, so say so. */}
                <Reveal
                    className="
                      relative isolate mbs-8 flex flex-col overflow-clip rounded-card border border-canvas/10
                      bg-brand-deep md:mbs-10
                    "
                >
                    {/* Photo slot, empty for now: the photo goes in as a `fill` image under the fade.
                        A band on top on phones; the right half of the card from md up. The fade runs
                        from the card colour on the text side into the photo, so there is no hard edge.
                        Hidden on phones while empty; remove `max-md:hidden` once the photo is added. */}
                    <div
                        aria-hidden="true"
                        className="
                          relative -z-10 bg-canvas/10 block-28 max-md:hidden
                          md:absolute md:inset-y-0 md:inset-e-0 md:block-auto md:inline-1/2
                        "
                    >
                        <span className="absolute inset-0 bg-linear-to-t from-brand-deep to-transparent md:bg-linear-to-r md:via-brand-deep/60" />
                    </div>

                    <div className="flex flex-col gap-4 p-5 md:p-8 md:max-inline-3/5">
                        <div className="flex flex-col gap-2">
                            <h3 className="h4 text-canvas">
                                We set up every new broker personally.
                            </h3>
                            <p className="body text-pretty text-canvas/75">
                                Stuck on a step? Write to us and we will help you add your first
                                listing.
                            </p>
                        </div>
                        <a
                            href={`mailto:${SUPPORT_EMAIL}`}
                            className={cn(
                                buttonVariants({ size: "md", variant: "highlight-outline" }),
                                "self-start",
                            )}
                        >
                            <MailIcon aria-hidden="true" data-icon="inline-start" />
                            {SUPPORT_EMAIL}
                        </a>
                    </div>
                </Reveal>
            </div>
        </section>
    );
}
