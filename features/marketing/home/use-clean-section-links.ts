"use client";

import { useEffect } from "react";

/** Drops the `#section` part of the address, keeping the path and query. */
export function clearSectionHash() {
    if (!window.location.hash) return;
    const { pathname, search } = window.location;
    window.history.replaceState(window.history.state, "", pathname + search);
}

/**
 * The landing page is one page, so its address stays `ogently.com`: links to a
 * section scroll there without writing `#faq` (or any section name) into the URL.
 *
 * The links keep their `href="#id"`, so they still work before JavaScript loads.
 * A visitor who arrives on `/#faq` still lands on the FAQ; the hash is then removed.
 */
export function useCleanSectionLinks() {
    useEffect(() => {
        // Arrived with a section in the address: the browser has jumped there, so tidy the URL.
        // Deferred: Next's router writes the address itself after this effect runs.
        const tidy = window.setTimeout(clearSectionHash, 0);

        function onClick(event: MouseEvent) {
            if (event.defaultPrevented || event.button !== 0) return;
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

            const link = (event.target as Element | null)?.closest<HTMLAnchorElement>(
                'a[href^="#"]',
            );
            if (!link) return;

            const id = decodeURIComponent(link.getAttribute("href")!.slice(1));
            const target = id ? document.getElementById(id) : document.body;
            if (!target) return;

            event.preventDefault();
            // Smooth or instant comes from CSS (`app/landing.css`), which respects reduced motion;
            // `scroll-margin-top` keeps the section clear of the fixed bar.
            if (id) target.scrollIntoView();
            else window.scrollTo({ top: 0 });
            clearSectionHash();
        }

        document.addEventListener("click", onClick);
        return () => {
            window.clearTimeout(tidy);
            document.removeEventListener("click", onClick);
        };
    }, []);
}
