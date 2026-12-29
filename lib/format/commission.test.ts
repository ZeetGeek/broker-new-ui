import assert from "node:assert/strict";
import test from "node:test";

import { formatCommission, formatCommissionTick } from "@/lib/format/commission";
import { type Currency, DEFAULT_CURRENCY, setActiveCurrency } from "@/lib/format/currency";

const USD: Currency = { code: "USD", symbol: "$" };
const AED: Currency = { code: "AED", symbol: "AED" };

test("INR commission stays in lakh / crore", () => {
    assert.equal(formatCommission(125_000, false, DEFAULT_CURRENCY), "₹1.25 lakh");
    assert.equal(formatCommission(12_500_000, true, DEFAULT_CURRENCY), "₹1.25Cr");
    assert.equal(formatCommission(45_500, true, DEFAULT_CURRENCY), "₹45.5k");
    assert.equal(formatCommission(45_500, false, DEFAULT_CURRENCY), "₹45,500");
    assert.equal(formatCommissionTick(600_000, DEFAULT_CURRENCY), "₹6L");
    assert.equal(formatCommissionTick(15_000_000, DEFAULT_CURRENCY), "₹1.5Cr");
});

test("other currencies use their own symbol and K / M", () => {
    assert.equal(formatCommission(125_000, false, USD), "$125,000");
    assert.equal(formatCommission(12_500, true, USD), "$12.5K");
    assert.equal(formatCommission(1_250_000, true, USD), "$1.25M");
    assert.equal(formatCommission(850, true, USD), "$850");
    assert.equal(formatCommission(12_500, true, AED), "AED 12.5K");
    assert.equal(formatCommissionTick(0, USD), "$0");
    assert.equal(formatCommissionTick(50_000, USD), "$50K");
});

test("commission follows the account currency by default", (t) => {
    t.after(() => setActiveCurrency(null));
    setActiveCurrency(USD);
    assert.equal(formatCommission(125_000), "$125,000");
    assert.equal(formatCommissionTick(125_000), "$125K");
});
