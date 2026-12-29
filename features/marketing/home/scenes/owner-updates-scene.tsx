"use client";

import { cn } from "@/lib/utils";

import { PhoneCall } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { type SceneProps, SceneStage, SceneToast } from "./scene-stage";
import { appear, at, CLEAR, LOOP, type SceneAnimate, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

/** The owner asks the same thing three times, then calls. `at` is when each line lands. */
const MESSAGES = [
    { key: "ask-1", text: "Any news on the flat?", when: "Mon", at: 0.04 },
    { key: "ask-2", text: "Did anyone come to see it?", when: "Wed", at: 0.17 },
    { key: "ask-3", text: "Any update?", when: "Fri", at: 0.3 },
    { key: "missed", text: "Missed call", when: "Today", at: 0.45 },
] as const;

const LAND = 0.06;

function build(animate: SceneAnimate) {
    // The unread counter in the corner ticks up as each line lands.
    const counts = MESSAGES.map(({ at: from }, i) => {
        const to = MESSAGES[i + 1]?.at ?? CLEAR[0];
        return animate(
            at(`count-${i}`),
            { opacity: [0, 0, 1, 1, 0, 0] },
            { ...LOOP, times: [0, from, from + 0.03, to, to + 0.03, 1], ease: "linear" },
        );
    });

    return [
        ...MESSAGES.flatMap(({ key, at: from }) =>
            appear(animate, key, [from, from + LAND], undefined, { y: 10 }),
        ),
        ...counts,
        ...appear(animate, "toast", [0.6, 0.66], undefined, { y: 10, scale: 0.94 }),
    ];
}

/**
 * "Owner updates": the owner asks for news again and again while the unread count
 * climbs, then a card shows them calling once more.
 */
export function OwnerUpdatesScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the full thread.
    const shown = reduceMotion ? { opacity: 1 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} className={className}>
            <div className={styles.panel}>
                <div className={styles.head}>
                    <UserAvatar name="Owner" size="2xs" framed={false} />
                    <span className={styles.headTitle}>Owner</span>
                    <span className={styles.swap}>
                        {MESSAGES.map(({ key }, i) => (
                            <span
                                key={key}
                                data-scene={`count-${i}`}
                                className={cn(styles.count, styles.swapHidden)}
                                style={
                                    reduceMotion && i === MESSAGES.length - 1
                                        ? { opacity: 1 }
                                        : undefined
                                }
                            >
                                {i + 1}
                            </span>
                        ))}
                    </span>
                    <span className={styles.headMeta}>Greenview flat</span>
                </div>

                <div className={styles.thread}>
                    {MESSAGES.map(({ key, text, when }) => (
                        <div key={key} data-scene={key} className={styles.hiddenSlot} style={shown}>
                            <div data-scene={`${key}-move`} className={styles.msg}>
                                <span
                                    className={cn(
                                        styles.bubble,
                                        key === "missed" && styles.bubbleMissed,
                                    )}
                                >
                                    {key === "missed" && <PhoneCall stroke={2} />}
                                    {text}
                                </span>
                                <span className={styles.time}>{when}</span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className={styles.ringing}>
                <SceneToast
                    id="toast"
                    icon={PhoneCall}
                    title="Owner"
                    detail="Calling again…"
                    style={shown}
                />
            </div>
        </SceneStage>
    );
}
