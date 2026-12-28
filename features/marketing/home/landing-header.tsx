"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

import { motion } from "motion/react";

import { spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

const BROKER_SIGNUP_HREF = "/register?portal=broker";

const NAV_LINKS = [
    { label: "Features", id: "day" },
    { label: "How to start", id: "how" },
    { label: "Pricing", id: "pricing" },
    { label: "Questions", id: "faq" },
];

/** Past this many pixels the bar turns solid. */
const SOLID_AFTER_PX = 24;
/** A section counts as current once its top passes this line (just under the bar). */
const ACTIVE_LINE_PX = 120;

/**
 * Which section the visitor is reading, and whether the page has scrolled. Read once per
 * frame at most, from section positions, so it stays right through fast scrolls and jumps.
 */
function useScrollState() {
    const [state, setState] = useState({ solid: false, active: "" });

    useEffect(() => {
        let frame = 0;
        const read = () => {
            frame = 0;
            let active = "";
            for (const { id } of NAV_LINKS) {
                const section = document.getElementById(id);
                if (section && section.getBoundingClientRect().top <= ACTIVE_LINE_PX) active = id;
            }
            // At the very bottom the last section is current, even if it is short.
            const atEnd =
                window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
            if (atEnd) active = NAV_LINKS.at(-1)?.id ?? active;
            // Past the FAQ (closing and footer) nothing in the bar is current.
            const faq = document.getElementById("faq");
            if (!atEnd && faq && faq.getBoundingClientRect().bottom < ACTIVE_LINE_PX) active = "";

            const solid = window.scrollY > SOLID_AFTER_PX;
            setState((previous) =>
                previous.solid === solid && previous.active === active
                    ? previous
                    : { solid, active },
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
    const { solid, active } = useScrollState();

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
                      relative flex items-center justify-between gap-4 py-1.5 ps-5 pe-3
                      transition-transform duration-300 ease-out
                      group-data-[solid=false]/bar:translate-y-2 md:group-data-[solid=false]/bar:translate-y-3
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

                    <Logo
                        variant={solid ? "default" : "accent"}
                        className="touch-target min-block-11"
                    />

                    <nav aria-label="Sections" className="hidden items-center gap-0.5 md:flex">
                        {NAV_LINKS.map(({ label, id }) => {
                            const current = active === id;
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

                    <nav aria-label="Account" className="flex items-center gap-1">
                        <Button
                            variant="ghost"
                            nativeButton={false}
                            render={<Link href="/login" prefetch={false} />}
                            className={
                                solid
                                    ? "text-ink hover:bg-ink/5 hover:text-ink"
                                    : "text-canvas hover:bg-canvas/10 hover:text-canvas"
                            }
                        >
                            Log in
                        </Button>
                        <Button
                            variant={solid ? "accent" : "highlight"}
                            nativeButton={false}
                            render={<Link href={BROKER_SIGNUP_HREF} prefetch={false} />}
                        >
                            Start free
                        </Button>
                    </nav>
                </div>
            </div>
        </header>
    );
}
