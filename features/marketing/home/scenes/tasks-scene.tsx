"use client";

import { cn } from "@/lib/utils";

import { Calendar, CallIcon, Clock, ListChecks, MapPin, Plus } from "@/components/shared/icons";

import { type SceneProps, SceneStage } from "./scene-stage";
import {
    appear,
    at,
    CLEAR,
    GLIDE,
    LOOP,
    type SceneAnimate,
    type Span,
    tap,
    useSceneLoop,
} from "./use-scene-loop";

import styles from "./scene.module.css";

/** The working week. `dots` is how many tasks each day already holds. */
const WEEK = [
    { day: "Mon", date: 12, dots: 1 },
    { day: "Tue", date: 13, dots: 2, today: true },
    { day: "Wed", date: 14, dots: 1, target: true },
    { day: "Thu", date: 15, dots: 0 },
    { day: "Fri", date: 16, dots: 1 },
];

// The line is typed, "tomorrow" and "5pm" are understood as it goes, the plus is
// tapped, and the task lands on Wednesday at 5:00 PM.
const TYPING: Span = [0.12, 0.36];
const SEES_DAY: Span = [0.29, 0.33];
const SEES_TIME: Span = [0.37, 0.41];
const SEND = 0.5;
/** Time an empty chip takes to fade before its filled-in twin arrives. */
const CHIP_STEP = 0.015;
/** Typed text and its chips leave once the task is sent. */
const SENT_OUT: Span = [SEND + 0.01, SEND + 0.05];

/** Width of a scene part in canvas px, or 0 if it is missing. */
function widthOf(root: HTMLElement, target: string) {
    return root.querySelector<HTMLElement>(at(target))?.offsetWidth ?? 0;
}

function build(animate: SceneAnimate, root: HTMLDivElement) {
    // Each chip is only as wide as its words, so "Tomorrow" is wider than the empty
    // "Day" chip it replaces. The time chip slides along by the difference.
    const grown = widthOf(root, "chip-day-move") - widthOf(root, "idle-day");
    const typeTimes = [0, ...TYPING, 0.96, 0.98, 1];
    // An empty chip steps aside while its filled-in twin is showing. They share a spot,
    // so one leaves before the other arrives: a crossfade would print both words at once.
    const idle = (target: string, seen: Span) =>
        animate(
            at(target),
            { opacity: [1, 1, 0, 0, 1, 1] },
            {
                ...LOOP,
                times: [0, seen[0], seen[0] + CHIP_STEP, SENT_OUT[1], SENT_OUT[1] + CHIP_STEP, 1],
                ease: "linear",
            },
        );
    /** When the filled-in chip comes in: right after its empty twin has gone. */
    const filled = (seen: Span): Span => [seen[0] + CHIP_STEP, seen[1]];
    return [
        ...appear(animate, "composer", [0.03, 0.08], undefined, { y: 6 }),
        ...appear(animate, "week", [0.05, 0.11], undefined, { y: 6 }),
        ...appear(animate, "day-label", [0.08, 0.13]),
        ...appear(animate, "existing", [0.09, 0.15], undefined, { y: 6 }),
        ...appear(animate, "chips", [0.04, 0.09]),
        ...appear(animate, "free", [0.11, 0.17], [SEND + 0.02, SEND + 0.06]),

        // Typing: the window uncovers the line left to right, with the caret on its edge.
        ...appear(animate, "typed", [TYPING[0] - 0.01, TYPING[0]], SENT_OUT),
        animate(
            at("placeholder"),
            { opacity: [1, 1, 0, 0, 1, 1] },
            {
                ...LOOP,
                times: [0, TYPING[0] - 0.01, TYPING[0], SENT_OUT[0], SENT_OUT[1], 1],
                ease: "linear",
            },
        ),
        animate(
            at("type-window"),
            { x: ["-100%", "-100%", "0%", "0%", "-100%", "-100%"] },
            { ...LOOP, times: typeTimes, ease: "linear" },
        ),
        animate(
            at("type-text"),
            { x: ["100%", "100%", "0%", "0%", "100%", "100%"] },
            { ...LOOP, times: typeTimes, ease: "linear" },
        ),

        // The day and the time are picked out of the sentence.
        ...appear(animate, "mark-day", SEES_DAY, SENT_OUT),
        ...appear(animate, "chip-day", filled(SEES_DAY), SENT_OUT, { scale: 0.8 }),
        idle("idle-day", SEES_DAY),
        animate(
            at("time-shift"),
            { x: [0, 0, grown, grown, 0, 0] },
            { ...LOOP, times: [0, ...SEES_DAY, ...SENT_OUT, 1], ease: GLIDE },
        ),
        ...appear(animate, "target-day", SEES_DAY),
        ...appear(animate, "mark-time", SEES_TIME, SENT_OUT),
        ...appear(animate, "chip-time", filled(SEES_TIME), SENT_OUT, { scale: 0.8 }),
        idle("idle-time", SEES_TIME),

        // Sent: the task drops into Wednesday and the day gains a dot.
        ...tap(animate, "send-tap", "send-press", SEND),
        ...appear(animate, "landed", [SEND + 0.04, SEND + 0.1], CLEAR, { y: -10 }),
        ...appear(animate, "new-dot", [SEND + 0.08, SEND + 0.12], CLEAR, { scale: 0.2 }),
    ];
}

/**
 * "Tasks": "Call Maria tomorrow at 5pm" is typed in plain words, the day and the time
 * are picked out as it goes, and on send the task lands on Wednesday at 5:00 PM.
 */
export function TasksScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the task in place.
    const shown = reduceMotion ? { opacity: 1 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} focus="card" className={className}>
            <div className={cn(styles.panel, styles.panelWhole)}>
                <div className={styles.head}>
                    <ListChecks stroke={2} />
                    <span className={styles.headTitle}>Tasks</span>
                    <span className={styles.headMeta}>This week</span>
                </div>

                <div data-scene="composer" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="composer-move" className={styles.composer}>
                        <span className={cn(styles.swap, styles.swapStart, styles.composerText)}>
                            <span data-scene="placeholder" className={styles.placeholder}>
                                Add a task…
                            </span>
                            <span data-scene="typed" className={styles.swapHidden}>
                                <span data-scene="type-window" className={styles.typeWindow}>
                                    <span data-scene="type-text" className={styles.typeText}>
                                        Call Maria{" "}
                                        <span className={styles.word}>
                                            <span
                                                data-scene="mark-day"
                                                className={styles.wordMark}
                                            />
                                            tomorrow
                                        </span>{" "}
                                        at{" "}
                                        <span className={styles.word}>
                                            <span
                                                data-scene="mark-time"
                                                className={styles.wordMark}
                                            />
                                            5pm
                                        </span>
                                    </span>
                                    <span className={styles.caret} />
                                </span>
                            </span>
                        </span>
                        <span data-scene="send-press" className={styles.addBtn}>
                            <Plus stroke={2.5} />
                            <span data-scene="send-tap" className={styles.tapSlot}>
                                <span data-scene="send-tap-press" className={styles.touch} />
                            </span>
                        </span>
                    </div>
                </div>

                {/* The day and time chips sit empty until the sentence fills them in. */}
                <div
                    data-scene="chips"
                    className={cn(styles.parsedRow, styles.hiddenSlot)}
                    style={shown}
                >
                    <span className={styles.chipSlot}>
                        {reduceMotion ? null : (
                            <span
                                data-scene="idle-day"
                                className={cn(styles.parsed, styles.parsedIdle)}
                            >
                                <Calendar stroke={2} />
                                Day
                            </span>
                        )}
                        <span
                            data-scene="chip-day"
                            className={reduceMotion ? undefined : styles.chipOver}
                        >
                            <span data-scene="chip-day-move" className={styles.parsed}>
                                <Calendar stroke={2} />
                                Tomorrow
                            </span>
                        </span>
                    </span>
                    <span data-scene="time-shift" className={styles.chipSlot}>
                        {reduceMotion ? null : (
                            <span
                                data-scene="idle-time"
                                className={cn(styles.parsed, styles.parsedIdle)}
                            >
                                <Clock stroke={2} />
                                Time
                            </span>
                        )}
                        <span
                            data-scene="chip-time"
                            className={reduceMotion ? undefined : styles.chipOver}
                        >
                            <span data-scene="chip-time-move" className={styles.parsed}>
                                <Clock stroke={2} />
                                5:00 PM
                            </span>
                        </span>
                    </span>
                </div>

                <div data-scene="week" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="week-move" className={styles.week}>
                        {WEEK.map(({ day, date, dots, today, target }) => (
                            <span
                                key={day}
                                className={cn(styles.dayTile, today && styles.dayToday)}
                            >
                                {target && (
                                    <span
                                        data-scene="target-day"
                                        className={styles.goodWashSoft}
                                        style={shown}
                                    />
                                )}
                                <span className={styles.dayName}>{today ? "Today" : day}</span>
                                <span className={styles.dayDate}>{date}</span>
                                <span className={styles.dayDots}>
                                    {Array.from({ length: dots }, (_, i) => (
                                        <span key={i} className={styles.dayDot} />
                                    ))}
                                    {target && (
                                        <span
                                            data-scene="new-dot"
                                            className={styles.hiddenSlot}
                                            style={shown}
                                        >
                                            <span
                                                data-scene="new-dot-move"
                                                className={styles.dayDot}
                                            />
                                        </span>
                                    )}
                                </span>
                            </span>
                        ))}
                    </div>
                </div>

                <span
                    data-scene="day-label"
                    className={cn(styles.slotsLabel, styles.hiddenSlot)}
                    style={shown}
                >
                    Wednesday 14
                </span>
                <div className={styles.dayList}>
                    <div data-scene="existing" className={styles.hiddenSlot} style={shown}>
                        <div data-scene="existing-move" className={styles.task}>
                            <span className={styles.taskIcon}>
                                <MapPin stroke={2} />
                            </span>
                            <span className={styles.rowText}>
                                <span className={styles.name}>Site visit</span>
                            </span>
                            <span className={styles.time}>11:00 AM</span>
                        </div>
                    </div>
                    {/* The 5:00 PM slot: empty until the task lands in it. */}
                    <div className={styles.landing}>
                        <div data-scene="free" className={styles.hiddenSlot}>
                            <div className={cn(styles.task, styles.taskFree)}>
                                <span className={styles.rowText}>
                                    <span className={styles.preview}>Nothing planned yet</span>
                                </span>
                                <span className={styles.time}>5:00 PM</span>
                            </div>
                        </div>
                        <div data-scene="landed" className={styles.hiddenSlot} style={shown}>
                            <div
                                data-scene="landed-move"
                                className={cn(styles.task, styles.taskNew)}
                            >
                                <span className={styles.taskIcon}>
                                    <CallIcon stroke={2} />
                                </span>
                                <span className={styles.rowText}>
                                    <span className={styles.name}>Call Maria</span>
                                </span>
                                <span className={styles.time}>5:00 PM</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SceneStage>
    );
}
