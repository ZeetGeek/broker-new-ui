"use client";

import type { CSSProperties } from "react";

import { type Currency, usesIndianNumbering } from "@/lib/format/currency";
import { formatMoney } from "@/lib/format/money";
import { formatSampleAmount } from "@/lib/format/sample-amount";
import { cn } from "@/lib/utils";

import { Check, Wallet } from "@/components/shared/icons";

import { useLandingCurrency } from "../../landing/landing-currency";

import { type SceneProps, SceneStage } from "./scene-stage";
import { appear, at, CLEAR, GLIDE, LOOP, type SceneAnimate, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

/** Sample months. `height` is the bar's share of the chart, the last month is this one. */
const MONTHS = [
    { label: "Jan", height: "41%" },
    { label: "Feb", height: "49%" },
    { label: "Mar", height: "38%" },
    { label: "Apr", height: "61%" },
    { label: "May", height: "67%" },
    { label: "Jun", height: "82%" },
];
const THIS_MONTH = MONTHS.length - 1;

/**
 * Sample amounts, written in rupees like every landing sample and shown in the
 * visitor's currency. The two areas add up to the month's total.
 */
const TOTAL_INR = 250_000;
const TOP_AREAS = [
    { name: "Lake Road", inr: 150_000, share: "100%" },
    { name: "Greenview", inr: 100_000, share: "67%" },
];

/**
 * The total written out in full (`₹2,50,000`, `$25,000`). Rupees keep their amount;
 * other currencies keep the scale a listing has in their market, as in `formatSampleAmount`.
 */
function fullSampleAmount(amountInr: number, currency: Currency) {
    const amount = usesIndianNumbering(currency) ? amountInr : amountInr / 10;
    return formatMoney(amount, currency).replace(/ /g, "\u00a0");
}

/** The digits a column rolls through: 0 to 9 once, then on to its own digit. */
function reel(digit: string) {
    const last = Number(digit);
    return [
        ...Array.from({ length: 10 }, (_, n) => n),
        ...Array.from({ length: last + 1 }, (_, n) => n),
    ];
}

/** The three blocks come in one after another, each once the one above has finished. */
const COUNT_FROM = 0.07;
const COUNT_TO = 0.22;
const CHART = 0.29;
const AREAS = 0.55;
const EARNED = 0.78;

function build(animate: SceneAnimate, root: HTMLDivElement) {
    // Each digit's reel says how many steps it rolls; other characters stay still.
    const reels = Array.from(root.querySelectorAll<HTMLElement>("[data-reel]"));
    return [
        // The total rolls up like a counter, each digit settling a beat after the last.
        ...appear(animate, "total", [0.02, 0.06], CLEAR, { y: 8 }),
        ...reels.map((element, i) => {
            // A share of the reel's own height, so it lands on the last digit at any size.
            const steps = Number(element.dataset.reel);
            const travel = `${(-(steps - 1) / steps) * 100}%`;
            return animate(
                element,
                { y: ["0%", "0%", travel, travel, "0%", "0%"] },
                {
                    ...LOOP,
                    times: [0, COUNT_FROM, COUNT_TO + i * 0.012, 0.96, 0.97, 1],
                    ease: GLIDE,
                },
            );
        }),

        // Month by month: the bars grow one after another, and this month gets its figure.
        ...appear(animate, "chart", [CHART, CHART + 0.05], CLEAR, { y: 8 }),
        ...MONTHS.map((_, i) => {
            const from = CHART + 0.04 + i * 0.025;
            return animate(
                at(`bar-${i}`),
                { scaleY: [0, 0, 1, 1, 0, 0] },
                { ...LOOP, times: [0, from, from + 0.08, CLEAR[0], CLEAR[1], 1], ease: GLIDE },
            );
        }),
        ...appear(animate, "tip", [0.5, 0.54], CLEAR, { y: 4 }),

        // Top areas: the heading, then each row comes in and its bar fills.
        ...appear(animate, "areas-label", [AREAS, AREAS + 0.04], CLEAR, { y: 6 }),
        ...TOP_AREAS.flatMap((_, i) => {
            const from = AREAS + 0.04 + i * 0.05;
            return [
                ...appear(animate, `area-${i}`, [from, from + 0.05], CLEAR, { y: 6 }),
                animate(
                    at(`share-${i}`),
                    { scaleX: [0, 0, 1, 1, 0, 0] },
                    {
                        ...LOOP,
                        times: [0, from + 0.03, from + 0.12, CLEAR[0], CLEAR[1], 1],
                        ease: GLIDE,
                    },
                ),
            ];
        }),

        // The month is counted: the total turns green and gives a small pop.
        ...appear(animate, "earned", [EARNED, EARNED + 0.05]),
        animate(
            at("total-pop"),
            { scale: [1, 1, 1.04, 1, 1] },
            { ...LOOP, times: [0, EARNED, EARNED + 0.04, EARNED + 0.11, 1], ease: GLIDE },
        ),
        ...appear(animate, "closed", [EARNED + 0.02, EARNED + 0.07], CLEAR, { scale: 0.8 }),
    ];
}

/**
 * "Earnings": the month's estimated commission counts up, the months grow into a bar
 * chart, and the areas that earned the most fill in underneath.
 */
export function EarningsScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the finished month.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const currency = useLandingCurrency();
    const total = Array.from(fullSampleAmount(TOTAL_INR, currency));

    return (
        <SceneStage playing={playing} canvasRef={scope} focus="card" className={className}>
            <div className={cn(styles.panel, styles.panelWhole)}>
                <div className={styles.head}>
                    <Wallet stroke={2} />
                    <span className={styles.headTitle}>Earnings</span>
                    <span className={styles.headMeta}>This month</span>
                </div>

                <div data-scene="total" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="total-move">
                        <div data-scene="total-pop" className={styles.earned}>
                            <span
                                data-scene="earned"
                                className={styles.goodWashSoft}
                                style={shown}
                            />
                            <span className={styles.earnedText}>
                                <span className={styles.totalLabel}>Estimated commission</span>
                                <span className={styles.amount}>
                                    {total.map((char, i) => {
                                        if (!/\d/.test(char)) {
                                            return (
                                                <span key={i} className={styles.digit}>
                                                    {char}
                                                </span>
                                            );
                                        }
                                        // A still shows the settled digit, not the reel.
                                        const digits = reduceMotion ? [Number(char)] : reel(char);
                                        return (
                                            <span key={i} className={styles.digitWindow}>
                                                <span
                                                    data-reel={digits.length}
                                                    className={styles.digitReel}
                                                >
                                                    {digits.map((digit, n) => (
                                                        <span key={n} className={styles.digit}>
                                                            {digit}
                                                        </span>
                                                    ))}
                                                </span>
                                            </span>
                                        );
                                    })}
                                </span>
                            </span>
                            <span
                                data-scene="closed"
                                className={cn(styles.hiddenSlot, styles.earnedChipSlot)}
                                style={shown}
                            >
                                <span data-scene="closed-move" className={styles.earnedChip}>
                                    <Check stroke={3} />3 deals closed
                                </span>
                            </span>
                        </div>
                    </div>
                </div>

                <div data-scene="chart" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="chart-move" className={styles.chart}>
                        <span className={styles.chartLabel}>Month by month</span>
                        <div className={styles.bars}>
                            {MONTHS.map(({ label, height }, i) => (
                                <span
                                    key={label}
                                    className={cn(
                                        styles.month,
                                        i === THIS_MONTH && styles.monthNow,
                                    )}
                                    style={{ "--bar": height } as CSSProperties}
                                >
                                    <span className={styles.barArea}>
                                        {i === THIS_MONTH ? (
                                            <span
                                                data-scene="tip"
                                                className={cn(styles.barTip, styles.hiddenSlot)}
                                                style={shown}
                                            >
                                                <span data-scene="tip-move">
                                                    {formatSampleAmount(TOTAL_INR, currency)}
                                                </span>
                                            </span>
                                        ) : null}
                                        <span data-scene={`bar-${i}`} className={styles.bar} />
                                    </span>
                                    <span className={styles.monthLabel}>{label}</span>
                                </span>
                            ))}
                        </div>
                    </div>
                </div>

                <div className={styles.areas}>
                    <span data-scene="areas-label" className={styles.hiddenSlot} style={shown}>
                        <span data-scene="areas-label-move" className={styles.chartLabel}>
                            Top areas
                        </span>
                    </span>
                    {TOP_AREAS.map(({ name, inr, share }, i) => (
                        <div
                            key={name}
                            data-scene={`area-${i}`}
                            className={styles.hiddenSlot}
                            style={shown}
                        >
                            <div data-scene={`area-${i}-move`} className={styles.area}>
                                <span className={styles.areaName}>{name}</span>
                                <span className={styles.areaTrack}>
                                    <span
                                        data-scene={`share-${i}`}
                                        className={styles.areaFill}
                                        style={{ "--bar": share } as CSSProperties}
                                    />
                                </span>
                                <span className={styles.areaValue}>
                                    {formatSampleAmount(inr, currency)}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </SceneStage>
    );
}
