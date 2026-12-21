"use client";

import { useEffect, useMemo, useSyncExternalStore } from "react";

import {
    getIpCountryState,
    getServerIpCountryState,
    startIpCountryLookup,
    subscribeIpCountry,
} from "@/lib/geo/ip-country";
import { countryFromTimeZone } from "@/lib/geo/timezone-country";
import { useCountries } from "@/hooks/use-locations";

import { Globe2 } from "@/components/shared/icons";
import { OptionCombobox } from "@/components/shared/option-combobox";

/**
 * The visitor's likely country from the device, when the server could not
 * tell from their IP: the device timezone first (`Asia/Kolkata` → `IN`,
 * reliable on phones), then the browser language region (`en-IN` → `IN`) —
 * last, because many phones keep US English wherever they are.
 * Only a starting suggestion — the picker is always shown and confirmed.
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
 * The suggested country, in order of trust:
 * 1. `geoCountryIso2` — the server's IP country (Vercel edge header).
 * 2. The browser's IP lookup, when the server had none (e.g. local dev).
 *    Empty while it runs (max ~1.5s) so the field never flips IN → US.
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

/**
 * Country of the market an account works in. Its value is the ISO2 code the
 * API expects; the label carries only the flag and country name.
 */
export function CountryPicker({
    id,
    value,
    onValueChange,
    errorText,
    disabled,
}: {
    id: string;
    /** ISO2, e.g. `IN`. */
    value: string;
    onValueChange: (countryIso2: string) => void;
    errorText?: string;
    disabled?: boolean;
}) {
    const { data: countries = [], isLoading } = useCountries();

    const options = useMemo(
        () =>
            [...countries]
                .sort((a, b) => a.name.localeCompare(b.name, "en"))
                .map((country) => ({
                    value: country.iso2,
                    label: [country.emoji, country.name].filter(Boolean).join("\u2002"),
                    displayLabel: (
                        <span className="inline-flex items-center gap-2">
                            {country.emoji ? (
                                <span
                                    aria-hidden="true"
                                    className="inline-flex shrink-0 items-center leading-none"
                                >
                                    {country.emoji}
                                </span>
                            ) : null}
                            <span>{country.name}</span>
                        </span>
                    ),
                })),
        [countries],
    );

    // A guessed code the list does not carry must not show as a raw "IN".
    const known = !value || options.some((option) => option.value === value);

    return (
        <OptionCombobox
            id={id}
            size="lg"
            textClassName="country-flag-text"
            value={known ? value : ""}
            options={options}
            onValueChange={onValueChange}
            placeholder="Choose your country"
            startIcon={Globe2}
            loading={isLoading}
            disabled={disabled}
            emptyText="No countries match"
            errorText={errorText}
            helperText="You will see listings and prices from this country."
        />
    );
}
