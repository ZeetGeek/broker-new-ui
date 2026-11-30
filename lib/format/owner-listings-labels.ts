import { getActiveCurrency } from "@/lib/format/currency";
import { formatPrice, formatRent } from "@/lib/format/price";

import { toLabel } from "@/constants/property";
import type {
    OwnerListingCategory,
    OwnerListingFurnishing,
    OwnerListingsBandFilters,
    OwnerListingsFilters,
    OwnerListingSort,
    OwnerListingsSheetFilters,
    OwnerListingTransactionType,
} from "@/features/properties/owner-listings/types";
import {
    OWNER_LISTING_CATEGORY_OPTIONS,
    OWNER_LISTING_PROPERTY_TYPES,
} from "@/features/properties/owner-listings/types";

/** Title-case a place name for UI (handles spaces, hyphens, underscores). */
export function formatPlaceName(value: string): string {
    return value
        .trim()
        .split(/([\s-]+)/)
        .map((part) => {
            if (/^[\s-]+$/.test(part)) return part;
            if (!part) return part;
            return part.charAt(0).toUpperCase() + part.slice(1).toLowerCase();
        })
        .join("");
}

/**
 * City + state (+ country) for Where rows — title-cased, no duplicated segments.
 */
export function formatLocationPathLabel(city: string, state: string, country?: string): string {
    const parts: string[] = [];
    const pushUnique = (value: string) => {
        const label = formatPlaceName(value);
        if (!label) return;
        if (parts.some((part) => part.toLowerCase() === label.toLowerCase())) return;
        parts.push(label);
    };

    pushUnique(city);
    pushUnique(state);
    if (country) pushUnique(country);

    return parts.join(", ");
}

function formatWherePlaceLabels(options: {
    countries?: string[];
    states?: string[];
    cities?: string[];
    localities?: string[];
}): string[] {
    const stateLabels = (options.states ?? []).map((key) => {
        const index = key.indexOf("|");
        const state = index > 0 ? key.slice(index + 1) : key;
        return formatPlaceName(state);
    });

    return [
        ...(options.countries ?? []).map(formatPlaceName),
        ...stateLabels,
        ...(options.cities ?? []).map(formatPlaceName),
        ...(options.localities ?? []).map(formatPlaceName),
    ];
}

export function formatLocalitiesLabel(
    localities: string[],
    cities: string[] = [],
    yourAreas = false,
    countries: string[] = [],
    states: string[] = [],
): string {
    const labels = formatWherePlaceLabels({ countries, states, cities, localities });
    if (labels.length === 0) {
        return yourAreas ? "Serviceable areas" : "Anywhere";
    }
    if (labels.length <= 2) return labels.join(", ");
    return `${labels.slice(0, 2).join(", ")} +${labels.length - 2}`;
}

/** Full list for tooltips when the band label is truncated. */
export function formatLocalitiesTooltip(
    localities: string[],
    cities: string[] = [],
    yourAreas = false,
    countries: string[] = [],
    states: string[] = [],
): string | null {
    const labels = formatWherePlaceLabels({ countries, states, cities, localities });
    if (labels.length === 0) {
        return yourAreas ? "Listings in your serviceable areas" : "All listed properties";
    }
    if (labels.length <= 2) return null;
    return labels.join(", ");
}

export function formatTransactionTypeLabel(type: OwnerListingTransactionType | ""): string {
    if (type === "sale") return "Sale";
    if (type === "rent") return "Rent";
    return "Any";
}

export function formatBudgetLabel(
    min: string,
    max: string,
    kind: OwnerListingTransactionType | "" = "",
): string {
    const minInr = min ? Number(min) : null;
    const maxInr = max ? Number(max) : null;
    const format = kind === "rent" ? formatRent : formatPrice;
    const stripMo = (value: string) => value.replace(/\/mo$/, "");

    if (minInr !== null && !Number.isNaN(minInr) && maxInr !== null && !Number.isNaN(maxInr)) {
        // One symbol per range: "25 L – ₹50 L", "100K – $250K".
        const symbol = getActiveCurrency().symbol;
        const left = stripMo(format(minInr)).replace(symbol, "").trim();
        const right = format(maxInr);
        return `${left} – ${right}`;
    }

    if (maxInr !== null && !Number.isNaN(maxInr)) {
        return `Under ${format(maxInr)}`;
    }

    if (minInr !== null && !Number.isNaN(minInr)) {
        return `${format(minInr)}+`;
    }

    return "Any budget";
}

export function formatBhkLabel(bhk: string[]): string {
    if (bhk.length === 0) return "Any";

    const sorted = [...bhk]
        .map(Number)
        .filter((n) => !Number.isNaN(n))
        .sort((a, b) => a - b)
        .map((n) => (n >= 5 ? "5+" : String(n)));

    if (sorted.length === 0) return "Any";
    if (sorted.length === 1) return `${sorted[0]} BHK`;
    return `${sorted.join(", ")} BHK`;
}

export function formatCategoryLabel(category: OwnerListingCategory | ""): string {
    if (!category) return "Any";
    return (
        OWNER_LISTING_CATEGORY_OPTIONS.find((option) => option.value === category)?.label ?? "Any"
    );
}

export function formatPropertyTypeLabel(propertyType: string): string {
    if (!propertyType) return "Any type";
    const match = OWNER_LISTING_PROPERTY_TYPES.find((option) => option.value === propertyType);
    if (match) return match.label;
    return toLabel(propertyType);
}

export function formatFurnishingLabel(furnishing: OwnerListingFurnishing | ""): string {
    if (furnishing === "furnished") return "Furnished";
    if (furnishing === "semi") return "Semi-furnished";
    if (furnishing === "unfurnished") return "Unfurnished";
    return "Any";
}

export function formatSortLabel(sort: OwnerListingSort): string {
    if (sort === "price_asc") return "Price: low to high";
    if (sort === "price_desc") return "Price: high to low";
    return "Newest first";
}

export function formatResultsCountLine(
    totalCount: number,
    filters: OwnerListingsFilters,
    serviceAreas: string[],
): string {
    const propertyLabel = totalCount === 1 ? "property" : "properties";

    if (filters.yourAreas && serviceAreas.length > 0) {
        return `${totalCount} ${propertyLabel} · your areas first`;
    }

    if (filters.localities.length > 0) {
        return `${totalCount} ${propertyLabel} in ${formatLocalitiesLabel(filters.localities)}`;
    }

    if (filters.cities.length > 0) {
        return `${totalCount} ${propertyLabel} in ${formatLocalitiesLabel([], filters.cities)}`;
    }

    if (!filters.yourAreas) {
        return `${totalCount} ${propertyLabel} anywhere`;
    }

    return `${totalCount} ${propertyLabel}`;
}

export function extractBandFilters(filters: OwnerListingsFilters): OwnerListingsBandFilters {
    return {
        countries: filters.countries ?? [],
        states: filters.states ?? [],
        cities: filters.cities ?? [],
        localities: filters.localities ?? [],
        type: filters.type,
        min: filters.min,
        max: filters.max,
        minAreaSqft: filters.minAreaSqft,
        maxAreaSqft: filters.maxAreaSqft,
        category: filters.category,
        propertyType: filters.propertyType,
        yourAreas: filters.yourAreas,
    };
}

export function extractSheetFilters(filters: OwnerListingsFilters): OwnerListingsSheetFilters {
    return {
        listedWithinDays: filters.listedWithinDays,
        minCommissionPercent: filters.minCommissionPercent,
        maxCommissionPercent: filters.maxCommissionPercent,
        minCommissionAmount: filters.minCommissionAmount,
        maxCommissionAmount: filters.maxCommissionAmount,
        bhk: filters.bhk,
        bathrooms: filters.bathrooms,
        balconies: filters.balconies,
        parking: filters.parking,
        floors: filters.floors,
        facing: filters.facing,
        propertyConditions: filters.propertyConditions,
        propertyAges: filters.propertyAges,
        suitableFor: filters.suitableFor,
        furnishing: filters.furnishing,
        yourAreas: filters.yourAreas,
        newToday: filters.newToday,
        slotsOpen: filters.slotsOpen,
        commissionSet: filters.commissionSet,
        readyToMove: filters.readyToMove,
    };
}
