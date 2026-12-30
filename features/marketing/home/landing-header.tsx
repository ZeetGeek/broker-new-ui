"use client";

import { useEffect, useState } from "react";

import { motion } from "motion/react";

import { spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import { ActionLink } from "./action-link";
import { LandingLogo } from "./landing-logo";
import { LandingMenu } from "./landing-menu";
import { BROKER_SIGNUP_HREF, LOGIN_HREF, SECTION_LINKS } from "./links";
import { useCleanSectionLinks } from "./use-clean-section-links";

/**
 * Over the hero the logo and the account buttons sit inside the glass bar's padding
 * (`ps-3 pe-1.5` on phones, `ps-5 pe-3` from `sm`). Once the bar is solid there is no glass bar, so they slide
 * out by that same padding and line up with the page container below.
 */
const EDGE_SLIDE = "transition-transform duration-300 ease-out motion-reduce:transition-none";
const EDGE_START = `
    group-data-[solid=true]/bar:-translate-x-3 sm:group-data-[solid=true]/bar:-translate-x-5
    rtl:group-data-[solid=true]/bar:translate-x-3 sm:rtl:group-data-[solid=true]/bar:translate-x-5
`;
const EDGE_END = `
    group-data-[solid=true]/bar:translate-x-1.5 sm:group-data-[solid=true]/bar:translate-x-3
    rtl:group-data-[solid=true]/bar:-translate-x-1.5 sm:rtl:group-data-[solid=true]/bar:-translate-x-3
`;

/** From this width (`lg`) the bar has room for every section link. */
const WIDE_BAR_QUERY = "(min-width: 64rem)";
/** Past this many pixels the bar turns solid. */
const SOLID_AFTER_PX = 24;
/** A section counts as current once its top passes this line (just under the bar). */
const ACTIVE_LINE_PX = 120;

/**
 * Which section the visitor is reading, and whether the page has scrolled. Read once per
 * frame at most, from section positions, so it stays right through fast scrolls and jumps.
 */
function useScrollState() {
    const [state, setState] = useState({ solid: false, active: "", barActive: "" });

    useEffect(() => {
        let frame = 0;
        const wide = window.matchMedia(WIDE_BAR_QUERY);
        const read = () => {
            frame = 0;
            // `active` is the section being read (the phone menu marks it). `barActive` is
            // the link lit in the bar: a link the bar is not showing cannot be lit, so the
            // one before it stays lit.
            let active = "";
            let barActive = "";
            for (const { id, wideOnly } of SECTION_LINKS) {
                const section = document.getElementById(id);
                if (!section || section.getBoundingClientRect().top > ACTIVE_LINE_PX) continue;
                active = id;
                if (!wideOnly || wide.matches) barActive = id;
            }
            // At the very bottom the last section is current, even if it is short.
            const atEnd =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            if (atEnd) active = barActive = SECTION_LINKS.at(-1)?.id ?? active;
            // Past the FAQ (closing and footer) nothing in the bar is current.
            const faq = document.getElementById("faq");
            if (!atEnd && faq && faq.getBoundingClientRect().bottom < ACTIVE_LINE_PX) {
                active = barActive = "";
            }

            const solid = window.scrollY > SOLID_AFTER_PX;
            setState((previous) =>
                previous.solid === solid &&
                previous.active === active &&
                previous.barActive === barActive
                    ? previous
                    : { solid, active, barActive },
            );
        };
        const schedule = () => {
            if (!frame) frame = requestAnimationFrame(read);
        };
        read();
        window.addEventListener("scroll", schedule, { passive: true });
        window.addEventListener("resize", schedule);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener("scroll", schedule);
            window.removeEventListener("resize", schedule);
        };
    }, []);

    return state;
}

/**
 * The landing page's bar, pinned to the top.
 *
 * Over the hero it is a rounded glass bar sitting a little below the top edge. Once the
 * page scrolls it settles into a slim full-width frosted white bar; the logo, links and
 * buttons keep their place inside the page width. Only opacity and a small translate
 * animate, so nothing reflows.
 *
 * A pill slides behind the section the visitor
 * is reading, so the bar doubles as a map of the page.
 */
export function LandingHeader() {
    const { solid, active, barActive } = useScrollState();
    // One page, one address: section links never add `#faq` and the like to the URL.
    useCleanSectionLinks();

    return (
        <header data-solid={solid} className="group/bar fixed inset-x-0 inset-bs-0 isolate z-50">
            {/* Full-width frosted bar, shown once the page scrolls. */}
            <span
                aria-hidden="true"
                className="
                  absolute inset-0 -z-10 border-be border-ink/10 bg-canvas/70 opacity-0 shadow-xs
                  backdrop-blur-3xl backdrop-saturate-150 transition-opacity duration-300
                  group-data-[solid=true]/bar:opacity-100
                "
            />

            <div className="mx-auto px-4 py-2 inline-full max-inline-7xl md:px-8">
                <div
                    className="
                      relative flex items-center justify-between gap-2 py-1.5 ps-3 pe-1.5 transition-transform duration-300 ease-out
                      group-data-[solid=false]/bar:translate-y-2 sm:gap-4 sm:ps-5
                      sm:pe-3 md:group-data-[solid=false]/bar:translate-y-3
                    "
                >
                    {/* Glass bar over the hero. It fades out as the frosted bar fades in. */}
                    <span
                        aria-hidden="true"
                        className="
                          absolute inset-0 -z-10 rounded-card border border-canvas/15 bg-brand-ink/40
                          backdrop-blur-xl transition-opacity duration-300
                          group-data-[solid=true]/bar:opacity-0
                        "
                    />

                    <LandingLogo
                        variant={solid ? "default" : "accent"}
                        className={cn("touch-target min-block-11", EDGE_SLIDE, EDGE_START)}
                    />

                    <nav aria-label="Sections" className="hidden items-center gap-0.5 md:flex">
                        {SECTION_LINKS.map(({ label, id, wideOnly }) => {
                            const current = barActive === id;
                            return (
                                <a
                                    key={id}
                                    href={`#${id}`}
                                    aria-current={current ? "location" : undefined}
                                    className={cn(
                                        `
                                          touch-target relative isolate flex items-center rounded-inner px-3
                                          text-control font-semibold transition-colors duration-150 block-control-md
                                          focus-visible:outline-2 focus-visible:outline-brand
                                        `,
                                        wideOnly && "max-lg:hidden",
                                        solid
                                            ? current
                                                ? "text-ink"
                                                : "text-ink/60 hover:text-ink"
                                            : current
                                              ? "text-canvas"
                                              : "text-canvas/70 hover:text-canvas",
                                    )}
                                >
                                    {current && (
                                        <motion.span
                                            layoutId="landing-nav-pill"
                                            transition={spring.snappy}
                                            aria-hidden="true"
                                            className={cn(
                                                "absolute inset-0 -z-10 rounded-inner",
                                                solid ? "bg-surface shadow-sm" : "bg-canvas/15",
                                            )}
                                        />
                                    )}
                                    {label}
                                </a>
                            );
                        })}
                    </nav>

                    <nav
                        aria-label="Account"
                        className={cn("flex items-center gap-1", EDGE_SLIDE, EDGE_END)}
                    >
                        {/* On phones Log in moves into the menu, so the bar has room for it. */}
                        <ActionLink
                            href={LOGIN_HREF}
                            variant="ghost"
                            className={cn(
                                "max-md:hidden",
                                solid
                                    ? "text-ink hover:bg-ink/5 hover:text-ink"
                                    : "text-canvas hover:bg-canvas/10 hover:text-canvas",
                            )}
                        >
                            Log in
                        </ActionLink>
                        <ActionLink
                            href={BROKER_SIGNUP_HREF}
                            variant={solid ? "accent" : "highlight"}
                        >
                            Start free
                        </ActionLink>
                        <LandingMenu solid={solid} active={active} />
                    </nav>
                </div>
            </div>
        </header>
    );
}
