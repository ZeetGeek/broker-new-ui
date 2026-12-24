"use client";

import type { Easing } from "motion/react";

import { Phone, Search } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { type SceneProps, SceneStage, SceneToast } from "./scene-stage";
import { appear, at, GLIDE, LOOP, type SceneAnimate, SWAY, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

type Chat = { name: string; preview: string; time: string; unread?: number };

/** The chat with the number is second from last, so it starts out of sight. */
const CHATS: Chat[] = [
    { name: "Priya S.", preview: "Is the flat still available?", time: "10:42", unread: 2 },
    { name: "Greenview owners", preview: "Photos attached", time: "10:15" },
    { name: "Daniel", preview: "Ok, will confirm tomorrow", time: "09:58", unread: 1 },
    { name: "Site visit group", preview: "Reached the gate", time: "Tue" },
    { name: "Aisha K.", preview: "Please send the brochure", time: "Tue", unread: 4 },
    { name: "Family", preview: "Dinner at 8?", time: "Mon" },
    { name: "Rohan (buyer)", preview: "Call me on 555 0142", time: "" },
    { name: "Builder office", preview: "Price list updated", time: "Sun" },
];

/** The list is drawn twice, so one row is this share of its height. */
const ROW = 100 / (CHATS.length * 2);
const rows = (count: number) => `${-count * ROW}%`;

// Flick, stop, flick, stop on the number, then flick on to where the list began.
const SCROLL_TIMES = [0, 0.06, 0.17, 0.25, 0.36, 0.8, 0.93, 1];
const SCROLL_Y = [rows(0), rows(0), rows(2), rows(2), rows(4), rows(4), rows(8), rows(8)];
const SCROLL_EASE: Easing[] = ["linear", GLIDE, "linear", GLIDE, "linear", SWAY, "linear"];
const FOUND_TIMES = [0, 0.36, 0.42, 0.8, 0.85, 1];

// The fingertip shows for each of the three flicks and travels up with it.
const TOUCH_TIMES = [0, 0.04, 0.06, 0.14, 0.17, 0.23, 0.25, 0.33, 0.36, 0.78, 0.8, 0.9, 0.93, 1];
const TOUCH_SHOWN = [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0];
const TOUCH_Y = [34, 34, 34, -30, -30, 34, 34, -30, -30, 34, 34, -40, -40, 34];

function build(animate: SceneAnimate) {
    return [
        animate(at("list"), { y: SCROLL_Y }, { ...LOOP, times: SCROLL_TIMES, ease: SCROLL_EASE }),
        animate(
            at("found"),
            { opacity: [0, 0, 1, 1, 0, 0] },
            { ...LOOP, times: FOUND_TIMES, ease: "linear" },
        ),
        animate(
            at("chip"),
            { scale: [0.6, 0.6, 1, 1, 0.6, 0.6] },
            { ...LOOP, times: FOUND_TIMES, ease: GLIDE },
        ),
        animate(
            at("touch"),
            { opacity: TOUCH_SHOWN },
            { ...LOOP, times: TOUCH_TIMES, ease: "linear" },
        ),
        animate(at("touch-move"), { y: TOUCH_Y }, { ...LOOP, times: TOUCH_TIMES, ease: GLIDE }),
        ...appear(animate, "toast", [0.52, 0.58], [0.76, 0.8], { y: 10, scale: 0.94 }),
    ];
}

/**
 * "Lost number": a fingertip flicks through a chat list, stops on the one message that
 * holds the client's number, and a card shows the client has already gone elsewhere.
 * The list is drawn twice so the loop has no seam.
 */
export function LostNumberScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still: the list resting on the found number.
    const still = reduceMotion ? { transform: `translateY(${rows(4)})` } : undefined;
    const shown = reduceMotion ? { opacity: 1 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} className={className}>
            <div className={styles.panel}>
                <div className={styles.search}>
                    <Search stroke={2} />
                    Search chats
                </div>
                <div className={styles.viewport}>
                    <span className={styles.focus} />
                    <span data-scene="found" className={styles.found} style={shown}>
                        <span data-scene="chip" className={styles.chip}>
                            <Phone stroke={2} />
                        </span>
                    </span>
                    <div data-scene="list" className={styles.list} style={still}>
                        {[...CHATS, ...CHATS].map(({ name, preview, time, unread }, i) => (
                            <div key={i} className={styles.row}>
                                <UserAvatar name={name} size="xs" framed={false} />
                                <span className={styles.rowText}>
                                    <span className={styles.name}>{name}</span>
                                    <span className={styles.preview}>{preview}</span>
                                </span>
                                <span className={styles.rowEnd}>
                                    <span className={styles.time}>{time}</span>
                                    {unread && <span className={styles.count}>{unread}</span>}
                                </span>
                            </div>
                        ))}
                    </div>
                    <span data-scene="touch" className={styles.touchSlot}>
                        <span data-scene="touch-move" className={styles.touch} />
                    </span>
                </div>
            </div>

            <SceneToast
                id="toast"
                person="Rohan (buyer)"
                title="Rohan (buyer)"
                detail="Went with another broker"
                style={shown}
            />
        </SceneStage>
    );
}
