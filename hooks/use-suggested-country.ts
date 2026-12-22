"use client";

import { useEffect, useSyncExternalStore } from "react";

import {
    getIpCountryState,
    getServerIpCountryState,
    startIpCountryLookup,
    subscribeIpCountry,
} from "@/lib/geo/ip-country";
import { countryFromTimeZone } from "@/lib/geo/timezone-country";

/**
 * The visitor's likely country from the device, when the server could not
 * tell from their IP: the device timezone first (`Asia/Kolkata` → `IN`,
 * reliable on phones), then the browser language region (`en-IN` → `IN`) —
 * last, because many phones keep US English wherever they are.
 */
function guessCountryIso2(): string {
    if (typeof navigator === "undefined") return "";
    try {
        const fromZone = countryFromTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone);
        if (fromZone) return fromZone;
    } catch {
        // Old browsers without Intl timezone support fall through to language.
    }
    for (const locale of navigator.languages ?? [navigator.language]) {
        const region = locale.split("-")[1];
        if (region && /^[A-Za-z]{2}$/.test(region)) return region.toUpperCase();
    }
    return "";
}

const noSubscription = () => () => {};

/**
 * The visitor's suggested country (ISO2), in order of trust:
 * 1. `geoCountryIso2` — the server's IP country (edge header).
 * 2. The browser's IP lookup, when the server had none (e.g. local dev).
 *    Empty while it runs (max ~1.5s) so the value never flips IN → US.
 * 3. The device's timezone / language guess, if the lookup found nothing.
 */
export function useSuggestedCountryIso2(geoCountryIso2 = ""): string {
    const deviceGuess = useSyncExternalStore(noSubscription, guessCountryIso2, () => "");
    const ipLookup = useSyncExternalStore(
        subscribeIpCountry,
        getIpCountryState,
        getServerIpCountryState,
    );

    useEffect(() => {
        if (!geoCountryIso2) startIpCountryLookup();
    }, [geoCountryIso2]);

    if (geoCountryIso2) return geoCountryIso2;
    if (ipLookup.status !== "done") return "";
    return ipLookup.countryIso2 || deviceGuess;
}
