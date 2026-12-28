"use client";

import { useEffect, useRef } from "react";

import {
    type AnimationPlaybackControls,
    type Easing,
    useAnimate,
    useReducedMotion,
} from "motion/react";

import { ease } from "@/lib/motion/tokens";

/** One full loop. Matches the slide timer, so the scene and the slide turn together. */
export const LOOP_S = 7;

/** Options every looping keyframe animation shares. */
export const LOOP = { duration: LOOP_S, repeat: Infinity } as const;

/** How often the parts of a scene are pulled back into step, and how far apart they may get. */
const SYNC_EVERY_MS = 250;
const SYNC_TOLERANCE_S = 0.04;

/** Eases as plain arrays, the shape Motion's `animate()` wants. */
export const GLIDE: Easing = [...ease.smoothOut];
export const SWAY: Easing = [...ease.inOut];

export type SceneAnimate = ReturnType<typeof useAnimate>[1];

/** Selector for a scene part marked with `data-scene`. */
export const at = (target: string) => `[data-scene='${target}']`;

/** A start and end moment in the loop, each from 0 to 1. */
export type Span = readonly [number, number];

/** When most scenes wipe the card clean before the loop restarts. */
export const CLEAR: Span = [0.91, 0.96];

/**
 * Fades a part in over `enter` and out over `leave`. With `from`, the part's
 * `<target>-move` child also travels in from that offset or size.
 */
export function appear(
    animate: SceneAnimate,
    target: string,
    enter: Span,
    leave: Span = CLEAR,
    from?: { y?: number; scale?: number },
) {
    const times = [0, enter[0], enter[1], leave[0], leave[1], 1];
    const controls = [
        animate(at(target), { opacity: [0, 0, 1, 1, 0, 0] }, { ...LOOP, times, ease: "linear" }),
    ];
    if (from) {
        const { y = 0, scale = 1 } = from;
        controls.push(
            animate(
                at(`${target}-move`),
                { y: [y, y, 0, 0, 0, y], scale: [scale, scale, 1, 1, 1, scale] },
                { ...LOOP, times, ease: GLIDE },
            ),
        );
    }
    return controls;
}

/**
 * A fingertip tap at moment `when`: the `<target>` dot fades in, presses and fades out,
 * and the `<pressed>` element dips under it.
 */
export function tap(animate: SceneAnimate, target: string, pressed: string, when: number) {
    return [
        ...appear(animate, target, [when - 0.08, when - 0.04], [when + 0.04, when + 0.08]),
        animate(
            at(`${target}-press`),
            { scale: [1, 1, 0.75, 1, 1] },
            { ...LOOP, times: [0, when - 0.02, when, when + 0.03, 1], ease: GLIDE },
        ),
        animate(
            at(pressed),
            { scale: [1, 1, 0.95, 1, 1] },
            { ...LOOP, times: [0, when - 0.02, when, when + 0.04, 1], ease: GLIDE },
        ),
    ];
}

/**
 * Swaps one label for another at moment `when`: `<from>` fades out, then `<to>` fades in,
 * then they swap back as the loop restarts.
 */
export function swap(animate: SceneAnimate, from: string, to: string, when: number) {
    // One label leaves before the other arrives: they share a spot, so a crossfade
    // would print both on top of each other.
    return [
        animate(
            at(from),
            { opacity: [1, 1, 0, 0, 1, 1] },
            { ...LOOP, times: [0, when, when + 0.025, 0.955, 0.98, 1], ease: "linear" },
        ),
        ...appear(animate, to, [when + 0.025, when + 0.05], [0.93, 0.955]),
    ];
}

/**
 * Runs a scene's looping animations. `build` starts every animation (each one `LOOP_S`
 * long, so they stay in step) and returns their controls. It is also handed the scene's
 * root element, for the rare scene that has to measure a part first. The loop restarts whenever the
 * slide comes on screen and holds while it is paused.
 *
 * `build` must be a stable function (declare it outside the component).
 */
export function useSceneLoop<T extends Element>(
    active: boolean,
    paused: boolean,
    build: (animate: SceneAnimate, root: T) => AnimationPlaybackControls[],
) {
    const reduceMotion = useReducedMotion();
    const [scope, animate] = useAnimate<T>();
    const controls = useRef<AnimationPlaybackControls[]>([]);
    const playing = active && !paused && !reduceMotion;

    useEffect(() => {
        if (reduceMotion) return;
        const all = build(animate, scope.current);
        all.forEach((control) => control.pause());
        controls.current = all;
        return () => {
            all.forEach((control) => control.stop());
            controls.current = [];
        };
    }, [animate, build, reduceMotion, scope]);

    // Loop time when the scene was last held, so play resumes where it stopped.
    const heldAt = useRef(0);

    // Start from the top whenever the slide comes on screen.
    useEffect(() => {
        if (!active) return;
        heldAt.current = 0;
        controls.current.forEach((control) => {
            control.time = 0;
        });
    }, [active]);

    useEffect(() => {
        controls.current.forEach((control) => (playing ? control.play() : control.pause()));
        if (!playing) return;

        // Fades run on the browser's compositor clock, but slides and presses (x, y,
        // scale) run on Motion's frame loop, which slows down when frames drop on a busy
        // phone. Left alone, a tab pill drifts away from the card it belongs to within a
        // loop or two. One wall clock keeps every part in step.
        const startedAt = performance.now() - heldAt.current * 1000;
        const sync = () => {
            const now = (performance.now() - startedAt) / 1000;
            controls.current.forEach((control) => {
                const drift = Math.abs((((control.time - now) % LOOP_S) + LOOP_S) % LOOP_S);
                if (Math.min(drift, LOOP_S - drift) > SYNC_TOLERANCE_S) control.time = now;
            });
        };
        const id = window.setInterval(sync, SYNC_EVERY_MS);
        return () => {
            window.clearInterval(id);
            heldAt.current = (performance.now() - startedAt) / 1000;
        };
    }, [playing]);

    return { scope, playing, reduceMotion: Boolean(reduceMotion) };
}
