"use client";

import { useMemo } from "react";

import { useCountries } from "@/hooks/use-locations";

import { Globe2 } from "@/components/shared/icons";
import { OptionCombobox } from "@/components/shared/option-combobox";

/** Only a starting suggestion here — the picker is always shown and confirmed. */
export { useSuggestedCountryIso2 } from "@/hooks/use-suggested-country";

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
            mobileDrawer
            mobileLabel="Country"
        />
    );
}
