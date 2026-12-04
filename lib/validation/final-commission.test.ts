import assert from "node:assert/strict";
import test from "node:test";

import { resolveFinalCommission } from "./final-commission";

test("commission uses the final agreed sale price or monthly rent", () => {
    assert.equal(resolveFinalCommission("percent", "1.25", 8_000_000).amount, 100_000);
    assert.equal(resolveFinalCommission("percent", "50", 18_000).amount, 9_000);
    assert.equal(resolveFinalCommission("percent", "2.5", 12_345).amount, 309);
    assert.equal(resolveFinalCommission("amount", "25000", 8_000_000).amount, 25_000);
});

test("commission is optional and zero is an explicit valid commission", () => {
    assert.deepEqual(resolveFinalCommission("percent", "", 100), { amount: null, error: null });
    assert.equal(resolveFinalCommission("percent", "0", 100).amount, 0);
    assert.equal(resolveFinalCommission("amount", "0", 100).amount, 0);
});

test("invalid commission cannot be saved", () => {
    assert.ok(resolveFinalCommission("amount", null, 100).error);
    for (const value of ["-1", "100.01", "101", "1000", "2.345", "Infinity", "1e2", "abc"]) {
        assert.ok(resolveFinalCommission("percent", value, 100).error, value);
    }
    for (const value of ["-100", "2.5", "100000000000"]) {
        assert.ok(resolveFinalCommission("amount", value, 100).error, value);
    }
});

test("100 percent is allowed at the upper boundary", () => {
    assert.deepEqual(resolveFinalCommission("percent", "100", 18_000), {
        amount: 18_000,
        error: null,
    });
});

test("a fixed commission cannot be more than the final price", () => {
    // Rent ₹25,000 with a "1 Cr" commission is a typo, not a deal.
    assert.ok(resolveFinalCommission("amount", "10000000", 25_000).error);
    assert.deepEqual(resolveFinalCommission("amount", "25000", 25_000), {
        amount: 25_000,
        error: null,
    });
    // No final price yet (the field checks percent alone): nothing to compare against.
    assert.equal(resolveFinalCommission("amount", "10000000", 0).error, null);
});
