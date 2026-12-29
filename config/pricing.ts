/**
 * The one paid plan, "Broker". Decided by the product owner (December 2026).
 * Change prices, the trial or the founding offer here only; the landing page,
 * its FAQ, the structured data and the terms all read from this file.
 *
 * Billing (Razorpay) is not built yet: today these values only drive what the
 * public pages say.
 */

/** Days of the full product a new account gets free. No card needed. */
export const TRIAL_DAYS = 60;

/**
 * How many brokers get the founding price. One pool worldwide. Each founding
 * broker keeps that price for as long as they stay subscribed.
 */
export const FOUNDING_PLACES = 50;

/** Months a yearly subscription does not charge for: a year costs 12 minus this. */
export const YEARLY_FREE_MONTHS = 2;

/**
 * Monthly prices by billing currency. India pays in rupees; every other country
 * pays in US dollars.
 */
export const PLAN_PRICES = {
    INR: { founding: 499, standard: 799 },
    USD: { founding: 9, standard: 19 },
} as const;

export type BillingCurrency = keyof typeof PLAN_PRICES;

/**
 * Founding places already taken, counted from real paid subscriptions.
 * `null` hides the "places left" counter on the landing page. Never put a
 * guessed number here: update it by hand from real subscriptions until the
 * backend sends the live count.
 */
export const FOUNDING_CLAIMED: number | null = null;
