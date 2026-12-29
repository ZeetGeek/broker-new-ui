/**
 * Phone numbers inside the app take one of two forms: the ten digits of an
 * Indian mobile (`9876543210`), or `+` and the full international number for
 * every other country (`+12133734253`). Never cut a number to its last ten
 * digits: that drops the country and dials someone in India instead.
 */

/** A number from the API, in the form above. Empty when there is none. */
export function storedPhoneDigits(phone: string | null | undefined): string {
    const trimmed = (phone ?? "").trim();
    const digits = trimmed.replace(/\D/g, "");
    if (!digits) return "";
    if (trimmed.startsWith("+") && !digits.startsWith("91")) return `+${digits}`;
    if (digits.length === 12 && digits.startsWith("91")) return digits.slice(2);
    if (digits.length === 11 && digits.startsWith("0")) return digits.slice(1);
    // Too long for an Indian mobile: an international number that lost its plus.
    return !trimmed.startsWith("+") && digits.length > 10 ? `+${digits}` : digits;
}

/** The format the API stores: `+` and the full international number. */
export function toE164Phone(phone: string | null | undefined): string {
    const stored = storedPhoneDigits(phone);
    return !stored || stored.startsWith("+") ? stored : `+91${stored}`;
}

/** Whether there is a complete number to call or message. */
export function hasDialablePhone(phone: string | null | undefined): phone is string {
    const stored = storedPhoneDigits(phone);
    // Some countries have short numbers, so only Indian ones must be ten digits.
    return stored.startsWith("+") ? stored.length >= 9 : stored.length === 10;
}

/** Display form with the country code: `+91 98765 43210`, `+1 213 373 4253`. */
export function formatPhoneIn(phone: string): string {
    const stored = storedPhoneDigits(phone);
    if (/^\+1\d{10}$/.test(stored)) {
        return `+1 ${stored.slice(2, 5)} ${stored.slice(5, 8)} ${stored.slice(8)}`;
    }
    if (stored.startsWith("+")) return stored;
    return stored.length === 10 ? `+91 ${stored.slice(0, 5)} ${stored.slice(5)}` : phone;
}

/** Masked form. Last four digits stay visible. */
export function formatMaskedPhoneIn(phone: string): string {
    return formatPhoneIn(phone).replace(/\d(?=(?:\D*\d){4})/g, "•");
}

/** WhatsApp deep link. */
export function formatWhatsAppUrl(phone: string, text?: string): string {
    const base = `https://wa.me/${toE164Phone(phone).slice(1)}`;
    if (!text?.trim()) return base;
    return `${base}?text=${encodeURIComponent(text.trim())}`;
}

/** `tel:` link. */
export function formatTelUrl(phone: string): string {
    return `tel:${toE164Phone(phone)}`;
}
