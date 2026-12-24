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
 * Runs a scene's looping animations. `build` starts every animation (each one `LOOP_S`
 * long, so they stay in step) and returns their controls. The loop restarts whenever the
 * slide comes on screen and holds while it is paused.
 *
 * `build` must be a stable function (declare it outside the component).
 */
export function useSceneLoop<T extends Element>(
    active: boolean,
    paused: boolean,
    build: (animate: SceneAnimate) => AnimationPlaybackControls[],
) {
    const reduceMotion = useReducedMotion();
    const [scope, animate] = useAnimate<T>();
    const controls = useRef<AnimationPlaybackControls[]>([]);
    const playing = active && !paused && !reduceMotion;

    useEffect(() => {
        if (reduceMotion) return;
        const all = build(animate);
        all.forEach((control) => control.pause());
        controls.current = all;
        return () => {
            all.forEach((control) => control.stop());
            controls.current = [];
        };
    }, [animate, build, reduceMotion]);

    // Start from the top whenever the slide comes on screen.
    useEffect(() => {
        if (!active) return;
        controls.current.forEach((control) => {
            control.time = 0;
        });
    }, [active]);

    useEffect(() => {
        controls.current.forEach((control) => (playing ? control.play() : control.pause()));
    }, [playing]);

    return { scope, playing, reduceMotion: Boolean(reduceMotion) };
}
