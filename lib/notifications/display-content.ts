import type { NotificationItem } from "@/lib/api/notifications";
import { formatEventWhen, formatStartsIn } from "@/lib/format/date";

/** Remove duplicate presentation copy without inferring missing API data. */
export function getNotificationDisplayContent(
    item: Pick<NotificationItem, "title" | "body" | "type">,
) {
    let title = item.title.trim();
    let body = item.body?.trim() || null;

    if (item.type === "deal_closed" && /^congratulations[!.]*$/i.test(title) && body) {
        title = body;
        body = null;
    }

    if (body && title) {
        if (body.toLocaleLowerCase() === title.toLocaleLowerCase()) {
            body = null;
        } else if (body.toLocaleLowerCase().startsWith(title.toLocaleLowerCase())) {
            const rest = body.slice(title.length);
            // Require an explicit separator: don't trim meaningful longer words.
            if (/^\s*[:—–-]\s*/.test(rest)) {
                body = rest.replace(/^\s*[:—–-]\s*/, "").trim() || null;
            }
        }
    }

    return { title, body };
}

export type ReminderParts = {
    kind: "task" | "visit";
    /** What the reminder is about: `3 BHK · Happy Elegance with Aarav Shah`. */
    line: string;
    /** When, relative to now: `In 30 min · Today, 4:00 PM`, later `Yesterday, 4:00 PM`. */
    detail: string;
};

/** The instant a reminder is about: the visit start, or the task's start/due time. */
function reminderEventAt(kind: "task" | "visit", metadata: NotificationItem["metadata"]) {
    const read = (value: unknown) => (typeof value === "string" ? Date.parse(value) : NaN);
    let time = NaN;
    if (kind === "visit") {
        time = read(metadata?.startsAt);
    } else if (metadata?.kind === "start") {
        time = read(metadata.at);
    } else if (typeof metadata?.minutes === "number") {
        time = read(metadata.at) + metadata.minutes * 60_000;
    }
    return Number.isFinite(time) ? new Date(time) : null;
}

/**
 * Split a task/visit reminder body into "what" and "when".
 * The API sends `<what…> · <lead time> · <day, time>`; the last two parts are the when.
 * That wording is fixed at send time, so the when is rebuilt from the stored event time.
 */
export function getReminderParts(
    item: Pick<NotificationItem, "type" | "body" | "metadata">,
    now: Date,
): ReminderParts | null {
    const kind =
        item.type === "task_reminder" ? "task" : item.type === "visit_reminder" ? "visit" : null;
    if (!kind) return null;
    const parts = (item.body ?? "").split(" · ");
    const line = parts.length > 2 ? parts.slice(0, -2).join(" · ") : (parts[0] ?? "");
    const eventAt = parts.length > 2 ? reminderEventAt(kind, item.metadata) : null;
    if (eventAt) {
        // "30 min before due" stays true; a visit's "In 30 min" does not.
        const lead = kind === "task" ? parts.at(-2) : formatStartsIn(eventAt, now);
        const detail = [lead, formatEventWhen(eventAt, now)].filter(Boolean).join(" · ");
        return { kind, line, detail };
    }
    const detail = parts.length > 2 ? parts.slice(-2).join(" · ") : parts.slice(1).join(" · ");
    return { kind, line, detail };
}

/** Second line of a notification row, with reminder timing kept current. */
export function getNotificationDetail(
    item: Pick<NotificationItem, "title" | "body" | "type" | "metadata">,
    now: Date,
): string | null {
    const reminder = getReminderParts(item, now);
    if (!reminder) return getNotificationDisplayContent(item).body;
    return [reminder.line, reminder.detail].filter(Boolean).join(" · ") || null;
}
