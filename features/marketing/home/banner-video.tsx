"use client";

import { useEffect, useRef, useState } from "react";

import { useReducedMotion } from "motion/react";

/**
 * Plays once per page load, the first time the banner scrolls into view.
 * Scrolling away mid-play pauses it; coming back resumes it. Once it ends it
 * holds the last frame and never replays until the page is reloaded.
 * The poster photo stays underneath until the first frame plays.
 */
export function BannerVideo({ src }: { src: string }) {
    const ref = useRef<HTMLVideoElement>(null);
    const reducedMotion = useReducedMotion();
    const [visible, setVisible] = useState(false);

    useEffect(() => {
        const video = ref.current;
        if (!video || reducedMotion || !("IntersectionObserver" in window)) return;

        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    if (video.ended) {
                        observer.disconnect();
                        return;
                    }
                    if (!entry.isIntersecting) {
                        video.pause();
                    } else if (entry.intersectionRatio >= 0.45) {
                        void video.play().catch(() => setVisible(false));
                    }
                }
            },
            { threshold: [0, 0.45], rootMargin: "-72px 0px 0px" },
        );
        observer.observe(video);
        return () => {
            observer.disconnect();
            video.pause();
        };
    }, [reducedMotion, src]);

    if (reducedMotion) return null;
    return (
        <video
            ref={ref}
            muted
            playsInline
            preload="none"
            src={src}
            onPlaying={() => setVisible(true)}
            onEnded={() => setVisible(true)}
            onError={() => setVisible(false)}
            className="absolute inset-0 object-cover object-right block-full inline-full"
            style={{ opacity: visible ? 1 : 0 }}
        />
    );
}
