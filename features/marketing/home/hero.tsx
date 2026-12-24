import Link from "next/link";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { ArrowRight, Check, UserPlus } from "@/components/shared/icons";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/config";

import { HeroBg } from "../hero-bg";

import { LANDING_ART } from "./images";
import { ParallaxLayer } from "./reveal";

const BROKER_SIGNUP_HREF = "/register?portal=broker";
const CONTAINER = "mx-auto inline-full px-4 max-inline-7xl md:px-8";

const HERO_LEDE = `${APP_NAME} is a free CRM for real estate agents and brokers. Add your listings, keep each client on one card, book viewings and follow every deal to closing. It opens in your phone's browser, so there is nothing to install.`;

const FACTS = ["Free to use", "Nothing to install", "Works on phone and computer"];

const NAV_LINKS = [
    { label: "Why it helps", href: "#slips" },
    { label: "Features", href: "#day" },
    { label: "How to start", href: "#how" },
    { label: "Questions", href: "#faq" },
];

/** Stagger step for the CSS `animate-landing-rise` entrance (60ms apart, 240ms total). */
function riseDelay(ms: number) {
    return { "--rise-delay": `${ms}ms` } as React.CSSProperties;
}

/** Full-bleed photo hero. One headline, one lede, two actions. No app mock-ups here. */
export function LandingHero() {
    return (
        <section className="relative isolate flex flex-col overflow-clip bg-brand-ink text-canvas min-block-svh">
            <ParallaxLayer className="-z-10">
                <div className="absolute inset-0 animate-landing-settle">
                    {LANDING_ART.hero.src ? (
                        <AppImage
                            src={LANDING_ART.hero.src}
                            alt=""
                            fill
                            priority
                            sizes="100vw"
                            className="object-cover"
                        />
                    ) : (
                        // Looping aerial video; phones and reduced-motion get the still poster.
                        <HeroBg />
                    )}
                </div>
            </ParallaxLayer>
            {/* Even dark wash, deeper at the top and bottom, so text reads on any photo. */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-ink/55" />
            <div
                aria-hidden="true"
                className="absolute inset-0 -z-10 bg-linear-to-b from-brand-ink/80 via-transparent to-brand-ink"
            />

            <LandingHeader />

            <div
                className={cn(
                    CONTAINER,
                    "flex flex-1 flex-col items-center justify-center py-12 text-center md:py-24",
                )}
            >
                <p
                    style={riseDelay(0)}
                    className="
                      body-sm
                      mbe-6 inline-flex animate-landing-rise items-center gap-2 rounded-full border border-canvas/20
                      bg-canvas/10 px-4 py-1.5 font-medium text-canvas backdrop-blur-md
                    "
                >
                    <span
                        aria-hidden="true"
                        className="rounded-full bg-highlight block-2 inline-2"
                    />
                    For real estate agents and brokers
                </p>

                <div style={riseDelay(60)} className="animate-landing-rise">
                    <h1 className="display-1 text-center text-balance text-canvas [text-shadow:0_2px_24px_var(--color-brand-ink)] max-inline-4xl">
                        Real estate CRM for agents and brokers, made for your phone
                    </h1>
                </div>

                <p
                    style={riseDelay(120)}
                    className="body-lg mbs-6 animate-landing-rise text-canvas/90 max-inline-2xl"
                >
                    {HERO_LEDE}
                </p>

                <div
                    style={riseDelay(180)}
                    className="mbs-10 flex animate-landing-rise flex-col gap-3 inline-full sm:flex-row sm:justify-center"
                >
                    <Button
                        size="lg"
                        variant="highlight"
                        nativeButton={false}
                        render={<Link href={BROKER_SIGNUP_HREF} prefetch={false} />}
                    >
                        <UserPlus aria-hidden="true" data-icon="inline-start" />
                        Create free account
                    </Button>
                    <Button
                        size="lg"
                        variant="highlight-outline"
                        nativeButton={false}
                        render={<a href="#day" />}
                        className="group sm:order-first"
                    >
                        See how it works
                        <ArrowRight
                            aria-hidden="true"
                            data-icon="inline-end"
                            className="transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                    </Button>
                </div>

                <ul
                    style={riseDelay(240)}
                    className="mbs-10 flex animate-landing-rise flex-wrap justify-center gap-x-6 gap-y-2"
                >
                    {FACTS.map((fact) => (
                        <li key={fact} className="body-sm flex items-center gap-2 text-canvas/85">
                            <Check aria-hidden="true" className="text-highlight block-4 inline-4" />
                            {fact}
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}

/** Floating glass bar: logo, section links (desktop), account actions. */
function LandingHeader() {
    return (
        <header className={cn(CONTAINER, "relative z-20 animate-landing-rise pbs-4 md:pbs-6")}>
            <div
                className="
                  flex items-center justify-between gap-4 rounded-card border border-canvas/15
                  bg-brand-ink/50 py-2 ps-5 pe-2 shadow-lg backdrop-blur-lg
                "
            >
                <Logo variant="accent" className="touch-target min-block-11" />

                <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
                    {NAV_LINKS.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="
                              body-sm flex items-center rounded-control px-4 font-medium text-canvas/80
                              transition-colors duration-150 min-block-11
                              hover:bg-canvas/10 hover:text-canvas
                            "
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>

                <nav aria-label="Account" className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        nativeButton={false}
                        render={<Link href="/login" prefetch={false} />}
                        className="text-canvas min-block-11 hover:bg-canvas/10 hover:text-canvas"
                    >
                        Log in
                    </Button>
                    <Button
                        variant="highlight"
                        nativeButton={false}
                        render={<Link href={BROKER_SIGNUP_HREF} prefetch={false} />}
                        className="min-block-11"
                    >
                        Start free
                    </Button>
                </nav>
            </div>
        </header>
    );
}
