"use client";

import { cn } from "@/lib/utils";

import { type AppIcon, Clock, MapPin, Users } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { type SceneProps, SceneStage, SceneToast } from "./scene-stage";
import { appear, at, CLEAR, GLIDE, LOOP, type SceneAnimate, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

/** The day as it passes, shown in the corner of the card. */
const CLOCK = ["10:00 AM", "1:30 PM", "5:00 PM", "9:00 PM"];

/** Things that land on top of the promised call. The first one listed arrives first. */
const BUSY: { key: string; icon: AppIcon; title: string; detail: string; when: string }[] = [
    {
        key: "busy-1",
        icon: MapPin,
        title: "Site visit",
        detail: "Lake Road villa",
        when: "1:30 PM",
    },
    {
        key: "busy-2",
        icon: Users,
        title: "Owner meeting",
        detail: "Greenview flat",
        when: "5:00 PM",
    },
];

/** One row is this far below the one above it (row height plus gap, canvas units). */
const STEP = 50;

// Moments in the loop: the call is promised, two jobs push it down, the day ends.
const PROMISE = [0.04, 0.1] as const;
const PUSH_1 = [0.2, 0.28] as const;
const PUSH_2 = [0.38, 0.46] as const;
const MISSED = [0.56, 0.61] as const;

function build(animate: SceneAnimate) {
    const slide = (target: string, y: number[], times: number[]) =>
        animate(at(target), { y }, { ...LOOP, times, ease: GLIDE });

    // Each clock reading fades in at its moment and out at the next one.
    const ticks = [0, PUSH_1[0], PUSH_2[0], MISSED[0], CLEAR[1]];
    const clock = CLOCK.map((_, i) => {
        const from = ticks[i];
        const to = ticks[i + 1];
        const first = i === 0;
        return animate(
            at(`clock-${i}`),
            { opacity: first ? [1, 1, 0, 0, 1] : [0, 0, 1, 1, 0, 0] },
            {
                ...LOOP,
                times: first
                    ? [0, to, to + 0.03, CLEAR[1], 1]
                    : [0, from, from + 0.03, to, to + 0.03, 1],
                ease: "linear",
            },
        );
    });

    return [
        ...appear(animate, "promise", PROMISE),
        slide(
            "promise-slide",
            [0, 0, STEP, STEP, STEP * 2, STEP * 2],
            [0, ...PUSH_1, ...PUSH_2, 1],
        ),
        ...appear(animate, "busy-1", [PUSH_1[0], PUSH_1[0] + 0.06]),
        slide("busy-1-slide", [-12, -12, 0, 0, STEP, STEP], [0, ...PUSH_1, ...PUSH_2, 1]),
        ...appear(animate, "busy-2", [PUSH_2[0], PUSH_2[0] + 0.06]),
        slide("busy-2-slide", [-12, -12, 0, 0], [0, ...PUSH_2, 1]),
        ...appear(animate, "missed", MISSED),
        ...appear(animate, "missed-label", MISSED),
        animate(
            at("due-label"),
            { opacity: [1, 1, 0, 0, 1, 1] },
            { ...LOOP, times: [0, MISSED[0], MISSED[0] + 0.03, CLEAR[1], 0.98, 1], ease: "linear" },
        ),
        ...clock,
        ...appear(animate, "toast", [0.68, 0.74], undefined, { y: 10, scale: 0.94 }),
    ];
}

/**
 * "Missed follow-up": a promised call back sits at the top of the day, other jobs land
 * on top of it and push it down, by night it is marked missed, and a card shows the
 * client has gone elsewhere.
 */
export function MissedFollowUpScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the end of the day.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const hidden = reduceMotion ? { opacity: 0 } : undefined;
    const settled = (rowsDown: number) =>
        reduceMotion ? { transform: `translateY(${rowsDown * STEP}px)` } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} className={className}>
            <div className={styles.panel}>
                <div className={styles.head}>
                    <Clock stroke={2} />
                    <span className={styles.headTitle}>Today</span>
                    <span className={cn(styles.headMeta, styles.swap)}>
                        {CLOCK.map((time, i) => (
                            <span
                                key={time}
                                data-scene={`clock-${i}`}
                                className={cn(i > 0 && styles.swapHidden)}
                                style={
                                    reduceMotion
                                        ? { opacity: i === CLOCK.length - 1 ? 1 : 0 }
                                        : undefined
                                }
                            >
                                {time}
                            </span>
                        ))}
                    </span>
                </div>

                <div className={styles.stack}>
                    <div data-scene="promise" className={styles.taskSlot} style={shown}>
                        <div
                            data-scene="promise-slide"
                            className={cn(styles.task, styles.taskPromise)}
                            style={settled(2)}
                        >
                            <span data-scene="missed" className={styles.clash} style={shown} />
                            <UserAvatar name="Priya S." size="xs" framed={false} />
                            <span className={styles.rowText}>
                                <span className={styles.name}>Call back Priya S.</span>
                                <span className={styles.preview}>Promised this morning</span>
                            </span>
                            <span className={cn(styles.time, styles.swap)}>
                                <span data-scene="due-label" style={hidden}>
                                    Today
                                </span>
                                <span
                                    data-scene="missed-label"
                                    className={cn(styles.swapHidden, styles.missedLabel)}
                                    style={shown}
                                >
                                    Missed
                                </span>
                            </span>
                        </div>
                    </div>

                    {BUSY.map(({ key, icon: Icon, title, detail, when }, i) => (
                        <div key={key} data-scene={key} className={styles.taskSlot} style={shown}>
                            <div
                                data-scene={`${key}-slide`}
                                className={styles.task}
                                style={settled(BUSY.length - 1 - i)}
                            >
                                <span className={styles.taskIcon}>
                                    <Icon stroke={2} />
                                </span>
                                <span className={styles.rowText}>
                                    <span className={styles.name}>{title}</span>
                                    <span className={styles.preview}>{detail}</span>
                                </span>
                                <span className={styles.time}>{when}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <SceneToast
                id="toast"
                person="Priya S."
                title="Priya S."
                detail="Chose another broker"
                style={shown}
            />
        </SceneStage>
    );
}
