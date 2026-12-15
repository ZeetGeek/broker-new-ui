/**
 * Regression: the earnings API buckets by India time (the app's calendar,
 * APP_TIME_ZONE). Periods and chart labels must follow that calendar on any
 * device, not the browser's own zone. Run west of IST so a local-time bug shows.
 */
process.env.TZ = "America/New_York";

import assert from "node:assert/strict";
import test from "node:test";

import { type EarningsReportApi, mapEarningsReport } from "@/lib/api/earnings";

import {
    bucketLabels,
    comparisonFor,
    resolveEarningsWindow,
} from "@/features/earnings/earnings-math";

// 14 Dec 2026, 15:30 in India.
const NOW = new Date("2026-12-14T10:00:00.000Z");

test("the device is west of India for these tests", () => {
    assert.equal(new Date("2026-11-30T18:30:00.000Z").getDate(), 30);
});

test("chart buckets are labelled by their India-time start", () => {
    // 1 Dec 2026 00:00 IST, as the API sends a month bucket.
    assert.deepEqual(bucketLabels(new Date("2026-11-30T18:30:00.000Z"), "month"), {
        label: "Dec",
        longLabel: "December 2026",
    });
    // Monday 30 Nov 2026 00:00 IST.
    assert.deepEqual(bucketLabels(new Date("2026-11-29T18:30:00.000Z"), "week"), {
        label: "30 Nov",
        longLabel: "Week of 30 Nov 2026",
    });
    // 1 Oct 2026 00:00 IST is Q4.
    assert.equal(bucketLabels(new Date("2026-09-30T18:30:00.000Z"), "quarter").label, "Q4 '26");
});

test("presets resolve to India-time day boundaries", () => {
    const month = resolveEarningsWindow({ preset: "this_month" }, NOW);
    assert.equal(month.from?.getTime(), Date.parse("2026-11-30T18:30:00.000Z"));
    assert.equal(month.to.getTime(), Date.parse("2026-12-14T18:29:59.999Z"));

    const lastFy = resolveEarningsWindow({ preset: "last_fy" }, NOW);
    assert.equal(lastFy.from?.getTime(), Date.parse("2025-03-31T18:30:00.000Z"));
    assert.equal(lastFy.to.getTime(), Date.parse("2026-03-31T18:29:59.999Z"));

    const comparison = comparisonFor({ preset: "this_month" }, month, NOW);
    assert.equal(comparison?.window.from?.getTime(), Date.parse("2026-10-31T18:30:00.000Z"));
    assert.equal(comparison?.window.to.getTime(), Date.parse("2026-11-14T18:29:59.999Z"));
});

test("a custom range keeps the calendar days the broker picked", () => {
    // The date picker hands back device-local midnights.
    const window = resolveEarningsWindow(
        { preset: "custom", customFrom: new Date(2026, 10, 1), customTo: new Date(2026, 10, 30) },
        NOW,
    );
    assert.equal(window.from?.getTime(), Date.parse("2026-10-31T18:30:00.000Z"));
    assert.equal(window.to.getTime(), Date.parse("2026-11-30T18:29:59.999Z"));
});

test("month labels gain the year when the India-time buckets span two years", () => {
    const bucket = (start: string) => ({
        start,
        saleInr: 0,
        rentInr: 0,
        totalInr: 0,
        closed: 0,
        lost: 0,
        lostInr: 0,
        lostReasonCounts: {},
        isToDate: false,
    });
    const window = resolveEarningsWindow({ preset: "this_month" }, NOW);
    const report = mapEarningsReport(
        {
            bucketUnit: "month",
            chartWindow: { from: "2026-11-30T18:30:00.000Z", to: "2027-01-31T18:29:59.999Z" },
            buckets: [bucket("2026-11-30T18:30:00.000Z"), bucket("2026-12-31T18:30:00.000Z")],
            lostReasonCounts: {
                price: 0,
                bought_elsewhere: 0,
                not_responding: 0,
                changed_mind: 0,
                other: 0,
            },
            lostWithoutReasonCount: 0,
            recentClosed: [],
            bestDeal: null,
            live: { topDeals: [] },
        } as unknown as EarningsReportApi,
        { window, comparison: null },
    );
    assert.deepEqual(
        report.buckets.map((b) => b.label),
        ["Dec 26", "Jan 27"],
    );
});
