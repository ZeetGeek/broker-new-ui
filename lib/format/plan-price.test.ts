import assert from "node:assert/strict";
import test from "node:test";

import { PLAN_PRICES } from "@/config/pricing";

import { billingCurrencyFor, formatPlanPrice, planPrice, yearlyAmount } from "./plan-price";

test("India is billed in rupees and everyone else in US dollars", () => {
    assert.equal(billingCurrencyFor("INR"), "INR");
    assert.equal(billingCurrencyFor("inr"), "INR");
    assert.equal(billingCurrencyFor("USD"), "USD");
    assert.equal(billingCurrencyFor("EUR"), "USD");
    assert.equal(billingCurrencyFor("AED"), "USD");
});

test("a year charges ten months", () => {
    assert.equal(yearlyAmount(499), 4990);
    assert.equal(yearlyAmount(19), 190);
});

test("monthly prices come straight from the config", () => {
    const inr = planPrice("INR", "monthly");
    assert.equal(inr.founding, PLAN_PRICES.INR.founding);
    assert.equal(inr.standard, PLAN_PRICES.INR.standard);
    assert.equal(formatPlanPrice(inr.founding, inr.currency), "₹499");

    const usd = planPrice("EUR", "monthly");
    assert.equal(usd.currency.code, "USD");
    assert.equal(formatPlanPrice(usd.founding, usd.currency), "$9");
});

test("yearly prices leave out the free months", () => {
    const inr = planPrice("INR", "yearly");
    assert.equal(inr.founding, 4990);
    assert.equal(inr.standard, 7990);
    assert.equal(formatPlanPrice(inr.standard, inr.currency), "₹7,990");
});
