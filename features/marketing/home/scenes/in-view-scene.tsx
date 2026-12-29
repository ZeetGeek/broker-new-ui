"use client";

import { type ComponentType, type RefObject, useEffect, useRef, useState } from "react";

import { useLandingCurrency } from "../../landing/landing-currency";

import { ClientsScene } from "./clients-scene";
import { DealsScene } from "./deals-scene";
import { EarningsScene } from "./earnings-scene";
import { ListingsScene } from "./listings-scene";
import type { SceneProps } from "./scene-stage";
import { TasksScene } from "./tasks-scene";
import { ViewingsScene } from "./viewings-scene";

/** Scenes that play on their own once scrolled into view. Named so a server page can pick one. */
const SCENES = {
    listings: ListingsScene,
    clients: ClientsScene,
    viewings: ViewingsScene,
    deals: DealsScene,
    tasks: TasksScene,
    earnings: EarningsScene,
} satisfies Record<string, ComponentType<SceneProps>>;

export type InViewSceneName = keyof typeof SCENES;

/** Share of the scene that must be on screen before it starts playing. */
const PLAY_AT = 0.6;
/** It keeps playing until less than this share is left on screen. */
const HOLD_BELOW = 0.25;
/** A scene taller than the screen plays once it fills this share of the screen instead. */
const SCREEN_SHARE = 0.8;
/** The fixed header covers this much of the top of the screen. */
const HEADER_MARGIN = "-72px 0px 0px 0px";
/** Report in 10% steps, so both marks above are noticed on any screen size. */
const STEPS = Array.from({ length: 11 }, (_, i) => i / 10);

/**
 * True while the scene is properly on screen. It turns on once most of the scene is
 * visible, so the visitor sees the story from its first frame, and turns off only when
 * the scene is nearly gone. The gap between the two marks stops a small scroll at the
 * edge from restarting the scene over and over.
 */
function useSceneOnScreen(ref: RefObject<HTMLElement | null>) {
    const [onScreen, setOnScreen] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new IntersectionObserver(
            ([entry]) => {
                const full = entry.boundingClientRect.height;
                if (!full) return;
                const seen = entry.intersectionRect.height;
                const screen = entry.rootBounds?.height ?? window.innerHeight;
                if (seen >= Math.min(full * PLAY_AT, screen * SCREEN_SHARE)) setOnScreen(true);
                else if (seen < full * HOLD_BELOW) setOnScreen(false);
            },
            { threshold: STEPS, rootMargin: HEADER_MARGIN },
        );
        observer.observe(el);
        return () => observer.disconnect();
    }, [ref]);

    return onScreen;
}

/**
 * Plays a scene once, the first time it comes on screen, and holds it while it is off
 * screen, so scenes further down the page cost nothing until the visitor reaches them.
 * Once the card is built it stays put until the page is reloaded.
 */
export function InViewScene({ name, className }: { name: InViewSceneName; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const onScreen = useSceneOnScreen(ref);
    const Scene = SCENES[name];
    // A currency found after first paint changes the sample amounts; start the scene afresh.
    const { code } = useLandingCurrency();

    return (
        <div ref={ref} className={className}>
            <Scene
                key={code}
                active={onScreen}
                paused={false}
                className="rounded-card block-full inline-full"
            />
        </div>
    );
}
