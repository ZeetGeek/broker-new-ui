"use client";

import { cn } from "@/lib/utils";
import { formatVisitTime, visitHour } from "@/lib/visits/time";

import { EmptyState } from "@/components/empty-state";
import { DrawerLoading } from "@/components/shared/drawer-skeleton";
import { CalendarCheck, Clock, Moon, RefreshCw, Sun, Sunrise } from "@/components/shared/icons";
import { Skeleton } from "@/components/shared/skeleton";

const PERIODS = [
    { id: "morning", label: "Morning", icon: Sunrise, test: (hour: number) => hour < 12 },
    { id: "afternoon", label: "Afternoon", icon: Sun, test: (hour: number) => hour < 17 },
    { id: "evening", label: "Evening", icon: Moon, test: () => true },
] as const;

function groupByPeriod(starts: readonly string[]) {
    const groups = PERIODS.map((period) => ({ ...period, starts: [] as string[] }));
    for (const startAt of starts) {
        const hour = visitHour(startAt);
        groups.find((group) => group.test(hour))?.starts.push(startAt);
    }
    return groups.filter((group) => group.starts.length > 0);
}

const GRID_CLASS = "grid grid-cols-3 gap-2 min-[420px]:grid-cols-4 sm:grid-cols-5";

/**
 * Free start times, split into morning, afternoon and evening so a broker
 * scans one part of the day instead of a wall of chips. Only times the server
 * says will book.
 */
export function TimeChips({
    labelledBy,
    ready,
    loading,
    failed,
    starts,
    value,
    onChange,
    onRetry,
    invalid,
    waitingText = "Choose the client and property to see free times.",
}: {
    labelledBy: string;
    /** What to do before times can load; names the missing choice. */
    waitingText?: string;
    /** Client, property, length and date are all chosen. */
    ready: boolean;
    loading: boolean;
    failed: boolean;
    starts: string[];
    value: string;
    onChange: (startAt: string) => void;
    onRetry?: () => void;
    invalid: boolean;
}) {
    if (!ready) {
        return (
            <p className="body-sm flex items-center gap-2 text-ink-muted">
                <Clock aria-hidden className="shrink-0 text-ink-subtle block-4 inline-4" />
                {waitingText}
            </p>
        );
    }
    if (loading && starts.length === 0) {
        return (
            <DrawerLoading label="Finding free times">
                <div className={GRID_CLASS}>
                    {Array.from({ length: 8 }, (_, index) => (
                        <Skeleton key={index} className="rounded-inner block-11 inline-full" />
                    ))}
                </div>
            </DrawerLoading>
        );
    }
    if (failed) {
        return (
            <EmptyState
                size="card"
                variant="error"
                icon={Clock}
                heading="Couldn't load free times"
                description="Check your internet and try again."
                action={
                    onRetry ? { label: "Try again", icon: RefreshCw, onClick: onRetry } : undefined
                }
            />
        );
    }
    if (starts.length === 0) {
        return (
            <EmptyState
                size="card"
                icon={CalendarCheck}
                heading="No free times on this day"
                description="Pick another day or a shorter visit."
            />
        );
    }

    const groups = groupByPeriod(starts);
    return (
        <div
            role="group"
            aria-labelledby={labelledBy}
            aria-busy={loading || undefined}
            className={cn("flex flex-col gap-4 transition-opacity", loading && "opacity-60")}
        >
            {groups.map((group) => {
                const Icon = group.icon;
                const headingId = `${labelledBy}-${group.id}`;
                return (
                    <div key={group.id} className="flex flex-col gap-2">
                        <p
                            id={headingId}
                            className="body-xs flex items-center gap-1.5 font-semibold text-ink-muted"
                        >
                            <Icon aria-hidden className="text-ink-subtle block-3.5 inline-3.5" />
                            {group.label}
                            <span className="font-normal text-ink-subtle">
                                · {group.starts.length} free
                            </span>
                        </p>
                        <div role="group" aria-labelledby={headingId} className={GRID_CLASS}>
                            {group.starts.map((startAt) => {
                                const selected = value === startAt;
                                return (
                                    <button
                                        key={startAt}
                                        type="button"
                                        aria-pressed={selected}
                                        aria-invalid={invalid || undefined}
                                        onClick={() => onChange(startAt)}
                                        className={cn(
                                            `
                                              rounded-inner border text-sm font-semibold tabular-nums
                                              transition-[background-color,color,border-color,transform]
                                              duration-160 block-11 inline-full
                                              focus-visible:outline-2 focus-visible:outline-offset-2
                                              focus-visible:outline-brand
                                              active:scale-[0.97]
                                              disabled:opacity-60
                                            `,
                                            selected
                                                ? "border-brand bg-brand text-surface shadow-brand-glow-soft"
                                                : `
                                                  border-border-warm bg-surface text-ink
                                                  hover:border-brand/40 hover:bg-brand-soft/40
                                                `,
                                            invalid && !selected && "border-danger",
                                        )}
                                    >
                                        {formatVisitTime(startAt)}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                );
            })}
        </div>
    );
}
