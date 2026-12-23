import { formatDateIso, formatDateShort, formatTimeIn } from "@/lib/format/date";
import { BROKER_VISIT_SLOTS_HREF } from "@/lib/routes/broker";
import { OWNER_VISITS_HREF } from "@/lib/routes/owner";
import { cn } from "@/lib/utils";

import { EmptyStateAction } from "@/components/empty-state";
import { EmptyState } from "@/components/shared/empty-state";
import { CalendarDays } from "@/components/shared/icons";
import { InfoTip, InfoTipContent, InfoTipTrigger } from "@/components/shared/info-tip";

import { CardLabel } from "./card-label";
import { DASHBOARD_CARD_SHELL, DASHBOARD_CARD_SHELL_EMPTY } from "./card-shell";
import type { TodayAgenda, TodayItem } from "./mock-data";
import { TodayTimeline } from "./today-timeline";

const TODAY_INFO = "Your full day as a timeline: what's done, what's left, and where you are now.";

/** Soft cap inside the scroll list; overflow goes to "View all visits". */
const MAX_SCROLL_ROWS = 8;

export type TodayCardProps = {
    agenda: TodayAgenda;
    now: Date;
    className?: string;
    portal?: "broker" | "owner";
};

function sortByTime(items: TodayItem[]): TodayItem[] {
    return [...items].sort((a, b) => a.time.localeCompare(b.time));
}

function buildTimeline(items: TodayItem[], nowLabel: string) {
    const entries: Array<
        { type: "now"; key: string; label: string } | { type: "item"; key: string; item: TodayItem }
    > = [];
    let nowPlaced = false;

    items.forEach((item) => {
        const shouldPlaceNow = !nowPlaced && item.state !== "done";
        if (shouldPlaceNow) {
            entries.push({ type: "now", key: "now", label: nowLabel });
            nowPlaced = true;
        }

        entries.push({ type: "item", key: item.id, item });
    });

    return entries;
}

function EmptyToday({
    now,
    className,
    portal,
}: {
    now: Date;
    className?: string;
    portal: "broker" | "owner";
}) {
    const dateLabel = formatDateShort(now);
    const dateIso = formatDateIso(now);
    const isOwner = portal === "owner";

    return (
        <section
            className={cn(DASHBOARD_CARD_SHELL_EMPTY, className)}
            aria-labelledby="today-card-heading"
        >
            <CardLabel info={TODAY_INFO}>
                <span id="today-card-heading">
                    Today
                    <span aria-hidden> · </span>
                    <time dateTime={dateIso}>{dateLabel}</time>
                </span>
            </CardLabel>

            <EmptyState
                icon={CalendarDays}
                heading="Nothing booked today"
                description={
                    isOwner
                        ? "Showings on your listings will appear here."
                        : "Visits you schedule will appear here."
                }
            >
                <EmptyStateAction
                    label={isOwner ? "Manage visits" : "Book a site visit"}
                    icon={CalendarDays}
                    href={isOwner ? OWNER_VISITS_HREF : BROKER_VISIT_SLOTS_HREF}
                />
            </EmptyState>
        </section>
    );
}

/** "2 of 5 items done today. 3 still to go." without "1 items" or a bare 0. */
function agendaProgress(done: number, remaining: number): string {
    const total = done + remaining;
    if (remaining === 0) return "Everything for today is done.";
    const left = `${remaining} still to go.`;
    if (done === 0) return `${total} ${total === 1 ? "item" : "items"} today. ${left}`;
    return `${done} of ${total} ${total === 1 ? "item" : "items"} done today. ${left}`;
}

export function TodayCard({ agenda, now, className, portal = "broker" }: TodayCardProps) {
    if (agenda.items.length === 0) {
        return <EmptyToday now={now} className={className} portal={portal} />;
    }

    const dateLabel = formatDateShort(now);
    const dateIso = formatDateIso(now);
    const nowLabel = formatTimeIn(now);
    const sorted = sortByTime(agenda.items);
    const scrollItems = sorted.slice(0, MAX_SCROLL_ROWS);
    const timeline = buildTimeline(scrollItems, nowLabel);

    return (
        <section
            className={cn(DASHBOARD_CARD_SHELL, className)}
            aria-labelledby="today-card-heading"
        >
            <div className="flex shrink-0 items-start justify-between gap-3">
                <CardLabel info={TODAY_INFO}>
                    <span id="today-card-heading">
                        Today
                        <span aria-hidden> · </span>
                        <time dateTime={dateIso}>{dateLabel}</time>
                    </span>
                </CardLabel>
                <InfoTip>
                    <InfoTipTrigger
                        render={
                            <button
                                type="button"
                                aria-label={agendaProgress(agenda.doneCount, agenda.remainingCount)}
                                className="
                                  eyebrow shrink-0 rounded-sm text-ink-muted outline-none
                                  focus-visible:ring-2 focus-visible:ring-ring
                                "
                            >
                                {agenda.remainingCount === 0
                                    ? "All done"
                                    : agenda.doneCount === 0
                                      ? `${agenda.remainingCount} to go`
                                      : `${agenda.doneCount} done · ${agenda.remainingCount} left`}
                            </button>
                        }
                    />
                    <InfoTipContent side="top" align="center" className="text-pretty max-inline-64">
                        {agendaProgress(agenda.doneCount, agenda.remainingCount)}
                    </InfoTipContent>
                </InfoTip>
            </div>

            <div className="relative mbs-2 flex-1 min-block-0">
                <TodayTimeline timeline={timeline} doneCount={agenda.doneCount} />

                {agenda.doneCount > 0 ? (
                    <div
                        aria-hidden
                        className={`
                          pointer-events-none absolute inset-x-0 inset-bs-0 z-10 bg-linear-to-b
                          from-surface from-25% via-surface/80 to-transparent block-6
                        `}
                    />
                ) : null}
            </div>
        </section>
    );
}
