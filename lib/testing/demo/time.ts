import { dateAtIstOffset } from "@/lib/visits/time";

/**
 * Dates for the demo records are all measured from "now", so the sample
 * account never goes stale: today's visits are always today, an overdue task
 * is always a day or two late, and last month's sale is always last month.
 */
const HOUR_MS = 3_600_000;
const DAY_MS = 24 * HOUR_MS;

export function daysAgo(days: number, hours = 0): string {
    return new Date(Date.now() - days * DAY_MS - hours * HOUR_MS).toISOString();
}

export function daysAhead(days: number, hours = 0): string {
    return new Date(Date.now() + days * DAY_MS + hours * HOUR_MS).toISOString();
}

export function hoursAgo(hours: number): string {
    return new Date(Date.now() - hours * HOUR_MS).toISOString();
}

/** A clock time on the India calendar day `dayOffset` days from today. */
export function indiaDayAt(dayOffset: number, hour: number, minute = 0): string {
    return dateAtIstOffset(dayOffset, hour, minute);
}

/** `YYYY-MM-DD` for a day `dayOffset` days from today. */
export function indiaDateKey(dayOffset: number): string {
    return new Date(Date.parse(indiaDayAt(dayOffset, 12)) + 5.5 * HOUR_MS)
        .toISOString()
        .slice(0, 10);
}
