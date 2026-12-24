import Link from "next/link";

import { UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { Reveal } from "./reveal";

/** Mid-page nudge between the features and the start steps: one line, one action. */
export function LandingTryCta() {
    return (
        <section aria-labelledby="try-title" className="bg-canvas py-14 md:py-24">
            <Reveal className="mx-auto flex flex-col items-center gap-5 px-4 text-center inline-full max-inline-3xl md:gap-6 md:px-8">
                <h2 id="try-title" className="display-2 text-balance text-ink">
                    Try it with one listing
                </h2>
                <p className="body-lg text-ink-muted max-inline-md">
                    It&apos;s free, and you can add the rest later.
                </p>
                <Link
                    href="/register?portal=broker"
                    prefetch={false}
                    className={buttonVariants({ size: "lg", variant: "default" })}
                >
                    <UserPlus aria-hidden="true" data-icon="inline-start" />
                    Create free account
                </Link>
            </Reveal>
        </section>
    );
}
