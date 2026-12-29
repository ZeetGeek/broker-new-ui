import assert from "node:assert/strict";
import test from "node:test";

import { mapVisitPropertyOption } from "@/lib/api/broker-visits-map";
import { ApiError } from "@/lib/api/client";
import { type BookableLead, type BrokerVisit, mapShowing } from "@/lib/api/site-visits";

import {
    bookableDates,
    clientsForProperty,
    customDateLimits,
    dateRangesForTab,
    DURATION_CHIPS,
    effectiveDateRange,
    EMPTY_DRAFT,
    getVisitActions,
    isTimeTaken,
    matchIntent,
    parseScheduleIntent,
    propertiesForClient,
    remindersForStart,
    rescheduleDraft,
    resolveScheduleIntent,
    upcomingStarts,
    validateVisitDraft,
    visitErrorMessage,
    visitReminderAt,
    visitReminderLabel,
    visitReminders,
    visitState,
} from "@/features/new-site-visits/model";

// 2030-01-02 10:00 IST.
const START = "2030-01-02T04:30:00.000Z";
const END = "2030-01-02T05:15:00.000Z";
const before = Date.parse(START) - 60_000;

const visit: BrokerVisit = {
    id: "v1",
    leadId: "lead-1",
    clientId: "client-1",
    clientName: "Ravi",
    clientPhone: null,
    ownerName: null,
    ownerAvatarUrl: null,
    propertyId: "prop-1",
    propertyTitle: "Shanti Flat",
    locality: "Vesu",
    city: "Surat",
    isExclusive: true,
    startsAt: START,
    endsAt: END,
    durationMinutes: 45,
    status: "confirmed",
    notes: "",
    bookedAt: "2030-01-01T00:00:00.000Z",
    updatedAt: "2030-01-01T00:00:00.000Z",
    reminders: [60, 15],
};

const leads: BookableLead[] = [
    {
        leadId: "lead-1",
        clientId: "client-1",
        clientName: "Ravi",
        propertyId: "prop-1",
        propertyTitle: "Shanti Flat",
    },
    {
        leadId: "lead-2",
        clientId: "client-1",
        clientName: "Ravi",
        propertyId: "prop-2",
        propertyTitle: "Green Villa",
    },
];

test("a visit is Running from its start and Needs update from its end", () => {
    assert.equal(visitState(visit, before), "upcoming");
    assert.equal(visitState(visit, Date.parse(START)), "running");
    assert.equal(visitState(visit, Date.parse(END)), "needs_update");
});

test("a marked or cancelled visit keeps its state whatever the time", () => {
    assert.equal(visitState({ ...visit, status: "completed" }, before), "completed");
    assert.equal(visitState({ ...visit, status: "no_show" }, before), "not_attended");
    assert.equal(visitState({ ...visit, status: "cancelled" }, Date.parse(END)), "cancelled");
});

test("actions follow the visit's state", () => {
    assert.deepEqual(getVisitActions(visit, before), ["reschedule", "cancelled"]);
    assert.deepEqual(getVisitActions(visit, Date.parse(START)), [
        "completed",
        "not_attended",
        "reschedule",
        "cancelled",
    ]);
    assert.deepEqual(getVisitActions({ ...visit, status: "completed" }, before), ["not_attended"]);
    assert.deepEqual(getVisitActions({ ...visit, status: "no_show" }, before), ["completed"]);
    assert.deepEqual(getVisitActions({ ...visit, status: "cancelled" }, before), ["view"]);
});

test("visits on an owner's listing cannot be rescheduled", () => {
    assert.deepEqual(getVisitActions({ ...visit, isExclusive: false }, before), ["cancelled"]);
});

test("a deleted client's started visit can be marked but not moved", () => {
    const deleted = { ...visit, isClientDeleted: true };
    assert.deepEqual(getVisitActions(deleted, Date.parse(START)), [
        "completed",
        "not_attended",
        "cancelled",
    ]);
});

test("a length chip must be chosen", () => {
    const errors = validateVisitDraft(
        {
            ...EMPTY_DRAFT,
            leadId: "lead-1",
            clientId: "client-1",
            propertyId: "prop-1",
            date: "2030-01-02",
            startAt: START,
        },
        before,
    );
    assert.equal(errors.durationMinutes, "Choose a visit length.");
});

test("a new visit needs a client, property, date and start time", () => {
    const errors = validateVisitDraft(EMPTY_DRAFT, before);
    assert.equal(errors.clientId, "Choose a client.");
    assert.equal(errors.propertyId, "Choose a property.");
    assert.equal(errors.date, "Choose a visit date.");
    assert.equal(errors.startAt, "Choose a start time.");
});

test("a start time that has passed is rejected", () => {
    const errors = validateVisitDraft(
        { ...rescheduleDraft(visit, before), durationMinutes: 30 },
        Date.parse(START) + 1,
    );
    assert.equal(errors.startAt, "Pick a time in the future.");
});

test("a complete draft is valid", () => {
    assert.deepEqual(validateVisitDraft({ ...rescheduleDraft(visit, before) }, before, START), {});
});

test("reschedule starts from the visit's own length and time", () => {
    const draft = rescheduleDraft(visit, before);
    assert.equal(draft.durationMinutes, 45);
    assert.equal(draft.date, "2030-01-02");
    assert.equal(draft.startAt, START);
    assert.equal(draft.leadId, "lead-1");
});

test("length chips are 15 min, 30 min, 45 min and 1 hour", () => {
    assert.deepEqual(
        DURATION_CHIPS.map((chip) => [chip.value, chip.label]),
        [
            [15, "15 min"],
            [30, "30 min"],
            [45, "45 min"],
            [60, "1 hour"],
        ],
    );
});

test("the pipeline link opens scheduling only with schedule=1", () => {
    assert.deepEqual(parseScheduleIntent(new URLSearchParams("schedule=1&leadId=lead-1")), {
        leadId: "lead-1",
    });
    assert.equal(parseScheduleIntent(new URLSearchParams("leadId=lead-1")), null);
});

test("the pipeline link finds the deal by id, then by client and property", () => {
    assert.equal(matchIntent({ leadId: "lead-2" }, leads)?.propertyId, "prop-2");
    assert.equal(
        matchIntent({ clientId: "client-1", propertyId: "prop-2" }, leads)?.leadId,
        "lead-2",
    );
});

test("a deal that can't be booked here matches nothing", () => {
    assert.equal(matchIntent({ leadId: "closed-deal" }, leads), null);
    assert.equal(matchIntent({ clientId: "client-1" }, leads), null);
});

test("bookable dates are today and the next 13 IST days", () => {
    const dates = bookableDates(Date.parse("2030-01-01T20:00:00Z"));
    assert.equal(dates.length, 14);
    assert.equal(dates[0], "2030-01-02");
    assert.equal(dates[13], "2030-01-15");
});

test("multiple and custom visit reminders keep distinct IST instants and readable labels", () => {
    const reminders = visitReminders({ startsAt: START, reminders: [0, 15, 90, 1440, 90] });
    assert.deepEqual(
        reminders.map(({ minutes, at }) => ({ minutes, at })),
        [
            { minutes: 1440, at: "2030-01-01T04:30:00.000Z" },
            { minutes: 90, at: "2030-01-02T03:00:00.000Z" },
            { minutes: 15, at: "2030-01-02T04:15:00.000Z" },
            { minutes: 0, at: "2030-01-02T04:30:00.000Z" },
        ],
    );
    assert.equal(visitReminderLabel(90), "1 hour 30 minutes before");
    assert.equal(visitReminderLabel(0), "At visit time");
    assert.equal(visitReminderAt(START, -1), null);
    assert.equal(visitReminderAt("invalid", 30), null);
});

test("rescheduling an overdue visit from an earlier day starts on today with no time", () => {
    const draft = rescheduleDraft(visit, Date.parse("2030-01-05T04:30:00.000Z"));
    assert.equal(draft.date, "2030-01-05");
    assert.equal(draft.startAt, "");
    assert.equal(draft.durationMinutes, 45);
});

test("the pipeline link reschedules the deal's booked visit only when the deal is bookable", () => {
    assert.deepEqual(resolveScheduleIntent({ leadId: "lead-1" }, leads, visit), {
        kind: "reschedule",
        visit,
    });
    assert.deepEqual(resolveScheduleIntent({ leadId: "lead-1" }, leads, null), {
        kind: "schedule",
        intent: leads[0],
        intentMissed: false,
    });
    assert.deepEqual(resolveScheduleIntent({ leadId: "closed-deal" }, leads, visit), {
        kind: "schedule",
        intent: null,
        intentMissed: true,
    });
});

test("save errors never show server addresses or internal failures", () => {
    assert.equal(
        visitErrorMessage(new ApiError("Unable to reach the server at http://api.local", 0)),
        "You're offline. Check your internet and try again.",
    );
    assert.equal(
        visitErrorMessage(new ApiError("Internal server error", 500)),
        "Something went wrong on our side. Try again in a minute.",
    );
    assert.equal(
        visitErrorMessage(new ApiError("That time on Flat is already booked", 400)),
        "That time on Flat is already booked",
    );
    assert.equal(
        visitErrorMessage(new Error("boom")),
        "Couldn't save. Check your internet and try again.",
    );
});

test("only a taken time clears the chosen start", () => {
    assert.equal(isTimeTaken(new ApiError("That time on Flat is already booked", 400)), true);
    assert.equal(isTimeTaken(new ApiError("x", 400, { code: "BROKER_TIME_CONFLICT" })), true);
    assert.equal(isTimeTaken(new ApiError("Unable to reach the server", 0)), false);
});

test("a new visit starts with the 30-minute reminder", () => {
    assert.deepEqual(EMPTY_DRAFT.reminders, [30]);
});

test("rescheduling keeps the visit's saved reminders", () => {
    assert.deepEqual(rescheduleDraft(visit, before).reminders, [60, 15]);
});

test("a visit from the API without reminders shows the 30-minute default", () => {
    const mapped = mapShowing({
        id: "s1",
        leadId: "lead-1",
        propertyId: "prop-1",
        visitSlotId: null,
        scheduledDate: START,
        endAt: END,
        status: "confirmed",
        notes: null,
        createdAt: START,
    });
    assert.deepEqual(mapped.reminders, [30]);
    assert.deepEqual(
        mapShowing({
            ...{
                id: "s1",
                leadId: "lead-1",
                propertyId: "prop-1",
                visitSlotId: null,
                scheduledDate: START,
                endAt: END,
                status: "confirmed",
                notes: null,
                createdAt: START,
            },
            reminders: [15],
        }).reminders,
        [15],
    );
});

test("a visit needs at least one reminder", () => {
    const errors = validateVisitDraft({ ...rescheduleDraft(visit, before), reminders: [] }, before);
    assert.equal(errors.reminders, "Keep at least one reminder for this visit.");
});

test("picking a near start time drops reminders that have already passed", () => {
    // 10:00 IST visit, now 09:50 IST: the 30- and 15-minute reminders are gone.
    const now = Date.parse(START) - 10 * 60_000;
    assert.deepEqual(remindersForStart([30, 15, 5], START, now), [5]);
    assert.deepEqual(remindersForStart([30], START, now), [0]);
    assert.deepEqual(
        remindersForStart([60, 30], START, Date.parse(START) - 2 * 3_600_000),
        [60, 30],
    );
});

test("free start times that have passed while the form is open are hidden", () => {
    const later = "2030-01-02T05:00:00.000Z";
    assert.deepEqual(upcomingStarts([START, later], Date.parse(START)), [later]);
});

test("a new time cannot keep a reminder that has already passed", () => {
    const now = Date.parse(START) - 10 * 60_000;
    const draft = {
        ...EMPTY_DRAFT,
        leadId: "lead-1",
        clientId: "client-1",
        propertyId: "prop-1",
        durationMinutes: 30 as const,
        date: "2030-01-02",
        startAt: START,
        reminders: [30],
    };
    assert.match(validateVisitDraft(draft, now).reminders ?? "", /already passed/);
    // Rescheduling only notes or reminders keeps reminders that were already sent.
    assert.equal(validateVisitDraft(draft, now, START).reminders, undefined);
});

test("the property filter lists only the chosen client's properties", () => {
    const options = [
        { id: "p1", title: "Shanti Flat", clientIds: ["c1"] },
        { id: "p2", title: "Green Villa", clientIds: ["c1", "c2"] },
        { id: "p3", title: "Old Office" },
    ];
    assert.deepEqual(
        propertiesForClient(options, "c2").map((option) => option.id),
        ["p2"],
    );
    // No client chosen, or links not sent by an older API: every property.
    assert.deepEqual(
        propertiesForClient(options, "").map((option) => option.id),
        ["p1", "p2", "p3"],
    );
    assert.deepEqual(
        propertiesForClient([{ id: "p3", title: "Old Office" }], "c1").map((o) => o.id),
        ["p3"],
    );
});

test("the client filter lists only clients with visits at the chosen property", () => {
    const clients = [
        { id: "c1", name: "Asha" },
        { id: "c2", name: "Zara" },
        { id: "c3", name: "Ravi" },
    ];
    const properties = [
        { id: "p1", title: "Shanti Flat", clientIds: ["c1"] },
        { id: "p2", title: "Green Villa", clientIds: ["c1", "c2"] },
    ];
    assert.deepEqual(
        clientsForProperty(clients, properties, "p2").map((client) => client.id),
        ["c1", "c2"],
    );
    assert.deepEqual(
        clientsForProperty(clients, properties, "").map((client) => client.id),
        ["c1", "c2", "c3"],
    );
    // Links not sent by an older API: every client stays available.
    assert.deepEqual(
        clientsForProperty(clients, [{ id: "p2", title: "Green Villa" }], "p2").map(
            (client) => client.id,
        ),
        ["c1", "c2", "c3"],
    );
});

test("a property filter option carries the listing details the picker shows", () => {
    const option = mapVisitPropertyOption({
        id: "p1",
        title: "Shanti Flat",
        clientIds: ["c1"],
        city: "Jaipur",
        address: "Sindhi Camp, Jaipur",
        salePrice: "8500000",
        monthlyRent: "25000",
        transactionType: "both",
        propertyType: "residential",
        subtype: "apartment",
        bhkConfig: "two_bhk",
        bedrooms: null,
        areaSqft: 950,
        coverImage: "front.jpg",
        commissionPercent: 2,
        commissionAmount: null,
    });
    assert.deepEqual(option, {
        id: "p1",
        title: "Shanti Flat",
        clientIds: ["c1"],
        locality: "Sindhi Camp",
        city: "Jaipur",
        imageUrl: "front.jpg",
        propertyTypeLabel: "apartment",
        areaSqft: 950,
        bhk: 2,
        saleAmountInr: 8500000,
        rentAmountInr: 25000,
        commissionPercent: 2,
        commissionAmountInr: null,
    });
    // A title-only option from an older API still maps cleanly.
    assert.deepEqual(mapVisitPropertyOption({ id: "p2", title: "Green Villa" }), {
        id: "p2",
        title: "Green Villa",
        clientIds: undefined,
        locality: undefined,
        city: undefined,
        imageUrl: undefined,
        propertyTypeLabel: undefined,
        areaSqft: null,
        bhk: null,
        saleAmountInr: null,
        rentAmountInr: null,
        commissionPercent: null,
        commissionAmountInr: null,
    });
});

test("date presets only offer ranges that can match the status", () => {
    const values = (tab: Parameters<typeof dateRangesForTab>[0]) =>
        dateRangesForTab(tab).map((range) => range.value);
    assert.deepEqual(values("upcoming"), ["next7", "today", "tomorrow", "all", "custom"]);
    assert.deepEqual(values("running"), []);
    for (const tab of ["needs_update", "completed", "not_attended"] as const)
        assert.deepEqual(values(tab), ["today", "past30", "all", "custom"]);
    assert.equal(values("cancelled").length, 6);
});

test("a preset that can't apply falls back to the status default", () => {
    assert.equal(effectiveDateRange("upcoming", "past30"), "all");
    assert.equal(effectiveDateRange("completed", "next7"), "past30");
    assert.equal(effectiveDateRange("running", "today"), "all");
    assert.equal(effectiveDateRange("upcoming", "tomorrow"), "tomorrow");
    assert.equal(effectiveDateRange("needs_update", ""), "all");
});

test("custom dates stay on the side of today the status lives on", () => {
    const now = Date.parse("2030-01-02T04:30:00.000Z");
    assert.deepEqual(customDateLimits("upcoming", now), { min: "2030-01-02" });
    assert.deepEqual(customDateLimits("completed", now), { max: "2030-01-02" });
    assert.deepEqual(customDateLimits("cancelled", now), {});
});
