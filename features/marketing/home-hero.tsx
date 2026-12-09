"use client";

import Link from "next/link";

import { cn } from "@/lib/utils";

import { ProgressiveBlur } from "@/components/motion-primitives/progressive-blur";
import { Building2, Calendar, ChevronDown, Contact, UserPlus } from "@/components/shared/icons";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";

import { HeroBg } from "./hero-bg";
import { RotatingBrokerHeadline } from "./rotating-broker-headline";

const BROKER_SIGNUP_HREF = "/register?portal=broker";

// Same fixed 16px as the content text on the rest of the landing page (px, not rem).
const LANDING_TEXT = { fontSize: "16px" } as const;

function scrollToContent(event: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById("features");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
}

const HERO_COPY = {
    lede: "Add property listings, keep contact details handy and schedule site visits. Track your deals in one place, right from your phone.",
    primary: { label: "Create broker account", href: BROKER_SIGNUP_HREF },
    features: [
        { icon: Building2, label: "Property listings" },
        { icon: Contact, label: "Client records" },
        { icon: Calendar, label: "Site visits" },
    ],
    note: "Built for real estate brokers.",
};

export function HomeHero() {
    return (
        <section className="relative overflow-hidden sm:min-block-svh">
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
                <ProgressiveBlur
                    className="
                      pointer-events-none absolute inset-x-0 inset-be-0 block-1/5
                      md:block-1/4
                    "
                    direction="bottom"
                    blurLayers={4}
                    blurIntensity={2}
                />

                <div
                    className="
                      absolute inset-0 bg-linear-to-b from-brand-ink/40 via-brand-ink/58
                      to-brand-ink/75
                    "
                />
            </div>

            <header
                className="
                  absolute inset-x-0 inset-bs-0 z-20 flex items-center justify-between p-4
                  md:p-6
                "
            >
                <Logo variant="accent" />
                <nav aria-label="Account" className="flex items-center gap-2">
                    <Link
                        href="/login"
                        className={cn(
                            buttonVariants({ variant: "link" }),
                            "text-canvas hover:text-canvas",
                        )}
                    >
                        Log in
                    </Link>
                    <Link
                        href={BROKER_SIGNUP_HREF}
                        className={buttonVariants({ variant: "highlight" })}
                    >
                        Get started
                    </Link>
                </nav>
            </header>

            <div
                className="
                  relative z-10 mx-auto flex items-center justify-center px-5 pbs-28 pbe-24 max-inline-[800px]
                  sm:pbe-28 sm:min-block-svh
                "
            >
                <div className="relative flex flex-col items-center gap-6 text-center inline-full md:p-8">
                    <div
                        aria-hidden="true"
                        className="
                          pointer-events-none absolute -inset-x-4 -inset-y-6 rounded-card bg-radial
                          from-brand-ink/45 from-20% via-brand-ink/25 via-50% to-transparent to-75%
                          md:-inset-x-10 md:-inset-y-8
                        "
                    />

                    <RotatingBrokerHeadline />

                    <p
                        style={LANDING_TEXT}
                        className="
                          body relative -mbs-2 text-canvas/90
                          [text-shadow:0_1px_16px_var(--color-brand-ink)] max-inline-[460px]
                        "
                    >
                        {HERO_COPY.lede}
                    </p>

                    <div
                        className="
                          relative flex flex-col gap-2.5 inline-auto
                          sm:flex-row
                        "
                    >
                        <Link
                            href={HERO_COPY.primary.href}
                            className={buttonVariants({ size: "lg", variant: "highlight" })}
                        >
                            <UserPlus aria-hidden="true" data-icon="inline-start" />
                            {HERO_COPY.primary.label}
                        </Link>
                    </div>

                    <ul
                        style={LANDING_TEXT}
                        className="
                          body-sm relative flex flex-wrap items-center justify-center gap-x-5 gap-y-3
                          text-canvas
                        "
                    >
                        {HERO_COPY.features.map(({ icon: Icon, label }) => (
                            <li key={label} className="flex items-center gap-2">
                                <Icon aria-hidden="true" className="shrink-0 block-4 inline-4" />
                                {label}
                            </li>
                        ))}
                    </ul>

                    <div
                        aria-hidden="true"
                        className="relative bg-linear-to-r from-transparent via-canvas/40 to-transparent block-px inline-full max-inline-xs"
                    />

                    <p className="body-sm relative text-canvas/90" style={LANDING_TEXT}>
                        {HERO_COPY.note}
                    </p>
                </div>
            </div>
            <a
                href="#features"
                onClick={scrollToContent}
                aria-label="Scroll down to see more"
                className="absolute inset-x-0 inset-be-6 z-10 mx-auto flex items-center justify-center rounded-full border border-canvas/40 text-canvas/90 block-9 inline-9 hover:border-highlight hover:text-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight motion-safe:animate-bounce sm:inset-be-8"
            >
                <ChevronDown aria-hidden="true" className="block-5 inline-5" />
            </a>
        </section>
    );
}
