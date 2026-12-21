import { headers } from "next/headers";

/**
 * Edge headers that carry the visitor's country from their IP address.
 * Vercel first (where the app is deployed), then common CDNs in front of it.
 */
const COUNTRY_HEADERS = ["x-vercel-ip-country", "cf-ipcountry", "cloudfront-viewer-country"];

/** Codes the CDNs use for "unknown" or Tor, never a real market. */
const NOT_A_COUNTRY = new Set(["XX", "T1", "A1", "A2", "O1", "EU", "AP"]);

/** ISO2 country of the current request from its IP, or `""` when unknown (e.g. local dev). */
export async function getRequestCountryIso2(): Promise<string> {
    const requestHeaders = await headers();
    for (const name of COUNTRY_HEADERS) {
        const value = requestHeaders.get(name)?.trim().toUpperCase() ?? "";
        if (/^[A-Z]{2}$/.test(value) && !NOT_A_COUNTRY.has(value)) return value;
    }
    return "";
}
