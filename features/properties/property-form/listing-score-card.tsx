"use client";

import type { ListingScoreTask } from "@/lib/hooks/use-listing-score";
import { cn } from "@/lib/utils";

import { ArrowRight, Check, LockKeyhole } from "@/components/shared/icons";

import type { PropertyFormStep } from "@/constants/property";

export function ListingScoreCard({
    score,
    tasks,
    onTip,
    className,
    showHeading = true,
}: {
    score: number;
    tasks: ListingScoreTask[];
    onTip: (step: PropertyFormStep) => void;
    className?: string;
    showHeading?: boolean;
}) {
    const safeScore = Math.max(0, Math.min(100, score));
    const doneCount = tasks.filter((task) => task.completed).length;
    const allComplete = tasks.length > 0 && doneCount === tasks.length;

    return (
        <article
            className={cn(
                "rounded-card border border-border-warm bg-surface p-4 min-inline-0",
                className,
            )}
        >
            {showHeading ? (
                <div className="flex items-end justify-between gap-3">
                    <div className="min-inline-0">
                        <h2 className="text-sm font-semibold text-ink">Listing score</h2>
                        <p className="tabular text-xs/5 text-ink-muted">
                            {allComplete
                                ? "Every task done"
                                : `${doneCount} of ${tasks.length} tasks done`}
                        </p>
                    </div>
                    <span className="tabular text-xl/none font-semibold text-brand-text">
                        {safeScore}
                        <span className="text-sm font-medium">%</span>
                    </span>
                </div>
            ) : null}

            {/* One segment per task, sized by its points, so the bar shows what is left. */}
            <div
                role="progressbar"
                aria-label="Listing score"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={safeScore}
                className={cn("flex gap-1 block-1", showHeading && "mbs-3.5")}
            >
                {tasks.map((task) => (
                    <span
                        key={task.label}
                        className={cn(
                            "rounded-full",
                            task.completed ? "bg-brand/55" : "bg-surface-muted",
                        )}
                        style={{ flexGrow: task.points, flexBasis: 0 }}
                    />
                ))}
            </div>

            {allComplete ? (
                <p className="mbs-3 flex items-center gap-2 rounded-control border border-brand/15 bg-brand-soft/60 px-3 py-2.5 text-xs/5 font-medium text-brand-text">
                    <Check className="shrink-0 block-4 inline-4" strokeWidth={2.5} aria-hidden />
                    Your listing has everything clients look for.
                </p>
            ) : null}

            <ol className="mbs-3 -mx-2 flex flex-col gap-1">
                {tasks.map((task) => {
                    const isNext = !task.completed && !task.locked;
                    return (
                        <li key={task.label}>
                            {isNext ? (
                                <button
                                    type="button"
                                    aria-current="step"
                                    onClick={() => onTip(task.step)}
                                    className="group flex cursor-pointer items-center gap-3 rounded-control border border-border-warm bg-surface px-2 py-2.5 text-start shadow-xs transition-colors duration-160 inline-full min-block-11 hover:border-brand/30 hover:bg-brand-soft/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
                                >
                                    <span
                                        aria-hidden
                                        className="flex shrink-0 items-center justify-center rounded-full border border-dashed border-brand/60 block-5 inline-5"
                                    />
                                    <span className="flex-1 min-inline-0">
                                        <span className="eyebrow block text-brand-text!">Next</span>
                                        <span className="mbs-0.5 block text-xs/5 font-medium text-ink">
                                            {task.label}
                                        </span>
                                    </span>
                                    <span className="tabular shrink-0 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-text">
                                        +{task.points}
                                    </span>
                                    <span
                                        aria-hidden
                                        className="flex shrink-0 items-center justify-center rounded-full border border-border-warm bg-surface text-ink-muted transition-colors duration-160 block-7 inline-7 group-hover:border-brand/30 group-hover:text-brand-text"
                                    >
                                        <ArrowRight className="block-3.5 inline-3.5" />
                                    </span>
                                </button>
                            ) : (
                                <div
                                    className={cn(
                                        "flex items-center gap-3 px-2 py-2",
                                        task.completed ? "text-ink-muted" : "text-ink-subtle",
                                    )}
                                >
                                    <span
                                        aria-hidden
                                        className={cn(
                                            "flex shrink-0 items-center justify-center rounded-full block-5 inline-5",
                                            task.completed
                                                ? "border border-brand/20 bg-brand-soft text-brand-text"
                                                : "text-ink-subtle",
                                        )}
                                    >
                                        {task.completed ? (
                                            <Check className="block-3 inline-3" strokeWidth={2.5} />
                                        ) : (
                                            <LockKeyhole className="block-3.5 inline-3.5" />
                                        )}
                                    </span>
                                    <span className="flex-1 text-xs/5 min-inline-0">
                                        {task.label}
                                        <span className="sr-only">
                                            {task.completed
                                                ? ". Done."
                                                : ". Locked. Finish the next task first."}
                                        </span>
                                    </span>
                                    {task.completed ? null : (
                                        <span className="tabular shrink-0 text-xs font-medium">
                                            +{task.points}
                                        </span>
                                    )}
                                </div>
                            )}
                        </li>
                    );
                })}
            </ol>
        </article>
    );
}
