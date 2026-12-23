/**
 * Placeholder art shown wherever a property has no photo (or its photo fails
 * to load). One flat illustration per kind of building, so a photo-less grid
 * still tells a flat from a shop from a plot. 4:3 SVGs, about 1–2 KB each,
 * in `public/placeholders/property-types/`.
 */

export const PROPERTY_PLACEHOLDER_KINDS = [
    "apartment",
    "house",
    "office",
    "shop",
    "warehouse",
    "factory",
    "plot",
    "farmland",
] as const;

export type PropertyPlaceholderKind = (typeof PROPERTY_PLACEHOLDER_KINDS)[number];

const PLACEHOLDER_DIR = "/placeholders/property-types";

/** Used when the property type is unknown. */
export const DEFAULT_PROPERTY_PLACEHOLDER_KIND: PropertyPlaceholderKind = "house";

export const PROPERTY_PLACEHOLDER_SRC = placeholderSrcForKind(DEFAULT_PROPERTY_PLACEHOLDER_KIND);

/** Every `PROPERTY_TYPES` value in `constants/property.ts`, mapped to its art. */
const KIND_BY_PROPERTY_TYPE: Record<string, PropertyPlaceholderKind> = {
    apartment: "apartment",
    builder_floor: "apartment",
    penthouse: "apartment",
    studio: "apartment",
    serviced_apartment: "apartment",
    independent_house: "house",
    villa: "house",
    row_house: "house",
    farm_house: "house",
    duplex: "house",
    office_space: "office",
    coworking_space: "office",
    commercial_building: "office",
    business_center: "office",
    hotel_resort: "office",
    shop: "shop",
    showroom: "shop",
    retail_space: "shop",
    restaurant_space: "shop",
    warehouse: "warehouse",
    godown: "warehouse",
    cold_storage: "warehouse",
    factory: "factory",
    industrial_shed: "factory",
    residential_plot: "plot",
    commercial_plot: "plot",
    industrial_plot: "plot",
    na_plot: "plot",
    agricultural_land: "farmland",
    farm_land: "farmland",
    orchard: "farmland",
    poultry_farm: "farmland",
};

/** Keyword fallback for display labels or types added after this map. Order matters. */
const KIND_BY_KEYWORD: [RegExp, PropertyPlaceholderKind][] = [
    [/plot|land/, "plot"],
    [/farm|agri|orchard|poultry/, "farmland"],
    [/ware|godown|storage/, "warehouse"],
    [/factory|industr|shed/, "factory"],
    [/shop|retail|showroom|restaurant|store/, "shop"],
    [/office|cowork|business|commercial|hotel/, "office"],
    [/apartment|flat|floor|penthouse|studio|bhk/, "apartment"],
];

function normalizeType(value: string): string {
    return value
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "_")
        .replace(/^_|_$/g, "");
}

export function placeholderSrcForKind(kind: PropertyPlaceholderKind): string {
    return `${PLACEHOLDER_DIR}/${kind}.svg`;
}

/** Accepts a `PROPERTY_TYPES` value or its display label ("Office space"). */
export function getPropertyPlaceholderKind(propertyType?: string | null): PropertyPlaceholderKind {
    if (!propertyType) return DEFAULT_PROPERTY_PLACEHOLDER_KIND;
    const key = normalizeType(propertyType);
    const exact = KIND_BY_PROPERTY_TYPE[key];
    if (exact) return exact;
    return (
        KIND_BY_KEYWORD.find(([pattern]) => pattern.test(key))?.[1] ??
        DEFAULT_PROPERTY_PLACEHOLDER_KIND
    );
}

export function getPropertyPlaceholderSrc(propertyType?: string | null): string {
    return placeholderSrcForKind(getPropertyPlaceholderKind(propertyType));
}
