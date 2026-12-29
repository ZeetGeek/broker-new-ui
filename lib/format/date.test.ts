import assert from "node:assert/strict";
import { test } from "node:test";

import { formatDurationUntil } from "./date";

const NOW = new Date("2026-12-07T04:29:00Z");
const label = (minutes: number) =>
    formatDurationUntil(new Date(NOW.getTime() + minutes * 60_000), NOW).label;

test("waits of a day or more count in days", () => {
    assert.equal(label(288 * 60 + 1), "in 12 days");
    assert.equal(label(1440), "in 1 day");
    assert.equal(label(1440 + 5 * 60 + 30), "in 1 day 5h");
});

test("waits under a day keep hours and minutes", () => {
    assert.equal(label(1439), "in 23h 59m");
    assert.equal(label(120), "in 2h");
    assert.equal(label(18), "in 18m");
    assert.equal(label(0), "Started");
});
