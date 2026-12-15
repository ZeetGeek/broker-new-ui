import assert from "node:assert/strict";
import test from "node:test";

import { percentOfInr } from "@/lib/calc/percent-of";

test("an exact half rupee rounds up, as the API locks it", () => {
    // Float maths gives 17,882 here.
    assert.equal(percentOfInr(15_55_000, 1.15), 17_883);
});

test("ordinary commissions are unchanged", () => {
    assert.equal(percentOfInr(63_00_000, 2), 1_26_000);
    assert.equal(percentOfInr(1_00_00_000, 1.5), 1_50_000);
    assert.equal(percentOfInr(4_00_000, 2), 8_000);
    assert.equal(percentOfInr(999, 0.5), 5);
});

test("large crore amounts stay exact", () => {
    // ₹2,24,99,99,999.98 → ₹2,25,00,00,000.
    assert.equal(percentOfInr(99_999_999_999, 2.25), 2_250_000_000);
    assert.equal(percentOfInr(2_00_00_00_000, 1.75), 3_50_00_000);
});

test("no amount or no percent is zero", () => {
    assert.equal(percentOfInr(0, 2), 0);
    assert.equal(percentOfInr(50_00_000, 0), 0);
    assert.equal(percentOfInr(Number.NaN, 2), 0);
});
