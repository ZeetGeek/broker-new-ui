import type { PropertyDraftValues } from "@/lib/schemas/property";

type DraftLocation = PropertyDraftValues["location"];

/** One line, single spaces after commas, no empty segments. */
export function normalizeAddress(value: string): string {
    return value
        .replace(/\s*\n\s*/g, ", ")
        .replace(/,\s*,+/g, ",")
        .replace(/\s+,/g, ",")
        .replace(/,\s+/g, ", ")
        .trim();
}

/** The address the form builds from the location fields, broadest part last. */
export function buildFullAddress(location: DraftLocation): string {
    // Saving runs on `stripHidden` values, which drop fields the property type
    // hides (Project or society on a plot outside a gated society), so any part
    // can be missing.
    const part = (value: string | null | undefined) => value?.trim() ?? "";
    const unit = part(location.unitNumber);
    const project = part(location.projectOrSociety);
    const street = part(location.streetOrRoad);
    const locality = part(location.locality);
    const landmark = part(location.landmark);
    const city = part(location.city);
    const state = part(location.state);
    const pincode = part(location.pincode);
    const country = part(location.country);

    const line1 = [unit, project].filter(Boolean).join(", ");
    const line2 = street;
    const line3 = locality;
    const line4 = landmark
        ? landmark.toLowerCase().startsWith("near ")
            ? landmark
            : `Near ${landmark}`
        : "";
    const cityState = [city, state].filter(Boolean).join(", ");
    const line5 = [cityState, pincode].filter(Boolean).join(" ");
    const line6 = country;

    return [line1, line2, line3, line4, line5, line6].filter(Boolean).join(", ");
}

/**
 * Full address to save. The form keeps it in step with the location fields
 * only while the Full details location step is on screen, so Quick add can
 * save one built before the rest was filled in (just "India"). An address
 * whose every part is still one of the generated parts is such a leftover and
 * is rebuilt; anything the user wrote themselves is kept as written.
 */
export function resolveFullAddress(location: DraftLocation): string {
    const current = normalizeAddress(location.fullAddress ?? "");
    const generated = buildFullAddress(location);
    if (!current) return generated;
    const generatedParts = new Set(generated.split(",").map((part) => part.trim().toLowerCase()));
    const isLeftover = current
        .split(",")
        .every((part) => generatedParts.has(part.trim().toLowerCase()));
    return isLeftover ? generated : current;
}
