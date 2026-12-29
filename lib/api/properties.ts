import { ApiError, apiFetch } from "@/lib/api/client";
import { isMockMode, paginateItems } from "@/lib/api/mock-mode";
import type { Currency } from "@/lib/format/currency";
import { storedPhoneDigits } from "@/lib/format/phone";
import {
    appendDealListingQuery,
    type DealListingApiQuery,
} from "@/lib/properties/deal-listing-query";
import { testStorageKey } from "@/lib/testing/test-lab";
import { withTestNetwork } from "@/lib/testing/test-network";

import { MOCK_OWNER_LISTINGS } from "@/features/properties/owner-listings/mock-owner-listings";
import { MOCK_MY_LISTINGS_SEED } from "@/features/properties/your-listings/mock-my-listings";
import type { MyListingItem } from "@/features/properties/your-listings/types";

export type PropertyBrowseSort = "newest" | "price_asc" | "price_desc";
export type PropertyPublishStatus = "draft" | "published";

export type PropertyRepresentationStanding = {
    id: string;
    status: string;
    initiatedBy: "owner" | "broker" | string;
    message?: string | null;
    createdAt?: string | null;
    createdByUserId?: string | null;
    createdByName?: string | null;
};

export type PropertyBrowseListing = {
    id: string;
    title?: string | null;
    transactionType?: "sale" | "rent" | "both" | string | null;
    propertyType?: string | null;
    subtype?: string | null;
    bhkConfig?: string | null;
    bedrooms?: number | null;
    bathrooms?: number | null;
    balconyCount?: number | null;
    parkingSpaces?: number | null;
    floorNumber?: number | null;
    facingDirection?: string | null;
    propertyCondition?: string | null;
    propertyAge?: string | number | null;
    suitableFor?: string[] | null;
    areaSqft?: number | null;
    city?: string | null;
    state?: string | null;
    address?: string | null;
    country?: string | null;
    /** ISO2 of the listing's market — always its holder's country. */
    countryIso2?: string | null;
    /** Every money field on the listing is in this currency. */
    currency?: Currency | null;
    /** `available` | `sold` | `unavailable`. */
    status?: string | null;
    /** When the owner marked it sold. */
    soldAt?: string | null;
    soldReason?: string | null;
    salePrice?: string | number | null;
    monthlyRent?: string | number | null;
    /** Deposit value: an amount when mode is `amount`, months when `months_of_rent`. */
    securityDeposit?: string | number | null;
    securityDepositMode?: "amount" | "months_of_rent" | string | null;
    /** Owner-shared broker commission percent (sale / both). */
    commissionPercent?: string | number | null;
    /** Fixed broker commission in the listing currency (rent / both). */
    commissionAmount?: string | number | null;
    photos?: string[] | null;
    furnishingStatus?: "furnished" | "semi" | "unfurnished" | string | null;
    availableFrom?: string | null;
    publishedAt?: string | null;
    createdAt?: string | null;
    /** True when created within the last 7 days (from API). */
    isNew?: boolean;
    ownerName?: string | null;
    ownerAvatarUrl?: string | null;
    /** `users.id` for the listing owner. */
    ownerUserId?: string | null;
    /** `owners.id` when the API sends the profile row separately. */
    ownerProfileId?: string | null;
    owner?: {
        id?: string | null;
        userId?: string | null;
        profileId?: string | null;
    } | null;
    /** Where the owner is based. Not yet sent by the browse API. */
    ownerCity?: string | null;
    /** Owner locality within `ownerCity`. Not yet sent by the browse API. */
    ownerLocality?: string | null;
    organizationName?: string | null;
    representation?: PropertyRepresentationStanding | null;
    /**
     * Consent-gated. Present only when `representation.status === "accepted"`.
     * Never trust a nested owner phone on browse payloads.
     */
    ownerPhone?: string | null;
    /** Present on browse payloads when the caller is authenticated. */
    isBookmarked?: boolean | null;
    /** Listings screen: the caller pinned this listing to the top of My listings. */
    pinned?: boolean;
};

/** Inventory listing returned by `GET /properties` (and get/create/update). */
/** `GET /properties/public/:id` — listing facts plus who offers it, no contact details. */
export type PublicPropertyListing = PropertyListing & {
    isSold?: boolean;
    listedBy?: {
        type: "owner" | "broker";
        name: string | null;
        avatarUrl: string | null;
    };
};

export type PropertyListing = PropertyBrowseListing & {
    deletedAt?: string | null;
    visibility?: "public" | "private" | string | null;
    publishStatus?: PropertyPublishStatus | string | null;
    isDraft?: boolean;
    postalCode?: string | null;
    society?: string | null;
    /** Newer detail payloads use the form field name; older ones use `society`. */
    projectOrSociety?: string | null;
    /** Flat / unit number as the API stores it. */
    flatNo?: string | null;
    unitNumber?: string | null;
    /** Compatibility alias used by some property imports. */
    flatNumber?: string | null;
    streetOrRoad?: string | null;
    /** Private to the holder: the API strips it from other accounts' views. */
    street?: string | null;
    /** Private to the holder: the API strips it from other accounts' views. */
    fullAddress?: string | null;
    landmark?: string | null;
    balconyCount?: number | null;
    floorNumber?: number | null;
    totalFloors?: number | null;
    propertyAge?: string | number | null;
    propertyCondition?: string | null;
    /** Carpet area in sq.ft as the API stores it. */
    carpetAreaSqft?: number | null;
    carpetArea?: string | number | null;
    facingDirection?: string | null;
    parkingSpaces?: number | null;
    amenities?: string[] | null;
    description?: string | null;
    nearbyPlaces?: string[] | null;
    suitableFor?: string[] | null;
    cabins?: number | null;
    meetingRooms?: number | null;
    workstations?: number | null;
    ceilingHeightFt?: number | null;
    videoUrl?: string | null;
    virtualTourUrl?: string | null;
    maintenanceCharges?: string | number | null;
    updatedAt?: string | null;
    exclusiveOwnerId?: string | null;
    /** The linked owner contact was deleted. Unsold listings send no owner then. */
    ownerDeleted?: boolean;
    exclusiveOwner?: {
        id: string;
        fullName?: string | null;
        phone?: string | null;
        email?: string | null;
        ownerType?: string | null;
        society?: string | null;
        area?: string | null;
        city?: string | null;
        /** Contact photo the broker added. */
        avatarUrl?: string | null;
    } | null;
    permissions?: {
        canEdit?: boolean;
        canAssign?: boolean;
        canUnassign?: boolean;
        canPublish?: boolean;
    };
};

export type PropertyBrowsePage = {
    items: PropertyBrowseListing[];
    total: number;
    limit: number;
    nextCursor: string | null;
    hasMore: boolean;
    /** @deprecated Offset fields — browse is cursor-based now. */
    page?: number;
    totalPages?: number;
};

export type PropertyListPage = {
    items: PropertyListing[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

export type PropertyBrowseCityLocality = {
    name: string;
    listingCount: number;
};

export type PropertyBrowseCity = {
    city: string;
    listingCount: number;
    localities: PropertyBrowseCityLocality[];
};

export type PropertyBrowseState = {
    state: string;
    listingCount: number;
    cities: PropertyBrowseCity[];
};

export type PropertyBrowseCountry = {
    country: string;
    listingCount: number;
    states: PropertyBrowseState[];
};

/** Country → state → city → locality tree of owner-listed places. */
export type PropertyBrowseCitiesResponse = {
    items: PropertyBrowseCountry[];
    /** The broker's service areas and how many owner listings fall inside them. */
    serviceableAreas?: {
        areas: string[];
        listingCount: number;
    };
};

/** `GET /properties/counts`. Draft, published, sale and rent leave sold out. */
export type PropertyInventoryCounts = {
    total: number;
    draft: number;
    published: number;
    sold: number;
    /** In the Deleted bin; not part of total. */
    deleted: number;
    /** Offered for sale (a "both" listing counts here and in rent). */
    sale: number;
    rent: number;
};

export type PropertyListingOptions = {
    counts: {
        total: number;
        assigned: number;
        unassigned: number;
        draft: number;
        published: number;
        /** Listings marked as sold. Not part of `draft` / `published`. */
        sold?: number;
        deleted?: number;
    };
    capabilities?: {
        canView?: boolean;
        canManage?: boolean;
        canPublish?: boolean;
        canAssign?: boolean;
        canUnassign?: boolean;
        canConfigurePolicy?: boolean;
    };
};

export type PropertyBrowseQuery = {
    search?: string;
    city?: string[];
    locality?: string[];
    /** Skip broker service-area scope (Where → Anywhere). */
    allAreas?: boolean;
    transactionType?: "sale" | "rent" | "both";
    propertyType?: string;
    subtype?: string;
    bhkConfig?: string[];
    minPrice?: number;
    maxPrice?: number;
    minAreaSqft?: number;
    maxAreaSqft?: number;
    listedWithinDays?: number;
    minCommissionPercent?: number;
    maxCommissionPercent?: number;
    minCommissionAmount?: number;
    maxCommissionAmount?: number;
    commissionSet?: boolean;
    readyToMove?: boolean;
    /** Bathroom chips. `5` means 5 or more. */
    bathrooms?: string[];
    /** Balcony chips. `4` means 4 or more. */
    balconies?: string[];
    /** Parking chips. `4` means 4 or more. */
    parking?: string[];
    /** `ground` | `low` | `mid` | `high`. */
    floors?: string[];
    facing?: string[];
    propertyCondition?: string[];
    /** Age buckets (`new`, `1_5`, `20_plus`, …). The API matches stored years. */
    propertyAge?: string[];
    suitableFor?: string[];
    /** Several subtypes for one chip, such as plot. */
    subtypes?: string[];
    /** Only listings the caller has bookmarked. */
    bookmarked?: boolean;
    furnishingStatus?: "furnished" | "semi" | "unfurnished";
    sort?: PropertyBrowseSort;
    /** Opaque keyset cursor from a previous `nextCursor`. */
    cursor?: string;
    limit?: number;
    /** @deprecated Prefer `cursor` for browse infinite scroll. */
    page?: number;
};

export type PropertyListQuery = {
    deleted?: "only";
    search?: string;
    city?: string;
    transactionType?: "sale" | "rent" | "both";
    propertyType?: string;
    subtype?: string;
    bhkConfig?: string[];
    publishStatus?: PropertyPublishStatus;
    /** Availability. `sold` lists only listings marked as sold. */
    status?: "sold";
    /** Leave sold listings out (Published / Draft tabs). */
    excludeSold?: boolean;
    sort?: PropertyBrowseSort | "title";
    page?: number;
    limit?: number;
    /** Filter sheet: price, area, type, BHK, extras. Applied by the API. */
    listing?: DealListingApiQuery;
    /** Filter sheet "Where": a typed place. */
    where?: string;
    /** Listings screen: one exclusive owner's listings. */
    exclusiveOwnerId?: string;
    /** Listings screen: listings this client is attached to (active deals). */
    clientId?: string;
    /** Listings screen: the caller's pinned listings first, on every page. */
    pinnedFirst?: boolean;
};

/** One person in the My listings Owner / Client filters (`GET /properties/people-options`). */
export type PropertyPeopleOption = {
    id: string;
    name: string;
    phone?: string | null;
    imageUrl?: string | null;
    ownerType?: string | null;
    clientType?: string | null;
    dealStatus?: string | null;
};

export type CreatePropertyInput = {
    visibility: "public" | "private";
    publishStatus?: PropertyPublishStatus;
    transactionType: "sale" | "rent" | "both";
    city: string;
    propertyType?: string;
    subtype?: string;
    bhkConfig?: string;
    title?: string;
    bedrooms?: number;
    bathrooms?: number;
    balconyCount?: number;
    floorNumber?: number;
    totalFloors?: number;
    areaSqft?: number;
    address?: string;
    postalCode?: string;
    society?: string;
    flatNo?: string;
    /** Private street / road. Never shown to other brokers. */
    street?: string;
    /** Private full address. Never shown to other brokers. */
    fullAddress?: string;
    landmark?: string;
    country?: string;
    status?: string;
    carpetAreaSqft?: number;
    /** Age in whole years, sent as text (the API stores a free-form label). */
    propertyAge?: string;
    propertyCondition?: string;
    salePrice?: number;
    monthlyRent?: number;
    securityDeposit?: number;
    securityDepositMode?: "amount" | "months_of_rent";
    maintenanceCharges?: number;
    commissionPercent?: number;
    commissionAmount?: number;
    furnishingStatus?: string;
    facingDirection?: string;
    parkingSpaces?: number;
    availableFrom?: string;
    description?: string;
    amenities?: string[];
    nearbyPlaces?: string[];
    suitableFor?: string[];
    cabins?: number;
    meetingRooms?: number;
    workstations?: number;
    ceilingHeightFt?: number;
    videoUrl?: string;
    virtualTourUrl?: string;
    photos?: File[];
    exclusiveOwnerId?: string;
};

export type UpdatePropertyInput = Partial<Omit<CreatePropertyInput, "photos">> & {
    photos?: File[];
    deletePhotoUrls?: string[];
    /** Final order, cover first: kept photo URLs and `new:<n>` for the n-th file in `photos`. */
    photoOrder?: string[];
};

function appendList(q: URLSearchParams, key: string, values: string[] | undefined) {
    if (!values?.length) return;
    values.forEach((value) => q.append(key, value));
}

function buildBrowseQuery(params?: PropertyBrowseQuery) {
    const q = new URLSearchParams();
    if (!params) return "";

    if (params.search) q.set("search", params.search);
    appendList(q, "city", params.city);
    appendList(q, "locality", params.locality);
    if (params.allAreas) q.set("allAreas", "1");
    if (params.transactionType) q.set("transactionType", params.transactionType);
    if (params.propertyType) q.set("propertyType", params.propertyType);
    if (params.subtype) q.set("subtype", params.subtype);
    appendList(q, "subtypes", params.subtypes);
    appendList(q, "bhkConfig", params.bhkConfig);
    if (params.minPrice != null && !Number.isNaN(params.minPrice)) {
        q.set("minPrice", String(params.minPrice));
    }
    if (params.maxPrice != null && !Number.isNaN(params.maxPrice)) {
        q.set("maxPrice", String(params.maxPrice));
    }
    if (params.minAreaSqft != null && !Number.isNaN(params.minAreaSqft)) {
        q.set("minAreaSqft", String(params.minAreaSqft));
    }
    if (params.maxAreaSqft != null && !Number.isNaN(params.maxAreaSqft)) {
        q.set("maxAreaSqft", String(params.maxAreaSqft));
    }
    if (params.listedWithinDays != null && !Number.isNaN(params.listedWithinDays)) {
        q.set("listedWithinDays", String(params.listedWithinDays));
    }
    if (params.minCommissionPercent != null && !Number.isNaN(params.minCommissionPercent)) {
        q.set("minCommissionPercent", String(params.minCommissionPercent));
    }
    if (params.maxCommissionPercent != null && !Number.isNaN(params.maxCommissionPercent)) {
        q.set("maxCommissionPercent", String(params.maxCommissionPercent));
    }
    if (params.minCommissionAmount != null && !Number.isNaN(params.minCommissionAmount)) {
        q.set("minCommissionAmount", String(params.minCommissionAmount));
    }
    if (params.maxCommissionAmount != null && !Number.isNaN(params.maxCommissionAmount)) {
        q.set("maxCommissionAmount", String(params.maxCommissionAmount));
    }
    if (params.commissionSet) q.set("commissionSet", "1");
    if (params.readyToMove) q.set("readyToMove", "1");
    appendList(q, "bathrooms", params.bathrooms);
    appendList(q, "balconies", params.balconies);
    appendList(q, "parking", params.parking);
    appendList(q, "floors", params.floors);
    appendList(q, "facing", params.facing);
    appendList(q, "propertyCondition", params.propertyCondition);
    appendList(q, "propertyAge", params.propertyAge);
    appendList(q, "suitableFor", params.suitableFor);
    if (params.bookmarked) q.set("bookmarked", "1");
    if (params.furnishingStatus) q.set("furnishingStatus", params.furnishingStatus);
    if (params.sort) q.set("sort", params.sort);
    if (params.cursor) q.set("cursor", params.cursor);
    if (params.limit != null) q.set("limit", String(params.limit));

    const qs = q.toString();
    return qs ? `?${qs}` : "";
}

function buildListQuery(params?: PropertyListQuery) {
    const q = new URLSearchParams();
    if (!params) return "";

    if (params.deleted) q.set("deleted", params.deleted);
    if (params.search) q.set("search", params.search);
    if (params.city) q.set("city", params.city);
    if (params.transactionType) q.set("transactionType", params.transactionType);
    if (params.propertyType) q.set("propertyType", params.propertyType);
    if (params.subtype) q.set("subtype", params.subtype);
    appendList(q, "bhkConfig", params.bhkConfig);
    if (params.publishStatus) q.set("publishStatus", params.publishStatus);
    if (params.status) q.set("status", params.status);
    if (params.excludeSold) q.set("excludeSold", "true");
    if (params.sort) q.set("sort", params.sort);
    if (params.page != null && params.page > 1) q.set("page", String(params.page));
    if (params.limit != null) q.set("limit", String(params.limit));
    // After the basics, so the sheet's own type and category win.
    appendDealListingQuery(q, params.listing);
    if (params.where?.trim()) q.set("where", params.where.trim());
    if (params.exclusiveOwnerId) q.set("exclusiveOwnerId", params.exclusiveOwnerId);
    if (params.clientId) q.set("clientId", params.clientId);
    if (params.pinnedFirst) q.set("pinnedFirst", "true");

    const qs = q.toString();
    return qs ? `?${qs}` : "";
}

function appendFormFields(
    form: FormData,
    fields: Record<string, string | number | boolean | undefined | null>,
) {
    Object.entries(fields).forEach(([key, value]) => {
        if (value === undefined || value === null || value === "") return;
        form.append(key, String(value));
    });
}

/** Repeated form keys; empty array sends one blank value so the API can clear the field. */
function appendStringArray(form: FormData, key: string, values: string[] | undefined) {
    if (values === undefined) return;
    if (values.length === 0) {
        form.append(key, "");
        return;
    }
    values.forEach((value) => form.append(key, value));
}

function mockListingById(id: string): PropertyListing | null {
    const owner = MOCK_OWNER_LISTINGS.find((item) => item.id === id);
    if (owner) {
        const isRent = owner.rentAmountInr != null && owner.saleAmountInr == null;
        const isBoth = owner.rentAmountInr != null && owner.saleAmountInr != null;
        return {
            id: owner.id,
            title: `${owner.configLabel} in ${owner.locality}`,
            transactionType: isBoth ? "both" : isRent ? "rent" : "sale",
            propertyType: owner.propertyTypeLabel,
            subtype: owner.propertyTypeLabel,
            bedrooms: owner.bhk,
            areaSqft: owner.areaSqft,
            city: owner.city,
            address: owner.locality,
            salePrice: owner.saleAmountInr,
            monthlyRent: owner.rentAmountInr,
            commissionPercent: owner.commissionPercent,
            photos: owner.imageSrcs,
            furnishingStatus: owner.furnishing,
            isNew: owner.isNew,
            ownerName: owner.ownerName,
            ownerAvatarUrl: owner.ownerAvatarUrl,
            ownerUserId: owner.ownerUserId,
            ownerPhone: undefined,
            representation: owner.hasRequested
                ? {
                      id: owner.pendingRepresentationId ?? `rep_${owner.id}`,
                      status: "pending",
                      initiatedBy: "broker",
                  }
                : owner.isRepresenting
                  ? {
                        id: `rep_${owner.id}`,
                        status: "accepted",
                        initiatedBy: "broker",
                    }
                  : owner.isInvitePending
                    ? {
                          id: owner.pendingInvitationId ?? `inv_${owner.id}`,
                          status: "pending",
                          initiatedBy: "owner",
                      }
                    : null,
        };
    }

    const mine = MOCK_MY_LISTINGS_SEED.find((item) => item.id === id);
    if (!mine) return null;
    return mockInventoryListing(mine);
}

function mockInventoryListing(mine: MyListingItem): PropertyListing {
    return {
        id: mine.id,
        title: mine.title,
        transactionType: mine.transactionType,
        propertyType: mine.category,
        subtype: mine.subtype || mine.propertyType,
        bedrooms: mine.bhk,
        bathrooms: mine.bathrooms,
        balconyCount: mine.balconies,
        floorNumber: mine.floorNumber,
        totalFloors: mine.totalFloors,
        areaSqft: mine.areaSqft,
        city: mine.city,
        address: mine.address || mine.locality,
        postalCode: mine.pinCode,
        salePrice: mine.saleAmountInr,
        monthlyRent: mine.rentAmountInr,
        photos: mine.imageSrcs,
        furnishingStatus: mine.furnishing,
        facingDirection: mine.facing,
        description: mine.description,
        amenities: mine.amenities,
        availableFrom: mine.availableFrom,
        publishStatus: mine.status === "published" ? "published" : "draft",
        isDraft: mine.status !== "published",
        visibility: mine.status === "published" ? "public" : "private",
        permissions: { canEdit: true },
        publishedAt: mine.publishedAt,
        createdAt: mine.createdAt,
        updatedAt: mine.updatedAt,
        maintenanceCharges: mine.maintenanceInr,
        exclusiveOwnerId: mine.exclusiveOwnerId ?? undefined,
        status: mine.isSold ? "sold" : "available",
        commissionPercent: mine.commissionPercent,
        commissionAmount: mine.commissionAmount,
    };
}

const MOCK_BOOKMARKS_KEY = testStorageKey("broker_mock_bookmarks");

/** Mock mode only: My listings pins, kept for the session like the API keeps them. */
const mockPinnedIds = new Set<string>();

export function isMockPinned(id: string): boolean {
    return mockPinnedIds.has(id);
}

function seedMockBookmarkIds(): string[] {
    return MOCK_OWNER_LISTINGS.filter((item) => item.isBookmarked).map((item) => item.id);
}

function readMockBookmarkIds(): string[] {
    if (typeof window === "undefined") return seedMockBookmarkIds();
    try {
        const raw = window.sessionStorage.getItem(MOCK_BOOKMARKS_KEY);
        if (raw == null) {
            const seed = seedMockBookmarkIds();
            window.sessionStorage.setItem(MOCK_BOOKMARKS_KEY, JSON.stringify(seed));
            return seed;
        }
        const parsed: unknown = JSON.parse(raw);
        if (!Array.isArray(parsed)) return seedMockBookmarkIds();
        return parsed.filter((id): id is string => typeof id === "string");
    } catch {
        return seedMockBookmarkIds();
    }
}

function writeMockBookmarkIds(ids: string[]) {
    if (typeof window === "undefined") return;
    window.sessionStorage.setItem(MOCK_BOOKMARKS_KEY, JSON.stringify(ids));
}

/** Ids the mock bookmark store currently holds. Seeded from owner listings. */
export function mockBookmarkedIdSet(): Set<string> {
    return new Set(readMockBookmarkIds());
}

function rememberMockBookmark(id: string) {
    const ids = readMockBookmarkIds().filter((existing) => existing !== id);
    writeMockBookmarkIds([id, ...ids]);
}

function forgetMockBookmark(id: string) {
    writeMockBookmarkIds(readMockBookmarkIds().filter((existing) => existing !== id));
}

function mockBookmarkedPage(params?: PropertyListQuery): PropertyListPage {
    const bookmarked: PropertyListing[] = [];
    for (const id of readMockBookmarkIds()) {
        const listing = mockListingById(id);
        if (!listing) continue;
        bookmarked.push({ ...listing, isBookmarked: true });
    }
    const limit = params?.limit ?? 20;
    const page = params?.page ?? 1;
    const start = (page - 1) * limit;
    const total = bookmarked.length;

    return {
        items: bookmarked.slice(start, start + limit),
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
    };
}

export const propertiesApi = withTestNetwork({
    browse(params?: PropertyBrowseQuery, signal?: AbortSignal) {
        return apiFetch<PropertyBrowsePage>(`/properties/browse${buildBrowseQuery(params)}`, {
            signal,
        });
    },

    browseCities(signal?: AbortSignal) {
        return apiFetch<PropertyBrowseCitiesResponse>("/properties/browse/cities", { signal });
    },

    /** One public owner listing for the Owner-listings detail page. */
    browseById(id: string, signal?: AbortSignal) {
        if (isMockMode()) {
            const listing = mockListingById(id);
            if (!listing) {
                return Promise.reject(new ApiError("Listing not found", 404));
            }
            // Same as the real browse response: the caller's bookmark state is included.
            return Promise.resolve({
                ...listing,
                isBookmarked: readMockBookmarkIds().includes(listing.id),
            });
        }
        return apiFetch<
            PropertyListing & {
                representation?: PropertyRepresentationStanding | null;
                ownerPhone?: string | null;
            }
        >(`/properties/browse/${id}`, { signal });
    },

    /** Caller's inventory listings (My listings). */
    async list(params?: PropertyListQuery, signal?: AbortSignal) {
        if (isMockMode()) {
            const { getMockMyListings } = await import("@/lib/api/my-listings");
            const items = getMockMyListings()
                .filter(
                    (item) =>
                        (params?.deleted === "only" ? !!item.deletedAt : !item.deletedAt) &&
                        (!params?.publishStatus || item.status === params.publishStatus) &&
                        (!params?.excludeSold || !item.isSold) &&
                        (params?.status !== "sold" || item.isSold) &&
                        (!params?.transactionType ||
                            item.transactionType === params.transactionType ||
                            item.transactionType === "both"),
                )
                .map(mockInventoryListing);
            return paginateItems(items, params?.page ?? 1, params?.limit ?? 20);
        }
        return apiFetch<PropertyListPage>(
            `${params?.deleted === "only" ? "/properties/deleted" : "/properties"}${buildListQuery(params)}`,
            { signal },
        );
    },

    async options() {
        if (isMockMode()) {
            const { myListingsApi } = await import("@/lib/api/my-listings");
            const summary = await myListingsApi.summary();
            return {
                counts: {
                    total: summary.total,
                    assigned: 0,
                    unassigned: summary.total,
                    draft: summary.draft,
                    published: summary.published,
                    sold: summary.sold,
                    deleted: summary.deleted,
                },
                capabilities: { canView: true, canManage: true, canPublish: true },
            };
        }
        return apiFetch<PropertyListingOptions>("/properties/options");
    },

    /**
     * My listings tab and headline counts in one request (server-side scope).
     * Search and filters narrow each count; leave the tab params out.
     */
    inventoryCounts(params?: PropertyListQuery, signal?: AbortSignal) {
        return apiFetch<PropertyInventoryCounts>(`/properties/counts${buildListQuery(params)}`, {
            signal,
        });
    },

    async get(id: string, signal?: AbortSignal) {
        if (isMockMode()) {
            const { getMockMyListings } = await import("@/lib/api/my-listings");
            const mine = getMockMyListings().find((item) => item.id === id);
            const listing = mine ? mockInventoryListing(mine) : mockListingById(id);
            if (!listing) {
                return Promise.reject(new Error("Listing not found"));
            }
            return Promise.resolve(listing);
        }
        return apiFetch<PropertyListing>(`/properties/${id}`, { signal });
    },

    create(input: CreatePropertyInput) {
        const form = new FormData();
        const { photos, amenities, nearbyPlaces, suitableFor, ...fields } = input;
        appendFormFields(form, fields);
        appendStringArray(form, "amenities", amenities);
        appendStringArray(form, "nearbyPlaces", nearbyPlaces);
        appendStringArray(form, "suitableFor", suitableFor);
        (photos ?? []).forEach((file) => form.append("photos", file));
        return apiFetch<PropertyListing>("/properties", { method: "POST", body: form });
    },

    update(id: string, input: UpdatePropertyInput) {
        const form = new FormData();
        const {
            photos,
            deletePhotoUrls,
            photoOrder,
            amenities,
            nearbyPlaces,
            suitableFor,
            videoUrl,
            virtualTourUrl,
            ...fields
        } = input;
        appendFormFields(form, fields);
        appendStringArray(form, "amenities", amenities);
        appendStringArray(form, "nearbyPlaces", nearbyPlaces);
        appendStringArray(form, "suitableFor", suitableFor);
        // Empty string clears the stored URL; omit when undefined so other fields stay.
        if (videoUrl !== undefined) form.append("videoUrl", videoUrl);
        if (virtualTourUrl !== undefined) form.append("virtualTourUrl", virtualTourUrl);
        (deletePhotoUrls ?? []).forEach((url) => form.append("deletePhotoUrls", url));
        (photoOrder ?? []).forEach((entry) => form.append("photoOrder", entry));
        (photos ?? []).forEach((file) => form.append("photos", file));
        return apiFetch<PropertyListing>(`/properties/${id}`, { method: "POST", body: form });
    },

    setPublication(id: string, publishStatus: PropertyPublishStatus) {
        return apiFetch<PropertyListing>(`/properties/${id}/publication`, {
            method: "PATCH",
            body: JSON.stringify({ publishStatus }),
        });
    },

    /** Attach or replace the exclusive owner on a broker listing. */
    async attachExclusiveOwner(id: string, exclusiveOwnerId: string) {
        if (isMockMode()) {
            const { getMockMyListings } = await import("@/lib/api/my-listings");
            const { exclusiveOwnersApi } = await import("@/lib/api/exclusive-owners");
            const listing = getMockMyListings().find((item) => item.id === id && !item.deletedAt);
            if (!listing) throw new ApiError("Listing not found", 404);
            const owners = await exclusiveOwnersApi.list({ limit: Number.MAX_SAFE_INTEGER });
            const owner = owners.items.find((item) => item.id === exclusiveOwnerId);
            if (!owner) throw new ApiError("Owner not found", 404);
            Object.assign(listing, {
                exclusiveOwnerId,
                ownerId: exclusiveOwnerId,
                ownerOrigin: "custom",
                ownerName: owner.fullName,
                ownerPhoneDigits: storedPhoneDigits(owner.phone),
                updatedAt: new Date().toISOString(),
            });
            return mockInventoryListing(listing);
        }
        return apiFetch<PropertyListing>(`/properties/${id}/exclusive-owner`, {
            method: "PATCH",
            body: JSON.stringify({ exclusiveOwnerId }),
        });
    },

    /** Save a listing for the caller (owner pool or the broker’s own inventory). */
    bookmark(id: string) {
        if (isMockMode()) {
            rememberMockBookmark(id);
            return Promise.resolve({ propertyId: id, isBookmarked: true as const });
        }
        return apiFetch<{ propertyId: string; isBookmarked: true }>(`/properties/${id}/bookmark`, {
            method: "POST",
        });
    },

    /** Remove the caller’s bookmark for a listing. */
    unbookmark(id: string) {
        if (isMockMode()) {
            forgetMockBookmark(id);
            return Promise.resolve({ propertyId: id, isBookmarked: false as const });
        }
        return apiFetch<{ propertyId: string; isBookmarked: false }>(`/properties/${id}/bookmark`, {
            method: "DELETE",
        });
    },

    /** Pin a listing to the top of the caller's My listings (per user, on the server). */
    pin(id: string) {
        if (isMockMode()) {
            mockPinnedIds.add(id);
            return Promise.resolve({ propertyId: id, pinned: true as const });
        }
        return apiFetch<{ propertyId: string; pinned: true }>(`/properties/${id}/pin`, {
            method: "PUT",
        });
    },

    unpin(id: string) {
        if (isMockMode()) {
            mockPinnedIds.delete(id);
            return Promise.resolve({ propertyId: id, pinned: false as const });
        }
        return apiFetch<{ propertyId: string; pinned: false }>(`/properties/${id}/pin`, {
            method: "DELETE",
        });
    },

    /** Owner and Client choices for the My listings filters. */
    peopleOptions(signal?: AbortSignal) {
        return apiFetch<{ owners: PropertyPeopleOption[]; clients: PropertyPeopleOption[] }>(
            "/properties/people-options",
            { signal },
        );
    },

    /** Caller’s saved listings, newest first. */
    listBookmarks(params?: PropertyListQuery, signal?: AbortSignal) {
        if (isMockMode()) {
            return Promise.resolve(mockBookmarkedPage(params));
        }
        return apiFetch<PropertyListPage>(`/properties/bookmarks${buildListQuery(params)}`, {
            signal,
        });
    },

    /**
     * Soft delete: moves the listing to Deleted. 409 while a broker represents
     * it — the API message says to end the representation first.
     */
    moveToDeleted(id: string) {
        return apiFetch<{ id: string; deleted: true; deletedAt: string }>(
            `/properties/${id}/delete`,
            { method: "POST" },
        );
    },

    /** Brings a listing back from Deleted as a draft. Returns the listing. */
    restore(id: string) {
        return apiFetch<PropertyListing>(`/properties/${id}/restore`, { method: "POST" });
    },

    /**
     * Purges a listing that is already in Deleted (404 for a live one). 409 when
     * it carries closed deals or leases — it then stays in Deleted.
     */
    removePermanently(id: string) {
        return apiFetch<{ id: string; deleted: true }>(`/properties/${id}/permanent`, {
            method: "DELETE",
        });
    },

    /**
     * Legacy route, now the same soft delete as `moveToDeleted`. Prefer
     * `moveToDeleted` in new code.
     */
    remove(id: string) {
        return apiFetch<{ id: string; deleted: boolean }>(`/properties/${id}`, {
            method: "DELETE",
        });
    },

    /** No-login detail for a shared link (`/property/:id`). Listing facts only. */
    getPublic(id: string, signal?: AbortSignal) {
        return apiFetch<PublicPropertyListing>(`/properties/public/${id}`, {
            skipAuth: true,
            signal,
        });
    },

    /**
     * Mark an owner listing or a broker exclusive listing as sold. Open deals
     * close as lost with `reason` in their note. Representing brokers are
     * notified only for owner listings.
     */
    markSold(id: string, reason?: string) {
        return apiFetch<PropertyListing>(`/properties/${id}/mark-sold`, {
            method: "POST",
            body: JSON.stringify({ reason: reason?.trim() || undefined }),
        });
    },

    /**
     * Put a sold listing back on the market (`status: available`). Closed
     * contacts stay closed — this only clears sold availability.
     */
    markAvailable(id: string) {
        return apiFetch<PropertyListing>(`/properties/${id}/mark-available`, {
            method: "POST",
        });
    },
});
