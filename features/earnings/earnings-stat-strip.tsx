import type { ReactNode } from "react";
import Link from "next/link";

import { plural } from "@/lib/format/plural";
import { cn } from "@/lib/utils";

import { type AppIcon, Award, CircleCheck, Hourglass, LostIcon } from "@/components/shared/icons";

import { CountDelta } from "@/features/earnings/earnings-card";
import type { EarningsReport } from "@/features/earnings/earnings-math";

import styles from "./earnings.module.css";

type StatItem = {
    key: string;
    icon: AppIcon;
    label: string;
    value: ReactNode;
    valueClass: string;
    iconClass: string;
    detail: ReactNode;
    /** Where the tile opens. Tiles with no matching list stay plain. */
    href?: string;
};

/**
 * Four deal outcomes for the period — same strip anatomy as the broker
 * dashboard work overview: icon + label/detail on the left, figure on the right.
 */
export function EarningsStatStrip({ report }: { report: EarningsReport }) {
    const resolved = report.closedCount + report.lostCount;

    const stats: StatItem[] = [
        {
            key: "sold",
            icon: CircleCheck,
            label: "Sold",
            href: "/broker/pipeline?view=sold",
            value: report.closedCount,
            valueClass: "text-brand",
            iconClass: report.closedCount > 0 ? "text-brand" : "text-ink-muted",
            detail: (
                <>
                    <span>
                        {report.closedCount > 0
                            ? [
                                  report.saleClosedCount
                                      ? plural(report.saleClosedCount, "sale")
                                      : null,
                                  report.rentClosedCount
                                      ? plural(report.rentClosedCount, "rental")
                                      : null,
                              ]
                                  .filter(Boolean)
                                  .join(" · ")
                            : "No sales this period"}
                    </span>
                    {report.closedCount > 0 || (report.previousClosedCount ?? 0) > 0 ? (
                        <CountDelta
                            current={report.closedCount}
                            previous={report.previousClosedCount}
                        />
                    ) : null}
                </>
            ),
        },
        {
            key: "lost",
            icon: LostIcon,
            label: "Lost",
            href: "/broker/pipeline?view=lost",
            value: report.lostCount,
            valueClass: report.lostCount > 0 ? "text-ink" : "text-brand",
            iconClass: "text-ink-muted",
            detail: (
                <>
                    <span>{report.lostCount > 0 ? "Didn't go ahead" : "No lost deals"}</span>
                    {report.lostCount > 0 || (report.previousLostCount ?? 0) > 0 ? (
                        <CountDelta
                            invert
                            current={report.lostCount}
                            previous={report.previousLostCount}
                        />
                    ) : null}
                </>
            ),
        },
        {
            key: "win-rate",
            icon: Award,
            label: "Win rate",
            // No finished deal means no rate yet, not 0%.
            value: report.winRate == null ? "—" : `${report.winRate}%`,
            valueClass: "text-brand",
            iconClass: report.winRate == null ? "text-ink-muted" : "text-brand",
            detail:
                resolved > 0
                    ? `${report.closedCount} of ${plural(resolved, "finished deal")} sold`
                    : "Shows after a deal ends",
        },
        {
            key: "time-to-sell",
            icon: Hourglass,
            label: "Time to sell",
            value: report.avgDaysToClose == null ? "—" : plural(report.avgDaysToClose, "day"),
            valueClass: report.avgDaysToClose == null ? "text-brand" : "text-ink",
            iconClass: "text-ink-muted",
            detail: report.avgDaysToClose == null ? "Shows after a sale" : "Average days to sell",
        },
    ];

    return (
        <section aria-labelledby="earnings-stats-heading">
            <h2 id="earnings-stats-heading" className="sr-only">
                Deals in this period
            </h2>
            <ul className="grid grid-cols-2 overflow-hidden rounded-card bg-surface shadow-sm ring-1 ring-border-warm/50 lg:grid-cols-4">
                {stats.map((stat) => {
                    const contentClass = cn(
                        styles.statContent,
                        "rounded-control px-2 py-2.5 block-full min-block-11 sm:px-3",
                    );
                    const content = (
                        <>
                            <stat.icon
                                aria-hidden
                                className={cn(styles.statIcon, "block-5 inline-5", stat.iconClass)}
                                strokeWidth={1.75}
                            />
                            <span
                                className={cn(styles.statLabel, "body-sm font-semibold text-ink")}
                            >
                                {stat.label}
                            </span>
                            <span
                                className={cn(styles.statValue, "h3 tabular-nums", stat.valueClass)}
                            >
                                {stat.value}
                            </span>
                            <span
                                className={cn(
                                    styles.statDetail,
                                    "body-sm flex flex-wrap items-center gap-x-2 gap-y-1 font-medium text-ink-muted",
                                )}
                            >
                                {stat.detail}
                            </span>
                        </>
                    );
                    return (
                        <li
                            key={stat.key}
                            className={cn(
                                styles.stat,
                                "relative p-2 after:absolute after:inset-y-4 after:inset-e-0 after:bg-border-warm after:inline-px even:after:hidden lg:last:after:hidden lg:even:after:block",
                            )}
                        >
                            {stat.href ? (
                                <Link
                                    href={stat.href}
                                    className={cn(
                                        contentClass,
                                        "transition-colors duration-160 hover:bg-surface-muted/60 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
                                    )}
                                >
                                    {content}
                                </Link>
                            ) : (
                                <div className={contentClass}>{content}</div>
                            )}
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
