import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { ArrowRight, Check, UserPlus } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/config";
import { TRIAL_DAYS } from "@/config/pricing";

import { HeroBg } from "../hero-bg";

import { ActionLink } from "./action-link";
import { HeroHeadline } from "./hero-headline";
import { LANDING_ART } from "./images";
import { LandingHeader } from "./landing-header";
import { BROKER_SIGNUP_HREF } from "./links";
import { ParallaxLayer, ScrollProgress, ScrollRise } from "./reveal";

const CONTAINER = "mx-auto inline-full px-4 max-inline-7xl md:px-8";

const HERO_LEDE = `Listings, clients, viewings and deals in one place, right on your phone. ${APP_NAME} opens in your browser, so there is nothing to install.`;

const FACTS = [`${TRIAL_DAYS} days free`, "No card needed", "Works on any phone"];

/** Stagger step for the CSS `animate-landing-rise` entrance (60ms apart, 240ms total). */
function riseDelay(ms: number) {
    return { "--rise-delay": `${ms}ms` } as React.CSSProperties;
}

/**
 * Full-bleed photo hero. One headline, one lede, two actions, then a browser
 * window that runs off the bottom edge. The window is empty for now; the
 * dashboard screenshot goes inside it later.
 */
export function LandingHero() {
    return (
        <>
            {/* Outside the section: the hero's own stacking would trap the fixed bar under later sections. */}
            <LandingHeader />
            <ScrollProgress />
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

                {/* Room for the fixed bar, so the hero content centres below it. */}
                <div aria-hidden="true" className="shrink-0 block-18 md:block-20" />

                <div
                    className={cn(
                        CONTAINER,
                        "flex flex-1 flex-col items-center justify-center pbs-12 pbe-10 text-center md:pbs-24 md:pbe-12",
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
                        <span>
                            For <span className="max-sm:hidden">independent </span>real estate
                            agents and brokers
                        </span>
                    </p>

                    <div style={riseDelay(60)} className="animate-landing-rise">
                        <HeroHeadline className="max-inline-4xl" />
                    </div>

                    <p
                        style={riseDelay(120)}
                        className="body-lg mbs-5 animate-landing-rise text-pretty text-canvas/90 max-inline-xl"
                    >
                        {HERO_LEDE}
                    </p>

                    <div
                        style={riseDelay(180)}
                        className="mbs-8 flex animate-landing-rise flex-col gap-3 inline-full sm:flex-row sm:justify-center"
                    >
                        <ActionLink
                            href={BROKER_SIGNUP_HREF}
                            size="lg"
                            variant="highlight"
                            icon={<UserPlus aria-hidden="true" />}
                        >
                            Create free account
                        </ActionLink>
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
                        className="mbs-6 flex animate-landing-rise flex-wrap justify-center gap-x-6 gap-y-2"
                    >
                        {FACTS.map((fact) => (
                            <li
                                key={fact}
                                className="body-sm flex items-center gap-2 text-canvas/85"
                            >
                                <Check
                                    aria-hidden="true"
                                    className="text-highlight block-4 inline-4"
                                />
                                {fact}
                            </li>
                        ))}
                    </ul>
                </div>

                {/* Safari window, pushed past the hero's bottom edge so the section clips its
                    rounded lower corners. Empty until the app screenshot is ready. */}
                <div style={riseDelay(300)} className={cn(CONTAINER, "animate-landing-rise")}>
                    {/* Starts a little low and rises as the page scrolls, like a window sliding up. */}
                    <ScrollRise className="relative mx-auto -mbe-3 max-inline-6xl md:-mbe-10">
                        <AppImage
                            src="/landing/browser-safari.svg"
                            alt=""
                            width={1500}
                            height={854}
                            priority
                            fallbackSrc={null}
                            className="block-auto inline-full"
                        />
                        {/* Address bar label: the toolbar is 52 of the window's 1500 units. */}
                        <div
                            aria-hidden="true"
                            className="absolute inset-x-0 inset-bs-0 hidden aspect-1500/52 items-center justify-center sm:flex"
                        >
                            <span className="body-xs font-medium text-ink/80">{APP_NAME}</span>
                        </div>
                    </ScrollRise>
                </div>
            </section>
        </>
    );
}
