import type { UserMarket } from "@/lib/auth/session";
import type { Currency } from "@/lib/format/currency";

/**
 * Where the demo account works and what it is billed in: one independent
 * broker in Miami, Florida, priced in US dollars. Every amount in this folder
 * is a plain dollar figure. The `…Inr` field names are the app's own legacy
 * names for "an amount in the account's currency"; they do not mean rupees here.
 *
 * The broker carries the product owner's name for landing screenshots; every
 * client, owner and record around them is made up.
 */
export const DEMO_CURRENCY: Currency = {
    code: "USD",
    symbol: "$",
    name: "US Dollar",
    decimalDigits: 2,
};

export const DEMO_MARKET: UserMarket = {
    id: "country-us",
    name: "United States",
    iso2: "US",
    emoji: "🇺🇸",
    currency: DEMO_CURRENCY,
};

export const DEMO_REGION = {
    country: DEMO_MARKET.name,
    state: "Florida",
    city: "Miami",
} as const;

export const DEMO_BROKER = {
    firstName: "Zeet",
    fullName: "Zeet Patel",
    email: "zeet.patel@example.com",
    /** A made-up number in the range kept for fiction. */
    phone: "+1 305 555 0100",
    /** The same number without its country code, as the profile form shows it. */
    phoneNational: "3055550100",
    /** No photo: the header shows the broker's initials. */
    avatarUrl: null,
    publicSlug: "zeet-patel",
    licenseNumber: "SL3412870",
    serviceAreas: ["Brickell", "Edgewater", "Coconut Grove", "Downtown Doral"],
    bio: "Homes, shops and offices to buy or rent across Brickell, Edgewater and Coconut Grove. Six years of sales and leases in Miami.",
} as const;

/** `+13055550114` from the spaced form the demo people are written in. */
export const demoPhoneE164 = (phone: string): string => `+${phone.replace(/\D/g, "")}`;
