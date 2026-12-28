import Link from "next/link";

import { UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { TRIAL_DAYS } from "@/config/pricing";

import { Reveal } from "./reveal";
import { SectionEyebrow } from "./section-eyebrow";

/** The one closing call to action. The background photo is to be replaced; for now it is plain. */
export function LandingClosing() {
    return (
        <section
            id="register"
            aria-labelledby="closing-title"
            className="relative isolate overflow-clip bg-brand-ink pbs-16 pbe-12 md:pbs-28 md:pbe-20"
        >
            {/* Empty for now: the closing photo goes back in here. */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-ink/75" />
            <div
                aria-hidden="true"
                className="absolute inset-x-0 inset-be-0 -z-10 bg-linear-to-t from-brand-ink to-transparent block-1/3"
            />

            <Reveal className="mx-auto flex flex-col items-center gap-5 px-4 text-center inline-full max-inline-3xl md:gap-6 md:px-8">
                <SectionEyebrow tone="dark" className="self-center">
                    Ready when you are
                </SectionEyebrow>
                <h2 id="closing-title" className="display-2 text-balance">
                    <span className="text-canvas">Bring your first listing.</span>{" "}
                    <span className="text-highlight">We keep the rest in order.</span>
                </h2>
                <p className="body-lg text-canvas/85 max-inline-md">
                    Create your free account, add a property and book your first viewing. The whole
                    product is free for {TRIAL_DAYS} days.
                </p>
                <Link
                    href="/register?portal=broker"
                    className={buttonVariants({ size: "lg", variant: "highlight" })}
                >
                    <UserPlus aria-hidden="true" data-icon="inline-start" />
                    Create free account
                </Link>
            </Reveal>
        </section>
    );
}
