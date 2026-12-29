"use client";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { Check, Handshake } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { samplePhoto } from "./sample-people";
import { OTHER_DEAL_NAMES, SAMPLE_PROPERTIES } from "./sample-properties";
import { type SceneProps, SceneStage } from "./scene-stage";
import {
    appear,
    at,
    CLEAR,
    GLIDE,
    LOOP,
    type SceneAnimate,
    swap,
    useSceneLoop,
} from "./use-scene-loop";

import styles from "./scene.module.css";

/** The app's own deal stages, in order. A deal that gets through them all is closed. */
const STAGES = ["New", "Contacted", "Site visit", "Negotiation"];
const TONES = [styles.tone1, styles.tone2, styles.tone3, styles.tone4];

/** Other deals on the board, each resting in its own stage. */
const OTHERS = [
    { key: "other-1", name: OTHER_DEAL_NAMES[0], stage: 2 },
    { key: "other-2", name: OTHER_DEAL_NAMES[1], stage: 0 },
];

const START = 0.06;
/** When the deal steps into Contacted, Site visit, Negotiation, and finally Closed. */
const MOVES = [0.22, 0.38, 0.54, 0.7];
const CLOSED = MOVES[MOVES.length - 1];

function build(animate: SceneAnimate) {
    // The badge on the deal names its stage: one label at a time, then "Closed".
    const moments = [START, ...MOVES, CLEAR[0]];
    const badges = moments.slice(0, -1).map((from, i) => {
        const to = moments[i + 1];
        return animate(
            at(`badge-${i}`),
            { opacity: [0, 0, 1, 1, 0, 0] },
            { ...LOOP, times: [0, from, from + 0.03, to, to + 0.03, 1], ease: "linear" },
        );
    });

    // The card nudges forward each time it moves on a stage.
    const nudgeTimes = [0, ...MOVES.flatMap((move) => [move, move + 0.03, move + 0.09]), 1];
    const nudgeX = [0, ...MOVES.flatMap(() => [0, 6, 0]), 0];

    return [
        ...appear(animate, "stages", [0.03, 0.08]),
        ...appear(animate, "deal", [START, START + 0.06], undefined, { y: 8 }),
        ...OTHERS.flatMap(({ key }, i) =>
            appear(animate, key, [0.12 + i * 0.04, 0.18 + i * 0.04], undefined, { y: 6 }),
        ),
        // The stage bar fills one step at a time.
        ...STAGES.flatMap((_, i) => {
            const from = i === 0 ? START + 0.04 : MOVES[i - 1];
            return appear(animate, `reached-${i}`, [from, from + 0.05]);
        }),
        ...badges,
        animate(at("deal-nudge"), { x: nudgeX }, { ...LOOP, times: nudgeTimes, ease: GLIDE }),
        // Closed: the card turns green and gives a small pop.
        ...appear(animate, "won", [CLOSED, CLOSED + 0.05]),
        animate(
            at("deal-pop"),
            { scale: [1, 1, 1.05, 1, 1] },
            { ...LOOP, times: [0, CLOSED, CLOSED + 0.04, CLOSED + 0.11, 1], ease: GLIDE },
        ),
        ...swap(animate, "active-count", "closed-count", CLOSED + 0.06),
    ];
}

/**
 * "Deals": one deal, with its client and owner side by side, steps through the stages
 * while the stage bar fills, and ends closed. Other deals rest in their own stages.
 */
export function DealsScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the closed deal.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const hidden = reduceMotion ? { opacity: 0 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} focus="card" className={className}>
            <div className={cn(styles.panel, styles.panelWhole)}>
                <div className={styles.head}>
                    <Handshake stroke={2} />
                    <span className={styles.headTitle}>Deals</span>
                    <span className={cn(styles.headMeta, styles.swap)}>
                        <span data-scene="active-count" style={hidden}>
                            3 active
                        </span>
                        <span
                            data-scene="closed-count"
                            className={cn(styles.swapHidden, styles.metaGood)}
                            style={shown}
                        >
                            <Check stroke={3} />1 closed
                        </span>
                    </span>
                </div>

                <div
                    data-scene="stages"
                    className={cn(styles.stages, styles.hiddenSlot)}
                    style={shown}
                >
                    {STAGES.map((stage, i) => (
                        <span key={stage} className={cn(styles.stageStep, TONES[i])}>
                            <span className={styles.stageBar}>
                                <span
                                    data-scene={`reached-${i}`}
                                    className={styles.stageFill}
                                    style={shown}
                                />
                            </span>
                            <span className={styles.stageLabel}>{stage}</span>
                        </span>
                    ))}
                </div>

                <div data-scene="deal" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="deal-move">
                        <div data-scene="deal-nudge">
                            <div data-scene="deal-pop" className={styles.dealCard}>
                                <span
                                    data-scene="won"
                                    className={styles.goodWashSoft}
                                    style={shown}
                                />
                                <div className={styles.dealTop}>
                                    <span className={styles.linkThumb}>
                                        <AppImage
                                            src={SAMPLE_PROPERTIES.deal.photo}
                                            alt=""
                                            fill
                                            sizes="30px"
                                            fallbackSrc={null}
                                        />
                                    </span>
                                    <span className={styles.rowText}>
                                        <span className={styles.name}>
                                            {SAMPLE_PROPERTIES.deal.name}
                                        </span>
                                        <span className={styles.preview}>For sale</span>
                                    </span>
                                    <span className={styles.swap}>
                                        {STAGES.map((stage, i) => (
                                            <span
                                                key={stage}
                                                data-scene={`badge-${i}`}
                                                className={cn(
                                                    styles.stagePill,
                                                    styles.swapHidden,
                                                    TONES[i],
                                                )}
                                            >
                                                {stage}
                                            </span>
                                        ))}
                                        <span
                                            data-scene={`badge-${STAGES.length}`}
                                            className={cn(
                                                styles.stagePill,
                                                styles.stagePillClosed,
                                                styles.swapHidden,
                                            )}
                                            style={shown}
                                        >
                                            <Check stroke={3} />
                                            Closed
                                        </span>
                                    </span>
                                </div>

                                <div className={styles.parties}>
                                    <span className={styles.party}>
                                        <UserAvatar
                                            name="Rohan M."
                                            imageUrl={samplePhoto("Rohan M.")}
                                            size="2xs"
                                            framed={false}
                                        />
                                        <span className={styles.rowText}>
                                            <span className={styles.partyName}>Rohan M.</span>
                                            <span className={styles.partyRole}>Client</span>
                                        </span>
                                    </span>
                                    <span className={styles.party}>
                                        <UserAvatar
                                            name="Emma Clarke"
                                            imageUrl={samplePhoto("Emma Clarke")}
                                            size="2xs"
                                            framed={false}
                                        />
                                        <span className={styles.rowText}>
                                            <span className={styles.partyName}>Emma Clarke</span>
                                            <span className={styles.partyRole}>Owner</span>
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className={styles.dealRows}>
                    {OTHERS.map(({ key, name, stage }) => (
                        <div key={key} data-scene={key} className={styles.hiddenSlot} style={shown}>
                            <div data-scene={`${key}-move`} className={styles.dealRow}>
                                <span className={styles.name}>{name}</span>
                                <span className={cn(styles.stagePill, TONES[stage])}>
                                    {STAGES[stage]}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </SceneStage>
    );
}
