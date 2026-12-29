"use client";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { Bell, CalendarClock, Check } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { samplePhoto } from "./sample-people";
import { SAMPLE_PROPERTIES } from "./sample-properties";
import { type SceneProps, SceneStage } from "./scene-stage";
import {
    appear,
    at,
    CLEAR,
    GLIDE,
    LOOP,
    type SceneAnimate,
    swap,
    tap,
    useSceneLoop,
} from "./use-scene-loop";

import styles from "./scene.module.css";

const DURATIONS = ["30 min", "45 min", "60 min"];

/** Tomorrow's times. Busy ones are shown crossed out and cannot be picked. */
const SLOTS = [
    { time: "10:00 AM" },
    { time: "11:30 AM", busy: true },
    { time: "2:00 PM" },
    { time: "3:30 PM", picked: true },
    { time: "4:15 PM", busy: true },
    { time: "5:30 PM" },
];

// The viewing is set up, 45 minutes is chosen, a free time is tapped, then it is booked.
const LENGTH = [0.2, 0.26] as const;
const PICK = 0.44;
const BOOK = 0.64;

function build(animate: SceneAnimate) {
    return [
        ...appear(animate, "who", [0.03, 0.09], undefined, { y: 8 }),
        ...appear(animate, "length", [0.09, 0.15], undefined, { y: 6 }),
        // The duration pill slides from 30 to 45 minutes.
        animate(
            at("length-pill"),
            { x: ["0%", "0%", "100%", "100%", "0%"] },
            { ...LOOP, times: [0, ...LENGTH, CLEAR[1], 1], ease: GLIDE },
        ),
        ...appear(animate, "times-label", [0.14, 0.19]),
        ...SLOTS.flatMap((_, i) =>
            appear(animate, `slot-${i}`, [0.16 + i * 0.025, 0.21 + i * 0.025], undefined, {
                scale: 0.8,
            }),
        ),
        ...appear(animate, "book", [0.3, 0.36], undefined, { y: 6 }),
        // Tap a free time.
        ...tap(animate, "pick-tap", "pick-press", PICK),
        ...appear(animate, "picked", [PICK, PICK + 0.04]),
        // Tap "Book viewing".
        ...tap(animate, "book-tap", "book-press", BOOK),
        ...appear(animate, "booked", [BOOK, BOOK + 0.04]),
        ...swap(animate, "book-label", "booked-label", BOOK),
        ...swap(animate, "when", "reminder", BOOK + 0.08),
    ];
}

/**
 * "Viewings": the property and client are set, 45 minutes is chosen, a free time is
 * tapped (busy times are crossed out), the viewing is booked and a reminder is set.
 */
export function ViewingsScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the booked viewing.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const hidden = reduceMotion ? { opacity: 0 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} focus="card" className={className}>
            <div className={cn(styles.panel, styles.panelWhole)}>
                <div className={styles.head}>
                    <CalendarClock stroke={2} />
                    <span className={styles.headTitle}>Book a viewing</span>
                    <span className={cn(styles.headMeta, styles.swap)}>
                        <span data-scene="when" style={hidden}>
                            Tomorrow
                        </span>
                        <span
                            data-scene="reminder"
                            className={cn(styles.swapHidden, styles.metaGood)}
                            style={shown}
                        >
                            <Bell stroke={2} />
                            Reminder set
                        </span>
                    </span>
                </div>

                <div data-scene="who" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="who-move" className={styles.task}>
                        <span className={styles.linkThumb}>
                            <AppImage
                                src={SAMPLE_PROPERTIES.viewing.photo}
                                alt=""
                                fill
                                sizes="30px"
                                fallbackSrc={null}
                            />
                        </span>
                        <span className={styles.rowText}>
                            <span className={styles.name}>{SAMPLE_PROPERTIES.viewing.name}</span>
                            <span className={styles.preview}>with Daniel R.</span>
                        </span>
                        <UserAvatar
                            name="Daniel R."
                            imageUrl={samplePhoto("Daniel R.")}
                            size="2xs"
                            framed={false}
                        />
                    </div>
                </div>

                <div data-scene="length" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="length-move" className={cn(styles.tabs, styles.tabsThree)}>
                        <span
                            data-scene="length-pill"
                            className={styles.tabPill}
                            style={reduceMotion ? { transform: "translateX(100%)" } : undefined}
                        />
                        {DURATIONS.map((length) => (
                            <span key={length}>{length}</span>
                        ))}
                    </div>
                </div>

                <span
                    data-scene="times-label"
                    className={cn(styles.slotsLabel, styles.hiddenSlot)}
                    style={shown}
                >
                    Free times tomorrow
                </span>
                <div className={styles.slots}>
                    {SLOTS.map(({ time, busy, picked }, i) => (
                        <div
                            key={time}
                            data-scene={`slot-${i}`}
                            className={styles.hiddenSlot}
                            style={shown}
                        >
                            <div data-scene={`slot-${i}-move`}>
                                <div
                                    data-scene={picked ? "pick-press" : undefined}
                                    className={cn(styles.slot, busy && styles.slotBusy)}
                                >
                                    {picked && (
                                        <span
                                            data-scene="picked"
                                            className={styles.goodWash}
                                            style={shown}
                                        />
                                    )}
                                    <span>{time}</span>
                                    {picked && (
                                        <span data-scene="pick-tap" className={styles.tapSlot}>
                                            <span
                                                data-scene="pick-tap-press"
                                                className={styles.touch}
                                            />
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <div data-scene="book" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="book-move">
                        <div data-scene="book-press" className={styles.cta}>
                            <span data-scene="booked" className={styles.goodWash} style={shown} />
                            <span
                                data-scene="book-label"
                                className={styles.ctaLabel}
                                style={hidden}
                            >
                                Book viewing
                            </span>
                            <span
                                data-scene="booked-label"
                                className={cn(styles.ctaLabel, styles.ctaDone)}
                                style={shown}
                            >
                                <Check stroke={3} />
                                Booked for 3:30 PM
                            </span>
                            <span data-scene="book-tap" className={styles.tapSlot}>
                                <span data-scene="book-tap-press" className={styles.touch} />
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </SceneStage>
    );
}
