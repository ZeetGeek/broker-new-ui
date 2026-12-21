import Link from "next/link";

import { cn } from "@/lib/utils";

import { ProgressiveBlur } from "@/components/motion-primitives/progressive-blur";
import { ArrowRight, UserPlus } from "@/components/shared/icons";
import { Logo } from "@/components/shared/logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { HeroBg } from "./hero-bg";
import { HeroShowcase } from "./hero-showcase";
import { RotatingBrokerHeadline } from "./rotating-broker-headline";

const BROKER_SIGNUP_HREF = "/register?portal=broker";

const HERO_COPY = {
    badge: "Built for real estate brokers",
    lede: "Add property listings, keep client details handy and schedule site visits. Track every deal in one place, right from your phone.",
    primary: { label: "Create broker account", href: BROKER_SIGNUP_HREF },
    secondary: { label: "See how it works", href: "#how" },
};

const CONTAINER = "mx-auto inline-full px-4 max-inline-7xl md:px-8";

export function HomeHero() {
    return (
        <section className="relative flex flex-col overflow-hidden text-canvas min-block-svh">
            <HeroBackdrop />

            <header className="relative z-20 border-be border-canvas/10">
                <div className={cn(CONTAINER, "flex items-center justify-between gap-4 py-4")}>
                    <Logo variant="accent" />

                    <nav aria-label="Account" className="flex items-center gap-2">
                        <Button
                            variant="ghost"
                            nativeButton={false}
                            render={<Link href="/login" prefetch={false} />}
                            className="text-canvas hover:bg-canvas/10 hover:text-canvas"
                        >
                            Log in
                        </Button>
                        <Button
                            variant="highlight"
                            nativeButton={false}
                            render={<Link href={BROKER_SIGNUP_HREF} prefetch={false} />}
                        >
                            Get started
                        </Button>
                    </nav>
                </div>
            </header>

            <div
                className={cn(
                    CONTAINER,
                    "relative z-10 grid flex-1 items-center gap-12 pbs-12 pbe-12 lg:grid-cols-12 lg:pbs-16",
                )}
            >
                <div className="flex flex-col items-start gap-6 lg:col-span-6">
                    <Badge color="lime" blur="dark" className="body-sm px-3 py-1.5">
                        {HERO_COPY.badge}
                    </Badge>

                    <RotatingBrokerHeadline className="text-start" />

                    <p className="body-lg text-canvas/90 [text-shadow:0_1px_16px_var(--color-brand-ink)] max-inline-xl">
                        {HERO_COPY.lede}
                    </p>

                    <div
                        className="
                          flex flex-col gap-3 inline-full
                          sm:flex-row sm:inline-auto
                        "
                    >
                        <Button
                            size="lg"
                            variant="highlight"
                            nativeButton={false}
                            render={<Link href={HERO_COPY.primary.href} prefetch={false} />}
                        >
                            <UserPlus aria-hidden="true" data-icon="inline-start" />
                            {HERO_COPY.primary.label}
                        </Button>
                        <Button
                            size="lg"
                            variant="highlight-outline"
                            nativeButton={false}
                            render={<a href={HERO_COPY.secondary.href} />}
                            className="group"
                        >
                            {HERO_COPY.secondary.label}
                            <ArrowRight
                                aria-hidden="true"
                                data-icon="inline-end"
                                className="transition-transform duration-150 group-hover:translate-x-0.5"
                            />
                        </Button>
                    </div>
                </div>

                <HeroShowcase className="xl:pis-12 hidden lg:col-span-6 lg:block" />
            </div>
        </section>
    );
}

function HeroBackdrop() {
    return (
        <div className="absolute inset-0 bg-brand-ink" aria-hidden="true">
            <HeroBg />

            <ProgressiveBlur
                className="
                  pointer-events-none absolute inset-x-0 inset-bs-0 block-1/5
                  md:block-1/4
                "
                direction="top"
                blurLayers={4}
                blurIntensity={2}
            />

            <div className="absolute inset-0 bg-brand-ink/60" />
        </div>
    );
}
