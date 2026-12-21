import { headers } from "next/headers";

/** Codes the CDNs use for "unknown" or Tor, never a real market. */
const NOT_A_COUNTRY = new Set(["XX", "T1", "A1", "A2", "O1", "EU", "AP"]);

function readCountry(value: string | null): string {
    const code = value?.trim().toUpperCase() ?? "";
    return /^[A-Z]{2}$/.test(code) && !NOT_A_COUNTRY.has(code) ? code : "";
}

/**
 * Visitor's country from their IP, read from the edge header of the proxy
 * that actually saw them. `""` when unknown — the browser then looks it up.
 *
 * Staging/production run Cloudflare in front of Vercel: Vercel then sees
 * Cloudflare's edge server, so `x-vercel-ip-country` is the edge's country
 * (e.g. SG for an Indian visitor routed via Singapore). Behind Cloudflare
 * (`cf-ray` present) only `cf-ipcountry` is the real visitor's country.
 */
export async function getRequestCountryIso2(): Promise<string> {
    const requestHeaders = await headers();
    if (requestHeaders.has("cf-ray")) {
        return readCountry(requestHeaders.get("cf-ipcountry"));
    }
    return (
        readCountry(requestHeaders.get("x-vercel-ip-country")) ||
        readCountry(requestHeaders.get("cloudfront-viewer-country"))
    );
}
