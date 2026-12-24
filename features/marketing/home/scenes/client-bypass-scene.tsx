"use client";

import { useId } from "react";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { AlertTriangle, MapPin, Share2 } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { type SceneProps, SceneStage, SceneToast } from "./scene-stage";
import { appear, at, LOOP, type SceneAnimate, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

const PEOPLE = [
    { key: "client", name: "Priya S.", label: "Client" },
    { key: "you", name: "You", label: "You" },
    { key: "owner", name: "Owner", label: "Owner" },
] as const;

// The listing is shared, its address lights up, the client's line jumps over the broker
// to the owner, and the broker fades back.
const ARC_TIMES = [0, 0.38, 0.54, 0.96, 0.98, 1];
const LEFT_OUT_TIMES = [0, 0.54, 0.6, 0.96, 0.98, 1];

function build(animate: SceneAnimate) {
    return [
        ...appear(animate, "share", [0.04, 0.1], undefined, { y: 8 }),
        ...appear(animate, "address", [0.24, 0.29]),
        // The arc is uncovered left to right: the window slides in while the drawing
        // inside it slides the other way, so the line appears to draw itself.
        animate(
            at("arc-window"),
            { x: ["-100%", "-100%", "0%", "0%", "-100%", "-100%"] },
            { ...LOOP, times: ARC_TIMES, ease: "linear" },
        ),
        animate(
            at("arc"),
            { x: ["100%", "100%", "0%", "0%", "100%", "100%"] },
            { ...LOOP, times: ARC_TIMES, ease: "linear" },
        ),
        animate(
            at("you"),
            { opacity: [1, 1, 0.3, 0.3, 1, 1] },
            { ...LOOP, times: LEFT_OUT_TIMES, ease: "linear" },
        ),
        ...appear(animate, "toast", [0.6, 0.66], undefined, { y: 10, scale: 0.94 }),
    ];
}

/**
 * "Client bypass": a listing is shared with its full address, the client's line arcs
 * straight to the owner over the broker's head, and a card shows the deal closing
 * without the broker.
 */
export function ClientBypassScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);
    const arrowId = useId();

    // With reduced motion the scene is a still of the bypass.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const dimmed = reduceMotion ? { opacity: 0.3 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} className={className}>
            <div className={styles.panel}>
                <div className={styles.head}>
                    <Share2 stroke={2} />
                    <span className={styles.headTitle}>Shared listing</span>
                    <span className={styles.headMeta}>Sent to Priya S.</span>
                </div>

                <div data-scene="share" className={styles.shareSlot} style={shown}>
                    <div data-scene="share-move">
                        <div className={styles.listing}>
                            <span className={styles.thumb}>
                                <AppImage
                                    src="/properties/1.jpg"
                                    alt=""
                                    fill
                                    sizes="96px"
                                    fallbackSrc={null}
                                />
                            </span>
                            <span className={styles.rowText}>
                                <span className={styles.name}>Greenview flat</span>
                                <span className={styles.preview}>2 bed · 1,150 sq ft</span>
                                <span className={styles.address}>
                                    <span
                                        data-scene="address"
                                        className={styles.addressMark}
                                        style={shown}
                                    />
                                    <MapPin stroke={2} />
                                    14 Lake Road, Block B
                                </span>
                            </span>
                        </div>

                        <div className={styles.people}>
                            <span className={styles.route} />
                            <span data-scene="arc-window" className={styles.arcWindow}>
                                <svg
                                    data-scene="arc"
                                    className={styles.arc}
                                    viewBox="0 0 240 34"
                                    fill="none"
                                >
                                    <defs>
                                        <marker
                                            id={arrowId}
                                            viewBox="0 0 8 8"
                                            refX="6"
                                            refY="4"
                                            markerWidth="5"
                                            markerHeight="5"
                                            orient="auto"
                                        >
                                            <path
                                                d="M1 1 L7 4 L1 7"
                                                stroke="currentColor"
                                                strokeWidth="1.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                            />
                                        </marker>
                                    </defs>
                                    <path
                                        d="M42 30 C 80 -2, 160 -2, 198 30"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        markerEnd={`url(#${arrowId})`}
                                    />
                                </svg>
                            </span>

                            {PEOPLE.map(({ key, name, label }) => (
                                <span
                                    key={key}
                                    data-scene={key}
                                    className={styles.person}
                                    style={key === "you" ? dimmed : undefined}
                                >
                                    <UserAvatar name={name} size="xs" />
                                    <span
                                        className={cn(
                                            styles.personLabel,
                                            key === "you" && styles.personLabelYou,
                                        )}
                                    >
                                        {label}
                                    </span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            <SceneToast
                id="toast"
                icon={AlertTriangle}
                title="Deal closed"
                detail="Without you"
                style={shown}
            />
        </SceneStage>
    );
}
