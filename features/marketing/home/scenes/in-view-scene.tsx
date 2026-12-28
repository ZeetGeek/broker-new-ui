"use client";

import { type ComponentType, useRef } from "react";

import { useInView } from "motion/react";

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

/**
 * Plays a scene while it is on screen and holds it while it is not, so scenes further
 * down the page cost nothing until the visitor reaches them.
 */
export function InViewScene({ name, className }: { name: InViewSceneName; className?: string }) {
    const ref = useRef<HTMLDivElement>(null);
    const inView = useInView(ref, { amount: 0.4 });
    const Scene = SCENES[name];
    // A currency found after first paint changes the sample amounts; start the scene afresh.
    const { code } = useLandingCurrency();

    return (
        <div ref={ref} className={className}>
            <Scene
                key={code}
                active={inView}
                paused={false}
                className="rounded-card block-full inline-full"
            />
        </div>
    );
}
