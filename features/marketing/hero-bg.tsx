"use client";

import { useState, useSyncExternalStore } from "react";

import { AppImage } from "@/components/shared/app-image";

const VIDEO_QUERY = "(min-width: 768px) and (prefers-reduced-motion: no-preference)";

function subscribe(onChange: () => void) {
    const query = window.matchMedia(VIDEO_QUERY);
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
}

export function HeroBg() {
    const playVideo = useSyncExternalStore(
        subscribe,
        () => window.matchMedia(VIDEO_QUERY).matches,
        () => false,
    );
    const [posterReady, setPosterReady] = useState(false);

    return (
        <>
            <AppImage
                src="/video/hero-poster.webp"
                alt=""
                fill
                sizes="100vw"
                preload
                onLoad={() => setPosterReady(true)}
                className="absolute inset-0 object-cover block-full inline-full"
            />
            {playVideo && posterReady && (
                <video
                    autoPlay
                    muted
                    loop
                    playsInline
                    preload="none"
                    poster="/video/hero-poster.webp"
                    className="absolute inset-0 object-cover block-full inline-full"
                >
                    <source src="/video/hero.mp4" type="video/mp4" />
                </video>
            )}
        </>
    );
}
