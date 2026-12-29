import { type BillingCurrency, PLAN_PRICES, YEARLY_FREE_MONTHS } from "@/config/pricing";

import type { Currency } from "./currency";
import { formatMoney } from "./money";

export const USD_CURRENCY: Currency = { code: "USD", symbol: "$", name: "US Dollar" };
export const INR_CURRENCY: Currency = { code: "INR", symbol: "₹", name: "Indian Rupee" };

export type BillingPeriod = "monthly" | "yearly";

export type PlanPrice = {
    billing: BillingCurrency;
    currency: Currency;
    /** Founding price for the chosen period. */
    founding: number;
    /** Standard price for the chosen period. */
    standard: number;
};

/** India is billed in rupees; every other visitor is billed in US dollars. */
export function billingCurrencyFor(currencyCode: string): BillingCurrency {
    return currencyCode.toUpperCase() === "INR" ? "INR" : "USD";
}

/** A year costs the monthly price times the months that are charged. */
export function yearlyAmount(monthly: number): number {
    return monthly * (12 - YEARLY_FREE_MONTHS);
}

/** Founding and standard prices for a visitor's currency and a billing period. */
export function planPrice(currencyCode: string, period: BillingPeriod): PlanPrice {
    const billing = billingCurrencyFor(currencyCode);
    const { founding, standard } = PLAN_PRICES[billing];
    const toPeriod = period === "yearly" ? yearlyAmount : (amount: number) => amount;
    return {
        billing,
        currency: billing === "INR" ? INR_CURRENCY : USD_CURRENCY,
        founding: toPeriod(founding),
        standard: toPeriod(standard),
    };
}

/** `₹499`, `$9`, `₹4,990`. */
export function formatPlanPrice(amount: number, currency: Currency): string {
    return formatMoney(amount, currency);
}
