"use client";

import { getExampleNumber } from "libphonenumber-js/max";
import examples from "libphonenumber-js/mobile/examples";

import { cn } from "@/lib/utils";
import { clientCallingCode, clientPhoneCountry } from "@/lib/validation/client-phone";
import { useMarket } from "@/hooks/use-market";

import { CallIcon } from "@/components/shared/icons";
import { Input, type InputProps } from "@/components/ui/input";

/** Room for the prefix, by calling code length: `US +1`, `IN +91`, `AE +971`. */
const PREFIX_PADDING: Record<number, string> = { 2: "ps-16", 3: "ps-18", 4: "ps-20" };

/** `US +1` at the start of the field. Read out through the helper text instead. */
function CallingCodePrefix() {
    const country = clientPhoneCountry(useMarket()?.iso2);
    return (
        <span className="tabular flex items-center gap-1 text-sm font-medium text-ink-muted">
            <span>{country}</span>
            <span>{clientCallingCode(country)}</span>
        </span>
    );
}

export type PhoneInputProps = Omit<
    InputProps,
    "type" | "inputMode" | "value" | "defaultValue" | "onValueChange" | "startIcon" | "clearable"
> & {
    value: string;
    onValueChange: (value: string) => void;
};

/**
 * Every phone number field. The country is the account's, chosen at signup, and
 * its calling code sits at the start of the field. Validate with
 * `isSavableMobile` and save through `savableMobile`.
 *
 * A number saved from another country shows in full, with no prefix.
 */
export function PhoneInput({
    value,
    onValueChange,
    className,
    disabled,
    placeholder,
    helperText,
    ...props
}: PhoneInputProps) {
    const market = useMarket();
    const country = clientPhoneCountry(market?.iso2);
    const callingCode = clientCallingCode(country);
    const withoutCode = (phone: string) =>
        callingCode && phone.startsWith(callingCode) ? phone.slice(callingCode.length) : phone;

    const shown = withoutCode(value);
    const hasPrefix = Boolean(callingCode) && !shown.startsWith("+");
    const example = country
        ? getExampleNumber(country, examples)?.formatInternational().replace(`${callingCode} `, "")
        : undefined;

    return (
        <Input
            autoComplete="tel"
            maxLength={25}
            {...props}
            type="tel"
            inputMode="tel"
            value={shown}
            onValueChange={(next) =>
                // Pasted numbers arrive with spacing and the country code.
                onValueChange(withoutCode(next.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, "")))
            }
            disabled={disabled || !country}
            startIcon={hasPrefix ? CallingCodePrefix : CallIcon}
            placeholder={placeholder ?? (example ? `e.g. ${example}` : undefined)}
            helperText={
                helperText ??
                (callingCode
                    ? `${market?.name} (${callingCode}) mobile number`
                    : "Loading your account’s country…")
            }
            className={cn(
                hasPrefix && callingCode && PREFIX_PADDING[callingCode.length],
                className,
            )}
        />
    );
}
