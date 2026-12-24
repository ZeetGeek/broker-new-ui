"use client";

import { cn } from "@/lib/utils";

import { Home, MessageCircle, Wallet } from "@/components/shared/icons";

import { type SceneProps, SceneStage, SceneToast } from "./scene-stage";
import { appear, at, LOOP, type SceneAnimate, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

/** Closed deals, each with a guess where the commission should be. */
const DEALS = [
    { key: "deal-1", title: "Greenview flat", detail: "Sold · 12 Mar", guess: "2%?", at: 0.14 },
    {
        key: "deal-2",
        title: "Lake Road villa",
        detail: "Rented · 28 Mar",
        guess: "1 month?",
        at: 0.3,
    },
] as const;

/** When the total gives up and shows a question mark. */
const UNSURE = [0.52, 0.57] as const;

function build(animate: SceneAnimate) {
    return [
        ...appear(animate, "total", [0.03, 0.09], undefined, { y: 8 }),
        ...DEALS.flatMap(({ key, at: from }) => [
            ...appear(animate, key, [from, from + 0.06], undefined, { y: 10 }),
            ...appear(animate, `${key}-guess`, [from + 0.08, from + 0.13], undefined, {
                scale: 0.6,
            }),
        ]),
        // The grey bars give way to a question mark.
        animate(
            at("blank"),
            { opacity: [1, 1, 0, 0, 1, 1] },
            { ...LOOP, times: [0, UNSURE[0], UNSURE[0] + 0.03, 0.96, 0.98, 1], ease: "linear" },
        ),
        ...appear(animate, "unsure", UNSURE),
        ...appear(animate, "question", UNSURE, undefined, { scale: 0.5 }),
        ...appear(animate, "toast", [0.64, 0.7], undefined, { y: 10, scale: 0.94 }),
    ];
}

/**
 * "Unclear earnings": the month's total stays blank, each closed deal gets a guess
 * instead of a figure, the total turns into a question mark, and a card shows the
 * broker asking an old chat what was agreed.
 */
export function UnclearEarningsScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the unanswered total.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const hidden = reduceMotion ? { opacity: 0 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} className={className}>
            <div className={styles.panel}>
                <div className={styles.head}>
                    <Wallet stroke={2} />
                    <span className={styles.headTitle}>This month</span>
                    <span className={styles.headMeta}>2 deals closed</span>
                </div>

                <div data-scene="total" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="total-move" className={styles.total}>
                        <span data-scene="unsure" className={styles.clash} style={shown} />
                        <span className={styles.totalLabel}>Commission earned</span>
                        <span className={cn(styles.swap, styles.swapStart, styles.totalValue)}>
                            <span data-scene="blank" className={styles.blank} style={hidden}>
                                <span />
                                <span />
                            </span>
                            <span data-scene="question" className={styles.swapHidden} style={shown}>
                                <span data-scene="question-move" className={styles.question}>
                                    ?
                                </span>
                            </span>
                        </span>
                    </div>
                </div>

                <div className={styles.deals}>
                    {DEALS.map(({ key, title, detail, guess }) => (
                        <div key={key} data-scene={key} className={styles.hiddenSlot} style={shown}>
                            <div data-scene={`${key}-move`} className={styles.task}>
                                <span className={styles.taskIcon}>
                                    <Home stroke={2} />
                                </span>
                                <span className={styles.rowText}>
                                    <span className={styles.name}>{title}</span>
                                    <span className={styles.preview}>{detail}</span>
                                </span>
                                <span
                                    data-scene={`${key}-guess`}
                                    className={styles.hiddenSlot}
                                    style={shown}
                                >
                                    <span data-scene={`${key}-guess-move`} className={styles.note}>
                                        {guess}
                                    </span>
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <SceneToast
                id="toast"
                icon={MessageCircle}
                title="You, in an old chat"
                detail="“We agreed 2%, right?”"
                style={shown}
            />
        </SceneStage>
    );
}
