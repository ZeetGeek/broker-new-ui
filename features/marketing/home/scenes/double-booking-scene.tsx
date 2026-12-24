"use client";

import { cn } from "@/lib/utils";

import { AlertTriangle, CalendarClock } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { type SceneProps, SceneStage, SceneToast } from "./scene-stage";
import { appear, at, LOOP, type SceneAnimate, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

const HOURS = ["3 PM", "4 PM", "5 PM", "6 PM"];

/** An ordinary visit earlier in the day, then two booked for the same hour. */
const VISITS = [
    { key: "early", name: "Aisha K.", place: "3:00 PM · Park Street shop" },
    { key: "first", name: "Priya S.", place: "4:00 PM · Greenview flat" },
    { key: "second", name: "Daniel", place: "4:00 PM · Lake Road villa" },
] as const;

const SLOT_CLASS = {
    early: styles.visitSlotEarly,
    first: undefined,
    second: styles.visitSlotLate,
};

// The day fills in, the second 4 PM visit lands on the first, both turn amber and shake.
const CLASH = [0.4, 0.45] as const;

function build(animate: SceneAnimate) {
    return [
        ...appear(animate, "early", [0.02, 0.08], undefined, { y: 8 }),
        ...appear(animate, "first", [0.1, 0.16], undefined, { y: 8 }),
        // Drops in from above and lands on top of the first visit.
        ...appear(animate, "second", [0.28, 0.36], undefined, { y: -22 }),
        ...appear(animate, "clash-first", CLASH),
        ...appear(animate, "clash-second", CLASH),
        animate(
            at("second-shake"),
            { x: [0, 0, -4, 4, -3, 2, 0, 0] },
            { ...LOOP, times: [0, 0.4, 0.42, 0.44, 0.46, 0.48, 0.5, 1], ease: "linear" },
        ),
        ...appear(animate, "alert", CLASH, undefined, { scale: 0.6 }),
        ...appear(animate, "toast", [0.6, 0.66], undefined, { y: 10, scale: 0.94 }),
    ];
}

/**
 * "Double booking": a day plan fills in, a second site visit lands on an hour that is
 * already taken, and a card shows the client left waiting.
 */
export function DoubleBookingScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the clash.
    const shown = reduceMotion ? { opacity: 1 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} className={className}>
            <div className={styles.panel}>
                <div className={styles.head}>
                    <CalendarClock stroke={2} />
                    <span className={styles.headTitle}>Today</span>
                    <span className={styles.headMeta}>3 site visits</span>
                </div>

                <div className={styles.day}>
                    {HOURS.map((hour) => (
                        <div key={hour} className={styles.hour}>
                            <span className={styles.hourLabel}>{hour}</span>
                            <span className={styles.hourLine} />
                        </div>
                    ))}

                    {VISITS.map(({ key, name, place }) => (
                        <div
                            key={key}
                            data-scene={key}
                            className={cn(styles.visitSlot, SLOT_CLASS[key])}
                            style={shown}
                        >
                            <div data-scene={`${key}-move`}>
                                <div
                                    data-scene={`${key}-shake`}
                                    className={cn(
                                        styles.visit,
                                        key === "early" && styles.visitCalm,
                                    )}
                                >
                                    {key !== "early" && (
                                        <span
                                            data-scene={`clash-${key}`}
                                            className={styles.clash}
                                            style={shown}
                                        />
                                    )}
                                    <UserAvatar name={name} size="2xs" framed={false} />
                                    <span className={styles.rowText}>
                                        <span className={styles.name}>{name}</span>
                                        <span className={styles.preview}>{place}</span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}

                    <span data-scene="alert" className={styles.alertSlot} style={shown}>
                        <span data-scene="alert-move" className={styles.alert}>
                            <AlertTriangle stroke={2} />
                            Same time
                        </span>
                    </span>
                </div>
            </div>

            <SceneToast
                id="toast"
                person="Daniel"
                title="Daniel"
                detail="Waiting at the gate"
                style={shown}
            />
        </SceneStage>
    );
}
