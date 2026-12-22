import assert from "node:assert/strict";
import test from "node:test";

import { type Currency, DEFAULT_CURRENCY } from "@/lib/format/currency";
import { formatSampleAmount, formatSampleRange } from "@/lib/format/sample-amount";

const USD: Currency = { code: "USD", symbol: "$" };
const AED: Currency = { code: "AED", symbol: "AED" };

test("rupee samples stay in lakh and crore", () => {
    assert.equal(formatSampleAmount(48_000_000, DEFAULT_CURRENCY), "₹4.8 Cr");
    assert.equal(formatSampleAmount(9_500_000, DEFAULT_CURRENCY), "₹95 L");
    assert.equal(formatSampleAmount(46_000, DEFAULT_CURRENCY), "₹46K");
});

test("other currencies keep the scale: 1 crore reads as 1 million", () => {
    assert.equal(formatSampleAmount(48_000_000, USD), "$4.8M");
    assert.equal(formatSampleAmount(9_500_000, USD), "$950K");
    assert.equal(formatSampleAmount(322_000, USD), "$32.2K");
    assert.equal(formatSampleAmount(48_000_000, AED), "AED 4.8M");
});

test("ranges use the same rule on both ends", () => {
    assert.equal(formatSampleRange(40_000_000, 50_000_000, DEFAULT_CURRENCY), "₹4 Cr to ₹5 Cr");
    assert.equal(formatSampleRange(40_000_000, 50_000_000, USD), "$4M to $5M");
});
