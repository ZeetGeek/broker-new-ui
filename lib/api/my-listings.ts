import { ApiError } from "@/lib/api/client";
import {
    type AttachedClientRef,
    attachedClientsByProperty,
    attachedClientsForProperties,
    soldToClientsForProperties,
} from "@/lib/api/clients";
import { exclusiveOwnerPhoneDigits } from "@/lib/api/exclusive-owners";
import { isMockMode, paginateItems } from "@/lib/api/mock-mode";
import {
    type CreatePropertyInput,
    isMockPinned,
    propertiesApi,
    type PropertyListing,
    type PropertyListQuery,
    type PropertyPeopleOption,
    type UpdatePropertyInput,
} from "@/lib/api/properties";
import { dealListingApiQuery } from "@/lib/properties/deal-listing-query";
import { matchesPropertyCriteria, normalizePropertyCriteria } from "@/lib/properties/list-criteria";
import {
    collectPeopleFilterOptions,
    type FilterPerson,
    matchesPeopleFilters,
    type PeopleFilterOptions,
} from "@/lib/properties/people-filters";
import { matchesListingSearch } from "@/lib/search/crm-search";
import { withTestNetwork } from "@/lib/testing/test-network";

import {
    bhkValuesToApiConfig,
    mapPropertyListingToMyItem,
    myListingInputToCreatePayload,
    myListingInputToUpdatePayload,
    photoOrderForUpdate,
    propertyTypeToApiFilters,
    urlsToPhotoFiles,
} from "@/features/properties/your-listings/map-my-listing";
import {
    applyListingUpdate,
    MOCK_MY_LISTINGS_SEED,
} from "@/features/properties/your-listings/mock-my-listings";
import type {
    CreateMyListingInput,
    MyListingItem,
    MyListingsFilters,
    MyListingsResult,
    MyListingStatus,
    UpdateMyListingInput,
} from "@/features/properties/your-listings/types";
import { DEFAULT_MY_LISTINGS_FILTERS } from "@/features/properties/your-listings/types";

const PAGE_SIZE = 20;

let mockMyListings: MyListingItem[] = MOCK_MY_LISTINGS_SEED.map((item) => ({
    ...item,
    imageSrcs: [...item.imageSrcs],
    amenities: [...item.amenities],
    nearbyPlaces: [...(item.nearbyPlaces ?? [])],
    suitableFor: [...(item.suitableFor ?? [])],
    cabins: item.cabins ?? null,
    meetingRooms: item.meetingRooms ?? null,
    workstations: item.workstations ?? null,
    ceilingHeightFt: item.ceilingHeightFt ?? null,
}));

/** Shared sample inventory for property pickers and detail pages. */
export function getMockMyListings(): MyListingItem[] {
    return mockMyListings;
}

function filterMyListings(filters: MyListingsFilters, source = mockMyListings): MyListingItem[] {
    let items = source.filter((item) => {
        if (!matchesListingSearch(item, filters.q)) return false;
        if (filters.type === "sale" && item.transactionType === "rent") return false;
        if (filters.type === "rent" && item.transactionType === "sale") return false;
        if (
            filters.propertyType &&
            item.propertyType !== filters.propertyType &&
            item.subtype !== filters.propertyType
        ) {
            return false;
        }
        if (filters.bhk.length && !filters.bhk.includes(String(item.bhk))) return false;
        if (filters.status === "deleted") {
            if (!item.deletedAt) return false;
        } else {
            if (item.deletedAt) return false;
            if (filters.status === "sold") {
                if (!item.isSold) return false;
            } else if (filters.status) {
                if (item.isSold || item.status !== filters.status) return false;
            }
        }
        if (
            !matchesPeopleFilters(
                item.exclusiveOwnerId ?? item.ownerId,
                // A sold listing has no active clients left; match its buyer.
                [
                    ...(item.attachedClients ?? []),
                    ...(item.isSold ? (item.soldToClients ?? []) : []),
                ],
                filters,
            )
        )
            return false;
        if (!matchesListingCriteria(item, filters)) return false;
        return true;
    });

    items = [...items].sort((a, b) => {
        const aAmount = a.saleAmountInr ?? a.rentAmountInr ?? 0;
        const bAmount = b.saleAmountInr ?? b.rentAmountInr ?? 0;
        if (filters.sort === "price_asc") return aAmount - bAmount;
        if (filters.sort === "price_desc") return bAmount - aAmount;
        return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return items;
}

function matchesListingCriteria(item: MyListingItem, filters: MyListingsFilters) {
    return matchesPropertyCriteria(
        {
            ...item,
            propertyAge: item.propertyAge == null ? null : String(item.propertyAge),
            listedAt: item.publishedAt ?? item.createdAt,
            parkingSpaces:
                item.parkingSpaces ??
                (item.parking === "3plus" ? 3 : item.parking === "none" ? 0 : Number(item.parking)),
        },
        { ...filters.propertyFilters, type: filters.type },
    );
}

async function mockMyListingsSummary(filters?: MyListingsFilters): Promise<MyListingsSummary> {
    let rows = mockMyListings;
    if (filters) {
        const ids = rows.map((item) => item.id);
        const [attached, soldTo] = await Promise.all([
            attachedClientsForProperties(ids),
            soldToClientsForProperties(ids),
        ]);
        const source = rows.map((item) => ({
            ...item,
            attachedClients: attached.get(item.id) ?? [],
            soldToClients: soldTo.get(item.id) ?? [],
        }));
        rows = [
            ...filterMyListings({ ...filters, status: "" }, source),
            ...filterMyListings({ ...filters, status: "deleted" }, source),
        ];
    }
    const live = rows.filter((item) => !item.deletedAt);
    return {
        total: live.length,
        published: live.filter((item) => item.status === "published" && !item.isSold).length,
        draft: live.filter((item) => item.status === "draft" && !item.isSold).length,
        unpublished: live.filter((item) => item.status === "unpublished").length,
        sold: live.filter((item) => item.isSold).length,
        deleted: rows.length - live.length,
        sale: live.filter((item) => !item.isSold && item.transactionType !== "rent").length,
        rent: live.filter((item) => !item.isSold && item.transactionType !== "sale").length,
    };
}

export type MyListingsSummary = {
    total: number;
    published: number;
    draft: number;
    unpublished: number;
    sold: number;
    deleted?: number;
    sale: number;
    rent: number;
};

function filtersToQuery(filters: MyListingsFilters, pinnedFirst = false): PropertyListQuery {
    const typeFilters = propertyTypeToApiFilters(filters.propertyType);
    // Every filter runs on the server, so the list pages normally and never
    // downloads the whole inventory to filter it here.
    const criteria = normalizePropertyCriteria({
        ...filters.propertyFilters,
        type: filters.type || filters.propertyFilters?.type || "",
    });
    return {
        listing: dealListingApiQuery({ type: criteria.type, propertyFilters: criteria }),
        where: criteria.where || undefined,
        exclusiveOwnerId: filters.ownerId || undefined,
        clientId: filters.clientId || undefined,
        // Searched on the server: title, address, owner, attached clients, PIN, phone.
        search: filters.q.trim() || undefined,
        transactionType: filters.type || undefined,
        ...typeFilters,
        bhkConfig: filters.bhk.length > 0 ? bhkValuesToApiConfig(filters.bhk) : undefined,
        publishStatus:
            filters.status === "draft" || filters.status === "published"
                ? filters.status
                : undefined,
        status: filters.status === "sold" ? "sold" : undefined,
        excludeSold:
            filters.status === "published" || filters.status === "draft" ? true : undefined,
        deleted: filters.status === "deleted" ? "only" : undefined,
        // Pins lead the list on the server, inside the same filters and sort.
        pinnedFirst: pinnedFirst && filters.status !== "deleted" ? true : undefined,
        sort: filters.sort,
        page: filters.page,
        limit: PAGE_SIZE,
    };
}

export const myListingsApi = withTestNetwork({
    /** Whole inventory, or with `filters` only what matches them (the tab is ignored). */
    async summary(filters?: MyListingsFilters, signal?: AbortSignal): Promise<MyListingsSummary> {
        if (isMockMode()) {
            return mockMyListingsSummary(filters);
        }
        // One request: this used to be six list calls (plus six preflights)
        // on every My listings load and refresh.
        const counts = await propertiesApi.inventoryCounts(
            filters && {
                ...filtersToQuery({ ...filters, status: "" }),
                sort: undefined,
                page: undefined,
                limit: undefined,
            },
            signal,
        );
        return {
            total: counts.total,
            published: counts.published,
            draft: counts.draft,
            unpublished: 0,
            sold: counts.sold,
            deleted: counts.deleted,
            sale: counts.sale,
            rent: counts.rent,
        };
    },

    async list(
        filters: Partial<MyListingsFilters> = {},
        signal?: AbortSignal,
        /** Owners have no buyer book, so skip the leads scan for them. */
        options: {
            withAttachedClients?: boolean;
            /** Loads the clients of the listings on this page. */
            attachedClients?: (
                propertyIds: string[],
                signal?: AbortSignal,
            ) => Promise<Map<string, AttachedClientRef[]>>;
            /** Broker My listings: the caller's pins first (server-side). */
            pinnedFirst?: boolean;
        } = {},
    ): Promise<MyListingsResult> {
        const { withAttachedClients = true } = options;
        const merged: MyListingsFilters = { ...DEFAULT_MY_LISTINGS_FILTERS, ...filters };
        const loadAttached = (propertyIds: string[]) =>
            (withAttachedClients || merged.clientId
                ? (options.attachedClients ?? attachedClientsForProperties)(propertyIds, signal)
                : Promise.resolve(new Map<string, AttachedClientRef[]>())
            ).then(
                (clients) => ({ clients, unavailable: false }),
                (error: unknown) => {
                    if (merged.clientId || signal?.aborted) throw error;
                    return { clients: new Map<string, AttachedClientRef[]>(), unavailable: true };
                },
            );
        // Sold listings: who it was sold to. Shown, never required — a failure
        // just leaves the line off the card.
        const loadSoldTo = (items: readonly MyListingItem[]) => {
            const soldIds = items.filter((item) => item.isSold).map((item) => item.id);
            if (!withAttachedClients || soldIds.length === 0) {
                return Promise.resolve(new Map<string, AttachedClientRef[]>());
            }
            return soldToClientsForProperties(soldIds, signal).catch((error: unknown) => {
                if (signal?.aborted) throw error;
                return new Map<string, AttachedClientRef[]>();
            });
        };
        const attach = (
            item: MyListingItem,
            attached: Map<string, AttachedClientRef[]>,
            soldTo: Map<string, AttachedClientRef[]> = new Map(),
        ): MyListingItem => ({
            ...item,
            attachedClients: (attached.get(item.id) ?? []).map((client) => ({ ...client })),
            soldToClients: (soldTo.get(item.id) ?? []).map((client) => ({ ...client })),
        });
        if (isMockMode()) {
            const [attached, soldTo] = await Promise.all([
                loadAttached(mockMyListings.map((item) => item.id)),
                loadSoldTo(mockMyListings),
            ]);
            const matched = filterMyListings(
                merged,
                mockMyListings.map((item) => ({
                    ...attach(item, attached.clients, soldTo),
                    isPinned: isMockPinned(item.id),
                })),
            );
            const pinFirst = options.pinnedFirst && merged.status !== "deleted";
            const paged = paginateItems(
                pinFirst
                    ? [
                          ...matched.filter((item) => item.isPinned),
                          ...matched.filter((item) => !item.isPinned),
                      ]
                    : matched,
                merged.page,
                PAGE_SIZE,
            );
            return {
                items: paged.items,
                total: paged.total,
                page: paged.page,
                totalPages: paged.totalPages,
                clientsUnavailable: attached.unavailable,
            };
        }
        // Search, every filter and pinned-first ordering run on the server,
        // one page at a time.
        const query = filtersToQuery(merged, options.pinnedFirst);
        // Clients are asked for only for the listings on this page.
        const source = await propertiesApi.list(query, signal);
        const mapped = source.items.map(mapPropertyListingToMyItem);
        const [attached, soldTo] = await Promise.all([
            loadAttached(mapped.map((item) => item.id)),
            loadSoldTo(mapped),
        ]);
        return {
            items: mapped.map((item) => attach(item, attached.clients, soldTo)),
            total: source.total,
            page: source.page,
            totalPages: Math.max(1, source.totalPages),
            clientsUnavailable: attached.unavailable,
        };
    },

    /** Pin or unpin a listing on the caller's My listings (kept on the server). */
    async setPinned(propertyId: string, pinned: boolean): Promise<void> {
        if (pinned) await propertiesApi.pin(propertyId);
        else await propertiesApi.unpin(propertyId);
    },

    /** Owner and Client choices for the filter sheet, built by the API. */
    async peopleOptions(signal?: AbortSignal): Promise<PeopleFilterOptions> {
        if (isMockMode()) {
            const [attached, soldTo] = await Promise.all([
                attachedClientsByProperty(signal),
                soldToClientsForProperties(
                    mockMyListings.filter((item) => item.isSold).map((item) => item.id),
                    signal,
                ),
            ]);
            return collectPeopleFilterOptions(
                mockMyListings.map((item) => {
                    const id = item.exclusiveOwnerId ?? item.ownerId;
                    return {
                        owner:
                            id && item.ownerName
                                ? {
                                      id,
                                      name: item.ownerName,
                                      phoneDigits: item.ownerPhoneDigits,
                                      ownerType: item.ownerType,
                                  }
                                : null,
                        clients: [...(attached.get(item.id) ?? []), ...(soldTo.get(item.id) ?? [])],
                    };
                }),
            );
        }
        const options = await propertiesApi.peopleOptions(signal);
        const person = (row: PropertyPeopleOption, fallbackName: string): FilterPerson => {
            const digits = row.phone ? exclusiveOwnerPhoneDigits(row.phone) : "";
            return {
                id: row.id,
                name: row.name?.trim() || fallbackName,
                phoneDigits: digits.length === 10 ? digits : null,
                imageUrl: row.imageUrl ?? null,
                ownerType: row.ownerType ?? null,
                clientType: row.clientType ?? null,
                dealStatus: row.dealStatus ?? null,
            };
        };
        return {
            owners: options.owners.map((row) => person(row, "Owner")),
            clients: options.clients.map((row) => person(row, "Client")),
        };
    },

    async get(propertyId: string): Promise<MyListingItem | null> {
        if (isMockMode()) {
            return mockMyListings.find((item) => item.id === propertyId) ?? null;
        }
        try {
            const listing = await propertiesApi.get(propertyId);
            return mapPropertyListingToMyItem(listing);
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) return null;
            throw error;
        }
    },

    async create(input: CreateMyListingInput): Promise<MyListingItem> {
        if (isMockMode()) {
            const created: MyListingItem = {
                id: `ml_${Date.now()}`,
                title: input.title,
                configLabel: input.bhk > 0 ? `${input.bhk} BHK` : input.propertyType,
                category: input.category,
                propertyType: input.propertyType,
                subtype: input.subtype ?? null,
                propertyTypeLabel: input.propertyType,
                bhk: input.bhk,
                locality: input.locality,
                city: input.city,
                address: input.address,
                pinCode: input.pinCode,
                landmark: input.landmark ?? "",
                society: input.society ?? "",
                transactionType: input.transactionType,
                saleAmountInr: input.saleAmountInr,
                rentAmountInr: input.rentAmountInr,
                areaSqft: input.areaSqft,
                furnishing: input.furnishing,
                furnishingLabel:
                    input.furnishing === "furnished"
                        ? "Furnished"
                        : input.furnishing === "semi"
                          ? "Semi-furnished"
                          : input.furnishing === "unfurnished"
                            ? "Unfurnished"
                            : "",
                bathrooms: input.bathrooms,
                balconies: input.balconies,
                floorNumber: input.floorNumber,
                totalFloors: input.totalFloors,
                facing: input.facing,
                parking: input.parking ?? "none",
                // Left empty: nothing to show, rather than "None".
                ...(input.parking == null ? { parkingSpaces: null } : {}),
                maintenanceInr: input.maintenanceInr,
                commissionPercent: input.commissionPercent ?? null,
                commissionAmount: input.commissionAmount ?? null,
                securityDeposit: input.securityDeposit ?? null,
                securityDepositMode: input.securityDepositMode ?? null,
                description: input.description,
                amenities: input.amenities,
                nearbyPlaces: input.nearbyPlaces ?? [],
                suitableFor: input.suitableFor ?? [],
                cabins: input.cabins ?? null,
                meetingRooms: input.meetingRooms ?? null,
                workstations: input.workstations ?? null,
                ceilingHeightFt: input.ceilingHeightFt ?? null,
                videoUrl: input.videoUrl ?? "",
                virtualTourUrl: input.virtualTourUrl ?? "",
                availableFrom: input.availableFrom,
                status: input.publish ? "published" : "draft",
                inboundRequestCount: 0,
                listedDaysAgo: 0,
                photoCount: input.imageSrcs.length,
                imageSrc: input.imageSrcs[0] ?? "",
                imageSrcs: input.imageSrcs,
                publishedAt: input.publish ? new Date().toISOString() : null,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            mockMyListings = [created, ...mockMyListings];
            return created;
        }
        const photos = input.photoFiles?.length
            ? input.photoFiles
            : await urlsToPhotoFiles(input.imageSrcs.filter((src) => !src.startsWith("blob:")));
        const payload = myListingInputToCreatePayload(input) as CreatePropertyInput;
        const created = await propertiesApi.create({ ...payload, photos });
        return mapPropertyListingToMyItem(created);
    },

    async update(propertyId: string, input: UpdateMyListingInput): Promise<MyListingItem | null> {
        if (isMockMode()) {
            const index = mockMyListings.findIndex((item) => item.id === propertyId);
            if (index < 0) return null;
            const next = applyListingUpdate(mockMyListings[index]!, input);
            mockMyListings[index] = next;
            return next;
        }

        // The photo diff needs the stored listing. When it is gone (deleted in
        // another tab or device), report "no listing" like `get` does, so the
        // form can say so instead of showing the read's bare "not found".
        let existing: PropertyListing;
        try {
            existing = await propertiesApi.get(propertyId);
        } catch (error) {
            if (error instanceof ApiError && error.status === 404) return null;
            throw error;
        }
        const existingPhotos = (existing.photos ?? []).filter(Boolean);
        const nextPhotos = input.imageSrcs;

        let photos: File[] | undefined;
        let deletePhotoUrls: string[] | undefined;
        let photoOrder: string[] | undefined;

        if (nextPhotos) {
            const keptRemote = nextPhotos.filter((src) => existingPhotos.includes(src));
            deletePhotoUrls = existingPhotos.filter((src) => !keptRemote.includes(src));
            photos = input.photoFiles?.length
                ? input.photoFiles
                : await urlsToPhotoFiles(
                      nextPhotos.filter(
                          (src) => !existingPhotos.includes(src) && !src.startsWith("blob:"),
                      ),
                  );
            // Keeps the form's cover and order, e.g. a replaced cover stays first.
            photoOrder = photoOrderForUpdate(nextPhotos, existingPhotos, photos.length);
        }

        const fields = myListingInputToUpdatePayload(input) as UpdatePropertyInput;
        const updated = await propertiesApi.update(propertyId, {
            ...fields,
            ...(photos?.length ? { photos } : {}),
            ...(deletePhotoUrls?.length ? { deletePhotoUrls } : {}),
            ...(photoOrder ? { photoOrder } : {}),
        });
        return mapPropertyListingToMyItem(updated);
    },

    async setStatus(propertyId: string, status: MyListingStatus): Promise<MyListingItem | null> {
        if (isMockMode()) {
            return this.update(propertyId, { status });
        }
        // Errors go to the caller: the server says why (deleted, not allowed to
        // publish, …), where a bare null only ever read as "try again".
        const publishStatus = status === "published" ? "published" : "draft";
        const updated = await propertiesApi.setPublication(propertyId, publishStatus);
        return mapPropertyListingToMyItem(updated);
    },

    /** Clear sold availability so the listing can show again. */
    async markAvailable(propertyId: string): Promise<MyListingItem | null> {
        if (isMockMode()) {
            const index = mockMyListings.findIndex((item) => item.id === propertyId);
            if (index < 0) return null;
            const next: MyListingItem = {
                ...mockMyListings[index],
                isSold: false,
                soldAt: null,
                soldReason: null,
                status: "published",
                updatedAt: new Date().toISOString(),
            };
            mockMyListings = [
                ...mockMyListings.slice(0, index),
                next,
                ...mockMyListings.slice(index + 1),
            ];
            return next;
        }
        // As setStatus: the caller shows the server's reason.
        const updated = await propertiesApi.markAvailable(propertyId);
        return mapPropertyListingToMyItem(updated);
    },

    async restore(propertyId: string): Promise<void> {
        if (isMockMode()) {
            const item = mockMyListings.find((item) => item.id === propertyId && item.deletedAt);
            if (!item) throw new Error("Deleted property not found");
            item.deletedAt = null;
            item.status = "draft";
            return;
        }
        await propertiesApi.restore(propertyId);
    },

    async removePermanently(propertyId: string): Promise<void> {
        if (isMockMode()) {
            const item = mockMyListings.find((item) => item.id === propertyId && item.deletedAt);
            if (!item) throw new Error("Deleted property not found");
            mockMyListings = mockMyListings.filter((item) => item.id !== propertyId);
            return;
        }
        await propertiesApi.removePermanently(propertyId);
    },

    async remove(propertyId: string): Promise<void> {
        if (isMockMode()) {
            mockMyListings = mockMyListings.map((item) =>
                item.id === propertyId ? { ...item, deletedAt: new Date().toISOString() } : item,
            );
            if (!mockMyListings.some((item) => item.id === propertyId)) {
                throw new Error("Property not found");
            }
            return;
        }
        await propertiesApi.moveToDeleted(propertyId);
    },
});
