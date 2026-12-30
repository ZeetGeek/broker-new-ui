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

const HERO_LEDE =
    "Listings, clients, viewings and deals in one place, right on your phone. Share a listing with any client and keep the deal yours.";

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
            <section className="relative isolate flex flex-col overflow-x-clip bg-surface pbe-6 text-canvas md:pbe-10 md:min-block-svh">
                {/* Dark backdrop stops short of the bottom, so the lower part of the
                    dashboard window sits on the white section below. */}
                <div
                    aria-hidden="true"
                    className="absolute inset-x-0 inset-bs-0 inset-be-16 -z-10 overflow-clip bg-brand-ink md:inset-be-32 lg:inset-be-48"
                >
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
                </div>

                {/* Room for the fixed bar, so the hero content centres below it. */}
                <div aria-hidden="true" className="shrink-0 block-18 md:block-20" />

                <div
                    className={cn(
                        CONTAINER,
                        "flex flex-1 flex-col items-center justify-center pbs-10 pbe-8 text-center md:pbs-24 md:pbe-12",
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
                        className="mbs-6 grid animate-landing-rise grid-cols-2 gap-2 inline-full sm:mbs-8 sm:flex sm:justify-center sm:gap-3"
                    >
                        <ActionLink
                            href={BROKER_SIGNUP_HREF}
                            size="lg"
                            variant="highlight"
                            icon={<UserPlus aria-hidden="true" />}
                            className="max-sm:px-3 max-sm:*:data-icon:hidden"
                        >
                            <span className="sm:hidden">Create account</span>
                            <span className="max-sm:hidden">Create free account</span>
                        </ActionLink>
                        <Button
                            size="lg"
                            variant="highlight-outline"
                            nativeButton={false}
                            render={<a href="#features" />}
                            className="group order-first max-sm:px-3"
                        >
                            <span className="sm:hidden">How it works</span>
                            <span className="max-sm:hidden">See how it works</span>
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

                {/* Safari window: top on the dark hero, bottom spilling onto white. */}
                <div style={riseDelay(300)} className={cn(CONTAINER, "animate-landing-rise")}>
                    {/* Starts a little low and rises as the page scrolls, like a window sliding up. */}
                    {/* On phones it runs two-thirds wider, off the right edge, so the dashboard reads
                        larger; the section clips the overflow. */}
                    <ScrollRise className="relative mx-auto max-inline-6xl max-md:inline-5/3">
                        {/* One image: the Safari window with the dashboard already inside it.
                            3000×1708, top corners rounded in the file and see-through outside. */}
                        <AppImage
                            src="/landing/hero-dashboard-mei-url.webp"
                            alt={`${APP_NAME} dashboard in a browser, with today's visits, deal pipeline and tasks`}
                            width={3000}
                            height={1708}
                            priority
                            quality={90}
                            sizes="(min-width: 1200px) 1152px, (min-width: 768px) 100vw, 170vw"
                            fallbackSrc={null}
                            className="block-auto inline-full"
                        />
                    </ScrollRise>
                </div>
                {/* White fade over the window's lower edge and shadow. Same height as the
                    white strip below the dark backdrop, so it never tints the dark part. */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 inset-be-0 bg-linear-to-b from-surface/0 to-surface to-75% block-16 md:block-32 lg:block-48"
                />
            </section>
        </>
    );
}
