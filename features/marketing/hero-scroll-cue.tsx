"use client";

import { ChevronDown } from "@/components/shared/icons";

function scrollToContent(event: React.MouseEvent<HTMLAnchorElement>) {
    const target = document.getElementById("features");
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
}

export function HeroScrollCue() {
    return (
        <a
            href="#features"
            onClick={scrollToContent}
            aria-label="Scroll down to see more"
            className="absolute inset-x-0 inset-be-6 z-10 mx-auto flex items-center justify-center rounded-full border border-canvas/40 text-canvas/90 block-9 inline-9 hover:border-highlight hover:text-highlight focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight motion-safe:animate-bounce sm:inset-be-8"
        >
            <ChevronDown aria-hidden="true" className="block-5 inline-5" />
        </a>
    );
}
