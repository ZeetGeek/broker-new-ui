/**
 * PIN / postal code rules shared by every form that collects one.
 *
 * Deliberately loose: the app serves a global audience, so the field accepts
 * 4–5 digit codes (US, most of Europe), 6-digit Indian PINs, and alphanumeric
 * postcodes (UK `SW1A 1AA`, Canada `K1A 0B6`). Only the shape is checked —
 * 3–10 characters, letters / digits / single inner spaces or hyphens.
 */

export const POSTAL_CODE_MAX_LENGTH = 10;

export const POSTAL_CODE_PATTERN =
    /^[A-Za-z0-9](?:[A-Za-z0-9]|[ -](?=[A-Za-z0-9])){1,8}[A-Za-z0-9]$/;

export const POSTAL_CODE_MESSAGE = "Enter a valid PIN code, e.g. 400001";

/** True when `value` (already trimmed by the caller or not) looks like a PIN / postal code. */
export function isValidPostalCode(value: string): boolean {
    return POSTAL_CODE_PATTERN.test(value.trim());
}
