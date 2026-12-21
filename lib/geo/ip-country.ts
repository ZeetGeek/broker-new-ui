/**
 * The visitor's country from their public IP, looked up from the browser.
 * Used only when the server had no edge geo header (local dev, or a host
 * without one) — on Vercel the page already knows and this never runs.
 *
 * Cloudflare's trace endpoint: no key, CORS-open, plain text `loc=US`.
 */
const TRACE_URL = "https://www.cloudflare.com/cdn-cgi/trace";
const LOOKUP_TIMEOUT_MS = 1500;

/** Codes that mean "unknown" or Tor, never a real market. */
const NOT_A_COUNTRY = new Set(["XX", "T1"]);

export type IpCountryState = { status: "idle" | "pending" | "done"; countryIso2: string };

let state: IpCountryState = { status: "idle", countryIso2: "" };
const listeners = new Set<() => void>();

function setState(next: IpCountryState) {
    state = next;
    for (const listener of listeners) listener();
}

/** Parse `loc=US` out of a Cloudflare trace body. */
export function parseTraceCountry(body: string): string {
    const match = /^loc=([A-Za-z]{2})$/m.exec(body);
    const code = match?.[1].toUpperCase() ?? "";
    return NOT_A_COUNTRY.has(code) ? "" : code;
}

/** Start the lookup once per page load; later calls are no-ops. */
export function startIpCountryLookup(): void {
    if (state.status !== "idle" || typeof fetch === "undefined") return;
    setState({ status: "pending", countryIso2: "" });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), LOOKUP_TIMEOUT_MS);
    fetch(TRACE_URL, { signal: controller.signal, cache: "no-store" })
        .then((response) => (response.ok ? response.text() : ""))
        .then((body) => setState({ status: "done", countryIso2: parseTraceCountry(body) }))
        // Blocked, offline or slow: fall back to the device's own signals.
        .catch(() => setState({ status: "done", countryIso2: "" }))
        .finally(() => clearTimeout(timer));
}

export function subscribeIpCountry(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

export function getIpCountryState(): IpCountryState {
    return state;
}

const SERVER_STATE: IpCountryState = { status: "idle", countryIso2: "" };
export function getServerIpCountryState(): IpCountryState {
    return SERVER_STATE;
}
