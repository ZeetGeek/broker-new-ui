"use client";

import type { MouseEvent } from "react";

import { Logo, type LogoProps } from "@/components/shared/logo";

/**
 * The logo on the landing page itself. It already points at this page, so a plain click
 * glides back to the top. Opening it in a new tab still works like any link.
 */
export function LandingLogo(props: Omit<LogoProps, "href" | "onClick">) {
    function scrollToTop(event: MouseEvent<HTMLAnchorElement>) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        // Drop a section hash, so a refresh or a copied link opens at the top too.
        if (window.location.hash) {
            const { pathname, search } = window.location;
            window.history.replaceState(null, "", pathname + search);
        }
        // Smooth or instant comes from CSS (`app/landing.css`), which respects reduced motion.
        window.scrollTo({ top: 0 });
    }

    return <Logo {...props} onClick={scrollToTop} />;
}
