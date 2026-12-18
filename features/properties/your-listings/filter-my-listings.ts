import {
    normalizePropertyCriteria,
    parsePropertyCriteria,
    propertyCriteriaCount,
    type PropertyListCriteria,
    serializePropertyCriteria,
} from "@/lib/properties/list-criteria";
import { PROPERTY_TYPE_OPTIONS, type PropertyType } from "@/lib/validation/property";

import { commissionRangeForType } from "@/features/properties/owner-listings/filter-owner-listings";
import { stripHiddenOwnerListingsFilters } from "@/features/properties/owner-listings/filter-visibility";
import { DEFAULT_OWNER_LISTINGS_FILTERS } from "@/features/properties/owner-listings/types";
import type {
    MyListingsFilters,
    MyListingSort,
    MyListingsStatusTab,
} from "@/features/properties/your-listings/types";
import { DEFAULT_MY_LISTINGS_FILTERS } from "@/features/properties/your-listings/types";

function first(value: string | string[] | undefined): string {
    if (Array.isArray(value)) return value[0] ?? "";
    return value ?? "";
}

function all(value: string | string[] | undefined): string[] {
    if (!value) return [];
    return Array.isArray(value) ? value.filter(Boolean) : [value].filter(Boolean);
}

const ALLOWED_PROPERTY_TYPES = new Set<string>(PROPERTY_TYPE_OPTIONS.map((option) => option.value));

export function parseMyListingsFilters(
    params: Record<string, string | string[] | undefined>,
): MyListingsFilters {
    const sortRaw = first(params.sort);
    const sort: MyListingSort =
        sortRaw === "price_asc" || sortRaw === "price_desc" || sortRaw === "newest"
            ? sortRaw
            : "newest";

    const statusRaw = first(params.status);
    const status: MyListingsStatusTab | "" =
        statusRaw === "draft" ||
        statusRaw === "published" ||
        statusRaw === "sold" ||
        statusRaw === "deleted"
            ? statusRaw
            : DEFAULT_MY_LISTINGS_FILTERS.status;

    const typeRaw = first(params.type);
    const type = typeRaw === "sale" || typeRaw === "rent" ? typeRaw : "";

    const propertyTypeRaw = first(params.propertyType);
    const propertyType = ALLOWED_PROPERTY_TYPES.has(propertyTypeRaw)
        ? (propertyTypeRaw as PropertyType)
        : "";

    const page = Math.max(1, Number(first(params.page) || "1") || 1);

    return {
        // A longer search (e.g. a pasted link) is refused by the server.
        q: first(params.q).slice(0, 200),
        ownerId: first(params.ownerId),
        clientId: first(params.clientId),
        propertyFilters: parsePropertyCriteria(first(params.propertyFilters)),
        type,
        propertyType,
        bhk: all(params.bhk),
        status,
        sort,
        page,
    };
}

export function serializeMyListingsFilters(filters: MyListingsFilters): URLSearchParams {
    const q = new URLSearchParams();
    serializePropertyCriteria(q, filters.propertyFilters);
    if (filters.q.trim()) q.set("q", filters.q.trim());
    if (filters.ownerId) q.set("ownerId", filters.ownerId);
    if (filters.clientId) q.set("clientId", filters.clientId);
    if (filters.type) q.set("type", filters.type);
    if (filters.propertyType) q.set("propertyType", filters.propertyType);
    filters.bhk.forEach((value) => q.append("bhk", value));
    if (filters.status) q.set("status", filters.status);
    if (filters.sort !== "newest") q.set("sort", filters.sort);
    if (filters.page > 1) q.set("page", String(filters.page));
    return q;
}

export function hasActiveMyListingsFilters(filters: MyListingsFilters): boolean {
    // Status is a page tab (Published / Draft), not a filter chip.
    return (
        Boolean(filters.ownerId || filters.clientId) ||
        Boolean(filters.q.trim()) ||
        propertyCriteriaCount(filters.propertyFilters) > 0 ||
        Boolean(filters.type) ||
        Boolean(filters.propertyType) ||
        filters.bhk.length > 0 ||
        filters.sort !== DEFAULT_MY_LISTINGS_FILTERS.sort
    );
}

/** Clearing criteria leaves the inventory view and selected ordering intact. */
export function clearMyListingsFilters(filters: MyListingsFilters): MyListingsFilters {
    return { ...DEFAULT_MY_LISTINGS_FILTERS, status: filters.status, sort: filters.sort };
}

/** Criteria the visibility rules can hide, plus the commission range per Looking for. */
const HIDEABLE_CRITERIA = [
    "propertyType",
    "bhk",
    "bathrooms",
    "balconies",
    "parking",
    "floors",
    "furnishing",
    "propertyConditions",
    "propertyAges",
    "suitableFor",
    "minCommissionPercent",
    "maxCommissionPercent",
    "minCommissionAmount",
    "maxCommissionAmount",
] as const satisfies readonly (keyof PropertyListCriteria)[];

/**
 * Drops filters the sheet hides for the current selection (BHK on land, sale
 * commission when looking for rent, …). The sheet already does this on apply;
 * this covers shared links and older saved sessions, where a hidden filter
 * would otherwise keep narrowing the list with no way to see or remove it.
 */
export function stripHiddenMyListingsFilters(filters: MyListingsFilters): MyListingsFilters {
    const criteria = normalizePropertyCriteria(filters.propertyFilters);
    const stripped = {
        ...stripHiddenOwnerListingsFilters({
            ...DEFAULT_OWNER_LISTINGS_FILTERS,
            ...Object.fromEntries(HIDEABLE_CRITERIA.map((key) => [key, criteria[key]])),
            category: criteria.category,
            // Legacy top-level BHK (`?bhk=2`) obeys the same rule.
            bhk: criteria.bhk.length ? criteria.bhk : filters.bhk,
        } as typeof DEFAULT_OWNER_LISTINGS_FILTERS),
        ...commissionRangeForType(filters.type),
    };
    const propertyFilters = { ...criteria };
    let changed = false;
    for (const key of HIDEABLE_CRITERIA) {
        const before = criteria[key];
        const after = key === "bhk" && !criteria.bhk.length ? [] : stripped[key];
        if (JSON.stringify(before) !== JSON.stringify(after)) {
            (propertyFilters as Record<string, unknown>)[key] = after;
            changed = true;
        }
    }
    const bhk = filters.bhk.length && !stripped.bhk.length ? [] : filters.bhk;
    if (!changed && bhk === filters.bhk) return filters;
    return { ...filters, propertyFilters, bhk };
}

/** Normalize the tab and people filters while resetting pagination. */
export function normalizeMyListingsStoredFilters(filters: MyListingsFilters): MyListingsFilters {
    return {
        ...stripHiddenMyListingsFilters(filters),
        ownerId: typeof filters.ownerId === "string" ? filters.ownerId : "",
        clientId: typeof filters.clientId === "string" ? filters.clientId : "",
        status:
            filters.status === "draft" || filters.status === "sold" || filters.status === "deleted"
                ? filters.status
                : "published",
        page: 1,
    };
}

/**
 * What is remembered for the next visit. Drafts are; Sold and Deleted are not,
 * because reopening on them made a broker's live inventory look empty. The
 * URL and the open page still show any tab, so a link or a tap reaches them.
 */
export function myListingsFiltersForStorage(filters: MyListingsFilters): MyListingsFilters {
    const normalized = normalizeMyListingsStoredFilters(filters);
    return normalized.status === "sold" || normalized.status === "deleted"
        ? { ...normalized, status: "published" }
        : normalized;
}
