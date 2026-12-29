import assert from "node:assert/strict";
import test from "node:test";

import { getNotificationDetail, getNotificationDisplayContent } from "./display-content";

test("removes repeated visit title while preserving the API's scheduled details", () => {
    assert.deepEqual(
        getNotificationDisplayContent({
            type: "visit_approved",
            title: "Visit approved",
            body: "Visit approved — 12 Oct, 01:00 pm",
        }),
        { title: "Visit approved", body: "12 Oct, 01:00 pm" },
    );
});

test("does not remove distinct offer context or invent missing content", () => {
    assert.deepEqual(
        getNotificationDisplayContent({
            type: "offer_accepted",
            title: "Offer accepted",
            body: "The owner accepted your offer.",
        }),
        { title: "Offer accepted", body: "The owner accepted your offer." },
    );
    assert.deepEqual(
        getNotificationDisplayContent({ type: "system", title: "Update", body: null }),
        { title: "Update", body: null },
    );
});

test("removes exact duplicates but preserves longer words and event facts", () => {
    assert.equal(
        getNotificationDisplayContent({ type: "system", title: "Visit", body: "Visitor arrived" })
            .body,
        "Visitor arrived",
    );
    assert.equal(
        getNotificationDisplayContent({
            type: "system",
            title: "Offer accepted",
            body: "offer accepted",
        }).body,
        null,
    );
});

test("uses the API's deal event as the heading instead of generic congratulations", () => {
    assert.deepEqual(
        getNotificationDisplayContent({
            type: "deal_closed",
            title: "Congratulations",
            body: "Deal closed",
        }),
        { title: "Deal closed", body: null },
    );
});

const visitReminder = {
    type: "visit_reminder",
    title: "Visit reminder",
    body: "1 BHK · Nanpura with Asac Trader · In 27 min · Today, 1:30 PM",
    // 1:30 PM IST on 24 Dec 2026.
    metadata: { startsAt: "2026-12-24T08:00:00.000Z" },
};

test("a visit reminder's timing follows the clock, not the send time", () => {
    const at = (iso: string) => getNotificationDetail(visitReminder, new Date(iso));
    const line = "1 BHK · Nanpura with Asac Trader";
    assert.equal(at("2026-12-23T08:00:00Z"), `${line} · In 1 day · Tomorrow, 1:30 PM`);
    assert.equal(at("2026-12-24T07:50:00Z"), `${line} · In 10 min · Today, 1:30 PM`);
    assert.equal(at("2026-12-24T08:00:30Z"), `${line} · Starting now · Today, 1:30 PM`);
    assert.equal(at("2026-12-24T09:00:00Z"), `${line} · Today, 1:30 PM`);
    assert.equal(at("2026-12-25T09:00:00Z"), `${line} · Yesterday, 1:30 PM`);
    assert.equal(at("2026-12-26T07:00:00Z"), `${line} · 2 days ago, 1:30 PM`);
    assert.equal(at("2026-12-31T09:00:00Z"), `${line} · 7 days ago, 1:30 PM`);
    assert.equal(at("2027-01-01T09:00:00Z"), `${line} · 24 Dec 2026, 1:30 PM`);
    assert.equal(at("2027-01-05T09:00:00Z"), `${line} · 24 Dec 2026, 1:30 PM`);
});

test("a reminder older than 7 days shows its date", () => {
    const older = { ...visitReminder, metadata: { startsAt: "2026-12-10T08:00:00.000Z" } };
    assert.equal(
        getNotificationDetail(older, new Date("2026-12-18T06:00:00Z")),
        "1 BHK · Nanpura with Asac Trader · 10 Dec, 1:30 PM",
    );
});

test("a task reminder keeps its lead and shows the real start or due day", () => {
    const now = new Date("2026-12-24T08:00:00Z");
    const task = { type: "task_reminder", title: "Task reminder" };
    assert.equal(
        getNotificationDetail(
            {
                ...task,
                body: "Call Aarav · At task start · Today, 12:06 PM",
                metadata: { kind: "start", minutes: 0, at: "2026-12-22T06:36:00.000Z" },
            },
            now,
        ),
        "Call Aarav · At task start · 2 days ago, 12:06 PM",
    );
    assert.equal(
        getNotificationDetail(
            {
                ...task,
                body: "Call Aarav · 30 min before due · Today, 12:06 PM",
                metadata: { kind: "due", minutes: 30, at: "2026-12-23T06:06:00.000Z" },
            },
            now,
        ),
        "Call Aarav · 30 min before due · Yesterday, 12:06 PM",
    );
});

test("a reminder without a stored time keeps the server's wording", () => {
    assert.equal(
        getNotificationDetail({ ...visitReminder, metadata: null }, new Date()),
        visitReminder.body,
    );
});
