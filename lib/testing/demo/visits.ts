import { daysAgo, indiaDayAt } from "./time";

/**
 * The demo broker's visit diary, keyed by deal. Times are on the app's clock
 * (it runs on India time for every account today), on days counted from today, so "today" always has four visits whenever the
 * sample account is opened.
 */
export type DemoVisit = {
    key: string;
    dealId: string;
    dayOffset: number;
    hour: number;
    minute: number;
    durationMinutes: 30 | 45 | 60;
    /**
     * `auto` is marked done once its end time has passed. `open` is never
     * marked, so after it ends it waits for the broker to say how it went.
     */
    outcome: "auto" | "open" | "completed" | "no_show" | "cancelled";
    notes: string;
    bookedDaysAgo: number;
};

export const DEMO_VISITS: DemoVisit[] = [
    // Today
    {
        key: "v01",
        dealId: "dl_006",
        dayOffset: 0,
        hour: 10,
        minute: 0,
        durationMinutes: 45,
        outcome: "auto",
        notes: "Meet at the Tower B lobby. Keys are with the security desk.",
        bookedDaysAgo: 2,
    },
    {
        key: "v02",
        dealId: "dl_003",
        dayOffset: 0,
        hour: 12,
        minute: 30,
        durationMinutes: 30,
        outcome: "auto",
        notes: "Second visit. Her father is coming to see the building.",
        bookedDaysAgo: 3,
    },
    {
        key: "v03",
        dealId: "dl_004",
        dayOffset: 0,
        hour: 16,
        minute: 0,
        durationMinutes: 45,
        outcome: "auto",
        notes: "Final walkthrough with his wife before they sign.",
        bookedDaysAgo: 2,
    },
    {
        key: "v04",
        dealId: "dl_002",
        dayOffset: 0,
        hour: 18,
        minute: 0,
        durationMinutes: 60,
        outcome: "open",
        notes: "His parents are joining. Arjun will open the villa himself.",
        bookedDaysAgo: 1,
    },
    // Coming up
    {
        key: "v05",
        dealId: "dl_010",
        dayOffset: 1,
        hour: 15,
        minute: 0,
        durationMinutes: 45,
        outcome: "open",
        notes: "Booked again after the missed visit. Elena will arrange terrace access.",
        bookedDaysAgo: 1,
    },
    {
        key: "v06",
        dealId: "dl_001",
        dayOffset: 1,
        hour: 17,
        minute: 30,
        durationMinutes: 45,
        outcome: "open",
        notes: "Meeting at the flat to settle the price. Emma joins on a video call.",
        bookedDaysAgo: 1,
    },
    {
        key: "v07",
        dealId: "dl_007",
        dayOffset: 2,
        hour: 11,
        minute: 0,
        durationMinutes: 60,
        outcome: "open",
        notes: "Second visit with her husband. Show townhouses 14 and 16.",
        bookedDaysAgo: 0,
    },
    {
        key: "v08",
        dealId: "dl_008",
        dayOffset: 3,
        hour: 11,
        minute: 0,
        durationMinutes: 60,
        outcome: "open",
        notes: "Meet at the community gate at 10:45. Carry a copy of the survey.",
        bookedDaysAgo: 2,
    },
    // Earlier
    {
        key: "v09",
        dealId: "dl_007",
        dayOffset: -1,
        hour: 18,
        minute: 30,
        durationMinutes: 45,
        outcome: "open",
        notes: "First visit, after her office hours.",
        bookedDaysAgo: 3,
    },
    {
        key: "v10",
        dealId: "dl_012",
        dayOffset: -1,
        hour: 17,
        minute: 0,
        durationMinutes: 30,
        outcome: "cancelled",
        notes: "Maria had a school event. She wants Saturday morning instead.",
        bookedDaysAgo: 4,
    },
    {
        key: "v11",
        dealId: "dl_010",
        dayOffset: -2,
        hour: 16,
        minute: 0,
        durationMinutes: 45,
        outcome: "no_show",
        notes: "His flight was delayed. Booked again for tomorrow.",
        bookedDaysAgo: 5,
    },
    {
        key: "v12",
        dealId: "dl_004",
        dayOffset: -3,
        hour: 18,
        minute: 0,
        durationMinutes: 45,
        outcome: "completed",
        notes: "Liked the layout and the school bus stop at the gate.",
        bookedDaysAgo: 6,
    },
    {
        key: "v13",
        dealId: "dl_002",
        dayOffset: -4,
        hour: 10,
        minute: 30,
        durationMinutes: 60,
        outcome: "completed",
        notes: "Spent most of the hour in the garden. Asked for the HOA documents.",
        bookedDaysAgo: 7,
    },
    {
        key: "v14",
        dealId: "dl_003",
        dayOffset: -5,
        hour: 11,
        minute: 0,
        durationMinutes: 30,
        outcome: "completed",
        notes: "Loved the morning light. Asked about the parking spot.",
        bookedDaysAgo: 8,
    },
    {
        key: "v15",
        dealId: "dl_001",
        dayOffset: -6,
        hour: 17,
        minute: 0,
        durationMinutes: 45,
        outcome: "completed",
        notes: "Saw the flat at sunset. Made an offer two days later.",
        bookedDaysAgo: 9,
    },
    {
        key: "v16",
        dealId: "dl_005",
        dayOffset: -7,
        hour: 15,
        minute: 30,
        durationMinutes: 30,
        outcome: "completed",
        notes: "Measured the frontage and checked the exhaust route with her contractor.",
        bookedDaysAgo: 10,
    },
    {
        key: "v17",
        dealId: "dl_017",
        dayOffset: -16,
        hour: 11,
        minute: 0,
        durationMinutes: 30,
        outcome: "completed",
        notes: "Final walkthrough before closing.",
        bookedDaysAgo: 18,
    },
    {
        key: "v18",
        dealId: "dl_018",
        dayOffset: -27,
        hour: 19,
        minute: 0,
        durationMinutes: 30,
        outcome: "completed",
        notes: "Agreed on the spot. Moved in the following week.",
        bookedDaysAgo: 29,
    },
    // Second looks, so a deal in the visit stage still has a date once today's visit is over
    {
        key: "v19",
        dealId: "dl_006",
        dayOffset: 4,
        hour: 11,
        minute: 30,
        durationMinutes: 45,
        outcome: "auto",
        notes: "Second look with her flatmate before she decides.",
        bookedDaysAgo: 0,
    },
    {
        key: "v20",
        dealId: "dl_003",
        dayOffset: 5,
        hour: 17,
        minute: 0,
        durationMinutes: 30,
        outcome: "auto",
        notes: "Her husband is flying in to see the flat.",
        bookedDaysAgo: 0,
    },
];

export type DemoVisitTimes = { startsAt: string; endsAt: string; bookedAt: string };

export function demoVisitTimes(visit: DemoVisit): DemoVisitTimes {
    const startsAt = indiaDayAt(visit.dayOffset, visit.hour, visit.minute);
    return {
        startsAt,
        endsAt: new Date(Date.parse(startsAt) + visit.durationMinutes * 60_000).toISOString(),
        bookedAt: daysAgo(Math.max(visit.bookedDaysAgo, -visit.dayOffset), 3),
    };
}

/** The API status a demo visit carries right now. */
export function demoVisitStatus(
    visit: DemoVisit,
    now = Date.now(),
): "scheduled" | "confirmed" | "completed" | "no_show" | "cancelled" {
    if (visit.outcome === "completed" || visit.outcome === "no_show") return visit.outcome;
    if (visit.outcome === "cancelled") return "cancelled";
    if (visit.outcome === "auto" && Date.parse(demoVisitTimes(visit).endsAt) <= now) {
        return "completed";
    }
    return visit.dayOffset >= 2 ? "scheduled" : "confirmed";
}

/** The deal's next booked visit that has not started yet, if any. */
export function nextDemoVisitAt(dealId: string, now = Date.now()): string | null {
    const upcoming = DEMO_VISITS.filter(
        (visit) => visit.dealId === dealId && visit.outcome !== "cancelled",
    )
        .map((visit) => demoVisitTimes(visit).startsAt)
        .filter((startsAt) => Date.parse(startsAt) > now)
        .sort();
    return upcoming[0] ?? null;
}
