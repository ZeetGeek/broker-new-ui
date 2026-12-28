import Link from "next/link";

import { Check, UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { TRIAL_DAYS } from "@/config/pricing";

import { Reveal, RevealItem, RevealList } from "./reveal";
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
                    <Reveal as="header" className="flex flex-col gap-4 max-inline-3xl">
                        <SectionEyebrow tone="dark">How it starts</SectionEyebrow>
                        <h2 id="how-title" className="display-3 text-balance">
                            <span className="text-canvas">Set up your CRM in three steps.</span>{" "}
                            <span className="text-highlight">Right in your browser.</span>
                        </h2>
                    </Reveal>
                    <Reveal className="shrink-0">
                        <Link
                            href="/register?portal=broker"
                            prefetch={false}
                            className={buttonVariants({ size: "lg", variant: "highlight" })}
                        >
                            <UserPlus aria-hidden="true" data-icon="inline-start" />
                            Create free account
                        </Link>
                    </Reveal>
                </div>

                <RevealList as="ol" className="mbs-10 grid gap-4 md:mbs-16 md:grid-cols-3 md:gap-6">
                    {STEPS.map(({ title, body, result }, i) => (
                        <RevealItem
                            key={title}
                            className="
                              relative flex flex-col gap-5 rounded-card border border-canvas/10
                              bg-canvas/5 p-6 backdrop-blur-sm transition-colors duration-200
                              hover:border-canvas/20 hover:bg-canvas/8 md:p-8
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
                                <span
                                    aria-hidden="true"
                                    className="grid place-items-center rounded-full bg-highlight/20 text-highlight block-5 inline-5"
                                >
                                    <Check className="block-3 inline-3" stroke={3} />
                                </span>
                                {result}
                            </p>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
