"use client";

import { type CSSProperties, type ReactNode, type Ref, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

import type { AppIcon } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { samplePhoto } from "./sample-people";

import styles from "./scene.module.css";

/** Size the scenes are drawn at. Must match `.canvas` in `scene.module.css`. */
const CANVAS = { inline: 440, block: 330 };

/**
 * The part of the canvas that must stay in view when the slot is narrower than the
 * canvas: the card alone, or the card with the small card floating off its corner.
 * `inline` is its width and `end` its right edge, both in canvas px.
 */
const FOCUS = {
    card: { inline: 284, end: 362 },
    cardAndToast: { inline: 344, end: 430 },
};

/**
 * Largest zoom on a wide slot. Covering a desktop slot would blow the card up to about
 * 1.4x, so the text read bigger than the page copy beside it; past this the card stays
 * put and the green stage shows around it.
 */
const MAX_SCALE = 1.22;

/** What every scene receives from the slide that shows it. */
export type SceneProps = {
    /** The slide is the one on screen. The loop restarts each time this turns on. */
    active: boolean;
    /** Hold the loop where it is (hover, or scrolled out of view). */
    paused: boolean;
    className?: string;
};

type SceneStageProps = {
    playing: boolean;
    /** Goes on the canvas, so a scene can animate everything drawn on it. */
    canvasRef?: Ref<HTMLDivElement>;
    /** What to keep in view on a narrow slot. Scenes with a floating card need both. */
    focus?: keyof typeof FOCUS;
    className?: string;
    children: ReactNode;
};

/**
 * The backdrop every scene sits on: a green gradient with slow drifting light and film
 * grain. Children are drawn on a fixed canvas that scales to cover the slot, so a scene
 * looks the same at any size. A slot taller than the canvas zooms in on the card, which
 * is how phones get a card big enough to read.
 */
export function SceneStage({
    playing,
    canvasRef,
    focus = "cardAndToast",
    className,
    children,
}: SceneStageProps) {
    const ref = useRef<HTMLDivElement>(null);
    const [fit, setFit] = useState({ scale: 1, shift: 0 });

    useEffect(() => {
        const el = ref.current;
        if (!el) return;
        const observer = new ResizeObserver(([entry]) => {
            const { width, height } = entry.contentRect;
            if (!width || !height) return;
            const { inline, end } = FOCUS[focus];
            // Cover the slot, but never zoom so far that the card is cut off or oversized.
            const cover = Math.max(width / CANVAS.inline, height / CANVAS.block);
            const scale = Math.min(cover, width / inline, MAX_SCALE);
            // If the right edge of the focus area would fall outside, slide the canvas left.
            const visibleEnd = CANVAS.inline / 2 + width / scale / 2;
            setFit({ scale, shift: Math.max(0, end - visibleEnd) * scale });
        });
        observer.observe(el);
        return () => observer.disconnect();
    }, [focus]);

    return (
        <div
            ref={ref}
            aria-hidden="true"
            data-playing={playing}
            className={cn(styles.stage, className)}
        >
            <span className={cn(styles.glow, styles.glowDeep)} />
            <span className={cn(styles.glow, styles.glowMid)} />
            <span className={cn(styles.glow, styles.glowLime)} />
            <span className={styles.grain} />
            <div
                ref={canvasRef}
                className={styles.canvas}
                style={
                    {
                        "--scene-scale": fit.scale,
                        "--scene-shift": `${fit.shift}px`,
                    } as CSSProperties
                }
            >
                {children}
            </div>
        </div>
    );
}

type SceneToastProps = {
    /** Name used in `data-scene`, so the scene can animate it (`<id>` and `<id>-move`). */
    id: string;
    title: string;
    detail: string;
    /** Shows this person's avatar. Leave out to show `icon` instead. */
    person?: string;
    icon?: AppIcon;
    /** `alert` (amber) for what a slip cost; `good` (green) for what the app did. */
    tone?: "alert" | "good";
    style?: CSSProperties;
};

/**
 * The small card that floats over the corner of the panel: what the slip cost the
 * broker, or what the app just did for them. Every scene finishes on one.
 */
export function SceneToast({
    id,
    title,
    detail,
    person,
    icon: Icon,
    tone = "alert",
    style,
}: SceneToastProps) {
    return (
        <div data-scene={id} className={styles.toastSlot} style={style}>
            <div data-scene={`${id}-move`} className={styles.toast}>
                {person ? (
                    <UserAvatar
                        name={person}
                        imageUrl={samplePhoto(person)}
                        size="xs"
                        framed={false}
                    />
                ) : (
                    Icon && (
                        <span
                            className={cn(
                                styles.toastIcon,
                                tone === "good" && styles.toastIconGood,
                            )}
                        >
                            <Icon stroke={2} />
                        </span>
                    )
                )}
                <span className={styles.rowText}>
                    <span className={styles.name}>{title}</span>
                    <span className={styles.preview}>{detail}</span>
                </span>
            </div>
        </div>
    );
}
