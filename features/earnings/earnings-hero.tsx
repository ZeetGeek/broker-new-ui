"use client";

import { formatCommission } from "@/lib/format/commission";
import { plural } from "@/lib/format/plural";
import { BROKER_PIPELINE_HREF } from "@/lib/routes/broker";
import { cn } from "@/lib/utils";

import { EmptyState } from "@/components/empty-state";
import {
    type AppIcon,
    Award,
    Calendar,
    ChartBar,
    Info,
    Receipt,
    TrendingUp,
    Wallet,
} from "@/components/shared/icons";

import { DeltaPill } from "@/features/earnings/earnings-card";
import { type EarningsReport, percentChange } from "@/features/earnings/earnings-math";

const SALE_COLOR = "#7dd3fc";
const RENT_COLOR = "#fdba74";

const HERO_CLASS_NAME =
    "@container flex flex-col justify-between gap-5 rounded-card bg-linear-to-br from-[#1b7a5a] to-[#16664d] p-5 text-surface shadow-[0_4px_12px_rgb(16_59_45/0.12)] block-full min-inline-0 sm:gap-5 sm:p-6";

/**
 * Dark attention card: period total and comparison on top, sale/rent split
 * anchored to the bottom. The split only shows when both kinds earned money;
 * otherwise one line says where it all came from, so the total never repeats.
 */
export function EarningsHero({
    report,
    className,
}: {
    report: EarningsReport;
    className?: string;
}) {
    const { earnedInr, saleEarnedInr, rentEarnedInr, previousEarnedInr, comparison } = report;
    const change = percentChange(earnedInr, previousEarnedInr);
    const salePct = earnedInr > 0 ? Math.round((saleEarnedInr / earnedInr) * 100) : 0;
    const rentPct = earnedInr > 0 ? 100 - salePct : 0;
    const charted = report.buckets.reduce((sum, b) => sum + b.totalInr, 0);
    const perBucketInr = report.buckets.length > 1 ? charted / report.buckets.length : null;
    const avgUnit = report.bucketUnit;

    if (earnedInr === 0) {
        return (
            <section
                aria-labelledby="earnings-hero-heading"
                className={cn(HERO_CLASS_NAME, "min-block-64 sm:min-block-80", className)}
            >
                <EmptyState
                    size="card"
                    tone="inverse"
                    icon={Wallet}
                    headingId="earnings-hero-heading"
                    heading="No commission earned yet"
                    description={
                        report.unvaluedClosedCount > 0
                            ? `${plural(report.unvaluedClosedCount, "sold deal")} had no commission set, so there's nothing to add up.`
                            : "Commission from deals you mark as sold will appear here for the selected period."
                    }
                    action={{ label: "View pipeline", icon: ChartBar, href: BROKER_PIPELINE_HREF }}
                />
            </section>
        );
    }

    const rows = [
        {
            key: "sale" as const,
            label: "Sale",
            color: SALE_COLOR,
            amount: saleEarnedInr,
            pct: salePct,
            count: report.saleClosedCount,
        },
        {
            key: "rent" as const,
            label: "Rent",
            color: RENT_COLOR,
            amount: rentEarnedInr,
            pct: rentPct,
            count: report.rentClosedCount,
        },
    ];

    // One kind only (all sale or all rent): the split would just repeat the total.
    const hasMix = rows.every((row) => row.amount > 0);
    const onlyRow = hasMix ? null : rows.find((row) => row.amount > 0);

    const highlights = heroHighlights(report);

    return (
        <section aria-labelledby="earnings-hero-heading" className={cn(HERO_CLASS_NAME, className)}>
            <div className="flex flex-col gap-3 min-inline-0">
                <h2 id="earnings-hero-heading" className="sr-only">
                    Estimated earnings
                </h2>

                {/* Same two columns as the tiles and the split below (gap-3, divider
                    on the second column's edge), so one vertical line runs down the card. */}
                <div
                    className={cn(
                        "grid grid-cols-1 items-center gap-3 min-inline-0",
                        perBucketInr && "@sm:grid-cols-2",
                    )}
                >
                    <p
                        className={cn(
                            "leading-none text-highlight tabular-nums",
                            // Half a column next to the average: one step down so
                            // "₹1.62 lakh" stays on one line.
                            perBucketInr ? "h2" : "h1",
                        )}
                    >
                        {formatCommission(earnedInr)}
                    </p>

                    {perBucketInr ? (
                        <div className="flex flex-col gap-1 border-[color-mix(in_srgb,var(--color-brand-soft)_40%,transparent)] min-inline-0 @sm:justify-center @sm:self-stretch @sm:border-s @sm:ps-3">
                            <p className="body-xs font-medium text-brand-soft">About</p>
                            <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                                <span className="h4 leading-none text-surface tabular-nums">
                                    {formatCommission(perBucketInr, true)}
                                </span>
                                <span className="body-xs text-brand-soft">Avg / {avgUnit}</span>
                            </p>
                        </div>
                    ) : null}
                </div>

                {comparison && previousEarnedInr != null ? (
                    change != null ? (
                        <DeltaPill
                            tone="dark"
                            percent={change}
                            label={`vs ${comparison.phrase} (${formatCommission(previousEarnedInr, true)})`}
                        />
                    ) : (
                        <p
                            className="
                              body-xs inline-flex items-center gap-1.5 self-start rounded-full bg-surface/12 px-2.5 py-1
                              font-medium text-surface
                            "
                        >
                            <TrendingUp aria-hidden className="shrink-0 block-3.5 inline-3.5" />
                            Up from nothing in {comparison.phrase}
                        </p>
                    )
                ) : null}
            </div>

            {highlights.length > 0 ? (
                <dl
                    className={cn(
                        "grid gap-3",
                        highlights.length > 1 ? "grid-cols-2" : "grid-cols-1",
                    )}
                >
                    {highlights.map((item) => (
                        <div
                            key={item.key}
                            className="flex flex-col gap-1 rounded-inner bg-surface/8 p-3 min-inline-0"
                        >
                            <dt className="body-xs flex items-center gap-1.5 font-medium text-brand-soft">
                                <item.icon aria-hidden className="shrink-0 block-3.5 inline-3.5" />
                                {item.label}
                            </dt>
                            <dd className="h6 wrap-anywhere text-surface tabular-nums">
                                {item.value}
                            </dd>
                            <dd className="body-xs wrap-anywhere text-brand-soft">{item.detail}</dd>
                        </div>
                    ))}
                </dl>
            ) : null}

            <div className="mbs-auto flex flex-col gap-4 min-inline-0">
                {hasMix ? (
                    <div
                        role="img"
                        aria-label={`Sale ${salePct}%, rent ${rentPct}%`}
                        className="flex gap-1 overflow-hidden rounded-full block-2.5"
                    >
                        {rows.map((row) => (
                            <span
                                key={row.key}
                                className="rounded-full block-full"
                                style={{ backgroundColor: row.color, flexGrow: row.pct }}
                            />
                        ))}
                    </div>
                ) : null}

                <div
                    aria-hidden
                    className="
                      bg-[color-mix(in_srgb,var(--color-brand-soft)_22%,transparent)]
                      block-px
                    "
                />

                {hasMix ? (
                    <dl className="grid grid-cols-2 gap-3">
                        {rows.map((row) => (
                            <div
                                key={row.key}
                                className="
                                  flex flex-col gap-1
                                  not-first:border-s
                                  not-first:border-[color-mix(in_srgb,var(--color-brand-soft)_18%,transparent)]
                                  not-first:ps-3
                                "
                            >
                                <dt className="body-xs flex items-center gap-1.5 font-medium text-brand-soft">
                                    <span
                                        aria-hidden
                                        className="rounded-full block-2 inline-2"
                                        style={{ backgroundColor: row.color }}
                                    />
                                    {row.label} · {row.pct}%
                                </dt>
                                <dd className="h5 text-surface tabular-nums">
                                    {formatCommission(row.amount, true)}
                                </dd>
                                <dd className="body-xs text-brand-soft">
                                    {plural(row.count, "deal")}
                                </dd>
                            </div>
                        ))}
                    </dl>
                ) : onlyRow ? (
                    <p className="body-sm flex flex-wrap items-center gap-x-2 gap-y-1 text-brand-soft">
                        <span
                            aria-hidden
                            className="rounded-full block-2 inline-2"
                            style={{ backgroundColor: onlyRow.color }}
                        />
                        <span className="font-medium text-surface">
                            All from {onlyRow.key === "sale" ? "sales" : "rentals"}
                        </span>
                        <span aria-hidden>·</span>
                        <span>
                            {plural(onlyRow.count, onlyRow.key === "sale" ? "sale" : "rental")}
                        </span>
                    </p>
                ) : null}
            </div>

            {report.unvaluedClosedCount > 0 ? (
                <p
                    className="
                      body-xs flex items-start gap-2 border-bs
                      border-[color-mix(in_srgb,var(--color-brand-soft)_18%,transparent)] pbs-4
                      text-brand-soft
                    "
                >
                    <Info aria-hidden className="mbs-px shrink-0 block-4 inline-4" />
                    <span>
                        {plural(report.unvaluedClosedCount, "sold deal")} had no commission set, so{" "}
                        {report.unvaluedClosedCount === 1 ? "it is" : "they are"} not counted.
                    </span>
                </p>
            ) : null}
        </section>
    );
}

type HeroHighlight = {
    key: string;
    icon: AppIcon;
    label: string;
    value: string;
    detail: string;
};

/**
 * Two short facts no other card on the page states: the strongest period and
 * the average commission per sold deal. Each is left out when it would only
 * repeat the total.
 */
function heroHighlights(report: EarningsReport): HeroHighlight[] {
    const items: HeroHighlight[] = [];
    const unit = report.bucketUnit;

    const earning = report.buckets.filter((b) => b.totalInr > 0);
    if (report.buckets.length > 1 && earning.length > 0) {
        if (earning.length > 1) {
            const peak = earning.reduce((best, b) => (b.totalInr > best.totalInr ? b : best));
            items.push({
                key: "peak",
                icon: Award,
                label: `Best ${unit}`,
                value: formatCommission(peak.totalInr, true),
                detail: peak.longLabel,
            });
        } else {
            items.push({
                key: "peak",
                icon: Calendar,
                label: "Earned in",
                value: earning[0].longLabel,
                detail: `Only ${unit} with a sale`,
            });
        }
    }

    const valuedCount = report.closedCount - report.unvaluedClosedCount;
    if (valuedCount > 1) {
        items.push({
            key: "per-deal",
            icon: Receipt,
            label: "Avg per deal",
            value: formatCommission(report.earnedInr / valuedCount, true),
            detail: `Across ${plural(valuedCount, "sold deal")}`,
        });
    }

    return items;
}
