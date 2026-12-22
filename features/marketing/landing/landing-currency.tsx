"use client";

import { createContext, type ReactNode, useContext } from "react";

import { type Currency, DEFAULT_CURRENCY, usesIndianNumbering } from "@/lib/format/currency";
import { formatSampleAmount, formatSampleRange } from "@/lib/format/sample-amount";
import { useCountries } from "@/hooks/use-locations";
import { useSuggestedCountryIso2 } from "@/hooks/use-suggested-country";

const LandingCurrencyContext = createContext<Currency>(DEFAULT_CURRENCY);

/**
 * The currency every sample amount on the landing page is shown in: the
 * visitor's country's, from their location.
 *
 * The server resolves it from the edge geo header when it can, so the first
 * paint is already right. Without one (local dev, a host with no geo header)
 * the browser looks the country up from the IP, then the device, and maps it
 * through the same country list signup uses. Rupees until it knows.
 */
export function LandingCurrencyProvider({
    serverCurrency,
    geoCountryIso2,
    children,
}: {
    /** Resolved on the server; null when it could not tell. */
    serverCurrency: Currency | null;
    geoCountryIso2: string;
    children: ReactNode;
}) {
    const needsLookup = !serverCurrency;
    // The server only resolves a currency when it knows the country, so with
    // one in hand this returns `geoCountryIso2` and starts no IP lookup.
    const countryIso2 = useSuggestedCountryIso2(geoCountryIso2);
    const { data: countries } = useCountries({
        enabled: needsLookup && Boolean(countryIso2),
    });

    const currency =
        serverCurrency ??
        countries?.find((country) => country.iso2 === countryIso2)?.currency ??
        DEFAULT_CURRENCY;
    const active = currency.code ? currency : DEFAULT_CURRENCY;

    return (
        <LandingCurrencyContext.Provider value={active}>{children}</LandingCurrencyContext.Provider>
    );
}

export function useLandingCurrency(): Currency {
    return useContext(LandingCurrencyContext);
}

/** A sample amount, written in rupees, shown in the visitor's currency. */
export function SampleAmount({ inr }: { inr: number }) {
    return <>{formatSampleAmount(inr, useLandingCurrency())}</>;
}

/** A sample range, e.g. `₹4 Cr to ₹5 Cr` / `$4M to $5M`. */
export function SampleRange({ fromInr, toInr }: { fromInr: number; toInr: number }) {
    return <>{formatSampleRange(fromInr, toInr, useLandingCurrency())}</>;
}

/** The "prices the way you say them" line, in the visitor's own notation. */
export function ShortAmountsCopy() {
    const currency = useLandingCurrency();
    const examples = `${formatSampleAmount(3_500_000, currency)} or ${formatSampleAmount(48_000_000, currency)}`;
    return usesIndianNumbering(currency) ? (
        <>Amounts show in lakh and crore, such as {examples}, so nobody has to count zeros.</>
    ) : (
        <>Amounts show in short form, such as {examples}, so nobody has to count zeros.</>
    );
}
