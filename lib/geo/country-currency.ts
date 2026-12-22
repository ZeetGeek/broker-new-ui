import type { Currency } from "@/lib/format/currency";

import { API_URL, USE_MOCK_DATA } from "@/config";

type CountriesResponse = {
    items?: { iso2?: string; currency?: Currency | null }[];
};

/** The country list barely changes: refresh the server's copy once a day. */
const COUNTRIES_REVALIDATE_SECONDS = 24 * 60 * 60;
const LOOKUP_TIMEOUT_MS = 2000;

/**
 * The currency a country's listings are priced in, from the public country
 * list (the same one signup uses). Server-side, so a public page renders in
 * the visitor's currency on first paint. `null` when unknown or the API is
 * unreachable — the browser then works it out itself.
 */
export async function getCountryCurrency(countryIso2: string): Promise<Currency | null> {
    if (!countryIso2 || USE_MOCK_DATA) return null;
    try {
        const response = await fetch(`${API_URL}/locations/countries`, {
            next: { revalidate: COUNTRIES_REVALIDATE_SECONDS },
            signal: AbortSignal.timeout(LOOKUP_TIMEOUT_MS),
        });
        if (!response.ok) return null;
        const body = (await response.json()) as CountriesResponse;
        const currency = body.items?.find(
            (country) => country.iso2?.toUpperCase() === countryIso2.toUpperCase(),
        )?.currency;
        return currency?.code ? currency : null;
    } catch {
        return null;
    }
}
