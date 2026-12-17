import { apiFetch } from "@/lib/api/client";
import {
    clientsApi,
    getClientWithLeadSummary,
    listClientsPageWithLeadSummary,
    listClientsWithLeadSummary,
    listDeletedClientsPage,
    type NewBuyerInput,
} from "@/lib/api/clients";
import {
    type ExclusiveOwnerItem,
    exclusiveOwnerPhoneDigits,
    exclusiveOwnersApi,
} from "@/lib/api/exclusive-owners";
import { isMockMode, paginateItems } from "@/lib/api/mock-mode";
import type { InfinitePage } from "@/lib/pagination/infinite-page";
import { matchesOwnerSearch } from "@/lib/search/crm-search";
import { clientPhoneForStorage, parseClientMobile } from "@/lib/validation/client-phone";
import type { ExclusiveOwnerFormValues } from "@/lib/validation/exclusive-owner";

import { FEATURE_PLATFORM_OWNER } from "@/config/index";
import {
    type BuyerContactForm,
    emptyOwnerForm,
    moneyToRupees,
    normalizeIndianPhone,
    type OwnerContactForm,
} from "@/features/contacts/contact-form-model";
import type {
    BuyerRow,
    ContactsFilters,
    ContactsSummary,
    DeletedContact,
    OwnerRow,
} from "@/features/contacts/types";
import { DEFAULT_CONTACTS_FILTERS } from "@/features/contacts/types";
import { MOCK_DEALS } from "@/features/pipeline/mock-deals";
import { isLiveStage } from "@/features/pipeline/types";

type ApiOwnerItem = {
    id: string;
    name: string;
    avatarUrl?: string | null;
    phone?: string | null;
    hasActiveRepresentation: boolean;
    propertyCount: number;
    propertyTitles: string[];
    localities: string[];
    city?: string | null;
    email?: string | null;
    ownerKind?: string | null;
    country?: string | null;
    state?: string | null;
    locality?: string | null;
    totalValueInr: number;
    isAllRent: boolean;
    liveDealCount: number;
    origin?: "platform" | "custom";
    property?: Record<string, unknown> | null;
    price?: Record<string, unknown> | null;
    dealTerms?: Record<string, unknown> | null;
    linkedListingId?: string | null;
    linkedListingTitle?: string | null;
    lastSpokeAt?: string | null;
    status?: string | null;
    tags?: string[] | null;
    notes?: string | null;
    properties?: OwnerRow["properties"];
};

type ApiOwnersResponse = {
    items: ApiOwnerItem[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    summary: {
        ownerCount: number;
        lapsedOwnerCount: number;
        platformOwnerCount?: number;
        customOwnerCount?: number;
    };
};

const mockAdvancedBuyers = new Map<string, BuyerContactForm>();
const mockCustomOwners: OwnerRow[] = [];
const mockPlatformOwnerTracking = new Map<
    string,
    Pick<OwnerRow, "status" | "lastSpokeAt" | "tags" | "notes">
>();

function mockOwnerRows(): OwnerRow[] {
    const byName = new Map<string, OwnerRow>();
    for (const deal of MOCK_DEALS) {
        if (deal.owner.origin === "exclusive") continue;
        const existing = byName.get(deal.owner.name);
        if (!existing) {
            byName.set(deal.owner.name, {
                id: `owner_${deal.owner.name.toLowerCase().replace(/\s+/g, "_")}`,
                name: deal.owner.name,
                avatarUrl: deal.owner.avatarUrl,
                phoneDigits: deal.owner.phoneDigits,
                hasActiveRepresentation: deal.owner.isRepresentationActive,
                propertyCount: 1,
                propertyTitles: [deal.property.title],
                properties: [
                    {
                        id: deal.property.id,
                        title: deal.property.title,
                        locality: deal.property.locality,
                        coverUrl: deal.property.imageSrc,
                        propertyType: deal.property.propertyTypeLabel,
                        configuration: deal.property.configLabel,
                    },
                ],
                localities: [deal.property.locality],
                totalValueInr: deal.property.isRent ? 0 : deal.property.amountInr,
                isAllRent: deal.property.isRent,
                liveDealCount: isLiveStage(deal.status) ? 1 : 0,
                origin: "platform",
            });
            continue;
        }
        existing.propertyCount += 1;
        if (!existing.propertyTitles.includes(deal.property.title)) {
            existing.propertyTitles.push(deal.property.title);
            existing.properties?.push({
                id: deal.property.id,
                title: deal.property.title,
                locality: deal.property.locality,
                coverUrl: deal.property.imageSrc,
                propertyType: deal.property.propertyTypeLabel,
                configuration: deal.property.configLabel,
            });
        }
        if (!existing.localities.includes(deal.property.locality)) {
            existing.localities.push(deal.property.locality);
        }
        if (!deal.property.isRent) existing.totalValueInr += deal.property.amountInr;
        existing.isAllRent = existing.isAllRent && deal.property.isRent;
        if (isLiveStage(deal.status)) existing.liveDealCount += 1;
        existing.hasActiveRepresentation =
            existing.hasActiveRepresentation || deal.owner.isRepresentationActive;
    }
    return [...byName.values()].map((owner) => ({
        ...owner,
        ...mockPlatformOwnerTracking.get(owner.id),
    }));
}

function digitsOnly(value: string | null | undefined): string {
    return (value ?? "").replace(/\D/g, "");
}

function coverFromPhotos(photos: unknown): string | undefined {
    if (!Array.isArray(photos)) return undefined;
    for (const item of photos) {
        if (typeof item === "string" && item.trim()) return item.trim();
        if (item && typeof item === "object") {
            const record = item as Record<string, unknown>;
            for (const key of ["url", "src", "path", "href"] as const) {
                const value = record[key];
                if (typeof value === "string" && value.trim()) return value.trim();
            }
        }
    }
    return undefined;
}

function toOwnerRow(item: ApiOwnerItem): OwnerRow {
    const phoneDigits = digitsOnly(item.phone);
    const normalized = phoneDigits.length > 10 ? phoneDigits.slice(-10) : phoneDigits;

    const origin = item.origin ?? "platform";
    const platformLocality =
        item.localities?.find((value) => value && value !== "—" && value !== item.city) ?? "";
    const details =
        origin === "custom"
            ? ({
                  ...emptyOwnerForm(),
                  ...(item as unknown as Partial<OwnerContactForm>),
                  ...(item.property ?? {}),
                  ...(item.price ?? {}),
                  ...(item.dealTerms ?? {}),
                  idProof: null,
                  photos: [],
                  documents: [],
              } as OwnerContactForm)
            : ({
                  ...emptyOwnerForm(),
                  ownerType: item.ownerKind ?? "",
                  email: item.email ?? "",
                  country: item.country ?? "",
                  state: item.state ?? "",
                  city: item.city ?? "",
                  locality: item.locality?.trim() || platformLocality,
                  propertyType: "",
              } as OwnerContactForm);

    const properties = item.properties?.map((property) => {
        const photos = (property as { photos?: unknown }).photos;
        return {
            ...property,
            coverUrl: property.coverUrl || coverFromPhotos(photos),
            configuration: property.configuration || (property as { bhkConfig?: string }).bhkConfig,
        };
    });

    return {
        id: item.id,
        name: item.name?.trim() || "Owner",
        avatarUrl: item.avatarUrl ?? undefined,
        phoneDigits: item.hasActiveRepresentation && normalized ? normalized : undefined,
        hasActiveRepresentation: Boolean(item.hasActiveRepresentation),
        propertyCount: item.propertyCount ?? 0,
        propertyTitles: item.propertyTitles ?? [],
        properties,
        localities: item.localities?.length ? item.localities : ["—"],
        totalValueInr: Number(item.totalValueInr) || 0,
        isAllRent: Boolean(item.isAllRent),
        liveDealCount: item.liveDealCount ?? 0,
        origin,
        propertyIntent: item.property?.intent as OwnerRow["propertyIntent"],
        propertyType: item.property?.propertyType as string | undefined,
        configuration: item.property?.configuration as string | undefined,
        linkedListingId: item.linkedListingId,
        linkedListingTitle: item.linkedListingTitle,
        lastSpokeAt: item.lastSpokeAt,
        status: item.status ?? undefined,
        tags: item.tags ?? undefined,
        notes: item.notes ?? undefined,
        details,
    };
}

function toBuyerRow(
    client: Awaited<ReturnType<typeof listClientsWithLeadSummary>>[number],
): BuyerRow {
    // Never enrich real client records with fixture property facts or details.
    if (!isMockMode()) return { ...client };
    return {
        ...client,
        attachedProperties: client.attachedProperties.map((property) => {
            const deal =
                MOCK_DEALS.find(
                    (item) => item.buyer.id === client.id && item.property.id === property.id,
                ) ?? MOCK_DEALS.find((item) => item.property.id === property.id);
            return {
                ...property,
                locality: property.locality ?? deal?.property.locality,
                coverUrl: property.coverUrl || deal?.property.imageSrc,
                propertyType: deal?.property.propertyTypeLabel,
            };
        }),
        details: mockAdvancedBuyers.get(client.id),
    };
}

function exclusiveOwnerPropertyToCard(
    property: NonNullable<ExclusiveOwnerItem["properties"]>[number],
    fallbackLocality: string,
): NonNullable<OwnerRow["properties"]>[number] {
    return {
        id: property.id,
        title: property.title?.trim() || property.society?.trim() || "Property",
        locality:
            property.society?.trim() ||
            property.address?.trim() ||
            property.city?.trim() ||
            fallbackLocality ||
            "—",
        coverUrl: coverFromPhotos(property.photos),
        propertyType: property.propertyType ?? undefined,
        configuration: property.bhkConfig ?? undefined,
    };
}

function exclusiveOwnerToRow(item: ExclusiveOwnerItem): OwnerRow {
    const phoneDigits = exclusiveOwnerPhoneDigits(item.phone);
    const details: OwnerContactForm = {
        ...emptyOwnerForm(),
        name: item.fullName,
        phone: phoneDigits,
        email: item.email ?? "",
        ownerType: item.ownerType,
        societyName: item.society,
        locality: item.area ?? "",
        country: item.country ?? "",
        state: item.state ?? "",
        city: item.city ?? "",
        pincode: item.pincode ?? "",
        fullAddress: item.fullAddress ?? "",
        address: item.fullAddress ?? "",
        reraNumber: item.reraNumber ?? "",
        source: item.source ?? "",
        notes: item.notes ?? "",
        createPrivateListing: false,
    };

    const fallbackLocality = item.area?.trim() || item.city?.trim() || "";
    const properties = (item.properties ?? [])
        .filter((property): property is NonNullable<typeof property> => Boolean(property?.id))
        .map((property) => exclusiveOwnerPropertyToCard(property, fallbackLocality));

    return {
        id: item.id,
        name: item.fullName,
        avatarUrl: item.avatarUrl?.trim() || undefined,
        phoneDigits,
        hasActiveRepresentation: true,
        propertyCount: Math.max(item.propertyCount, properties.length),
        propertyTitles: properties.length
            ? properties.map((property) => property.title)
            : item.society
              ? [item.society]
              : [],
        properties: properties.length ? properties : undefined,
        localities: [item.area, item.city].filter((value): value is string => Boolean(value)),
        totalValueInr: 0,
        isAllRent: false,
        liveDealCount: 0,
        origin: "custom",
        notes: item.notes ?? undefined,
        deletedAt: item.deletedAt ?? null,
        details,
    };
}

/**
 * Exclusive-owner list often ships only `propertyCount`. Pull the broker’s
 * inventory rows so owner cards can show the same cover stack as buyers.
 */
async function attachExclusiveOwnerListings(
    owners: OwnerRow[],
    signal?: AbortSignal,
    maxPages = 5,
): Promise<OwnerRow[]> {
    const customIds = new Set(
        owners
            .filter(
                (owner) =>
                    owner.origin === "custom" &&
                    owner.propertyCount > 0 &&
                    (!owner.properties?.length ||
                        owner.properties.some((property) => !property.coverUrl)),
            )
            .map((owner) => owner.id),
    );
    if (customIds.size === 0) return owners;

    const byOwner = new Map<string, NonNullable<OwnerRow["properties"]>>();
    try {
        let page = 1;
        let totalPages = 1;
        while (page <= totalPages && page <= maxPages) {
            signal?.throwIfAborted();
            const response = await apiFetch<{
                items?: Array<{
                    id: string;
                    title?: string | null;
                    city?: string | null;
                    address?: string | null;
                    society?: string | null;
                    photos?: unknown;
                    propertyType?: string | null;
                    bhkConfig?: string | null;
                    exclusiveOwnerId?: string | null;
                    exclusiveOwner?: { id?: string | null } | null;
                }>;
                totalPages?: number;
            }>(`/properties?page=${page}&limit=100`, { signal });

            for (const listing of response.items ?? []) {
                const ownerId = listing.exclusiveOwnerId ?? listing.exclusiveOwner?.id ?? null;
                if (!ownerId || !customIds.has(ownerId)) continue;
                const next = exclusiveOwnerPropertyToCard(
                    {
                        id: listing.id,
                        title: listing.title,
                        city: listing.city,
                        address: listing.address,
                        society: listing.society,
                        photos: listing.photos,
                        propertyType: listing.propertyType,
                        bhkConfig: listing.bhkConfig,
                    },
                    listing.city?.trim() || "",
                );
                const list = byOwner.get(ownerId) ?? [];
                if (!list.some((property) => property.id === next.id)) list.push(next);
                byOwner.set(ownerId, list);
            }

            totalPages = Math.max(1, response.totalPages ?? 1);
            page += 1;
        }
    } catch (error) {
        signal?.throwIfAborted();
        if (maxPages === Infinity) throw error;
        return owners;
    }

    if (byOwner.size === 0) return owners;

    return owners.map((owner) => {
        const listings = byOwner.get(owner.id);
        if (!listings?.length) return owner;

        // Prefer fetched covers; keep any existing rows that already had photos.
        const existingById = new Map(
            (owner.properties ?? []).map((property) => [property.id, property]),
        );
        const merged = listings.map((listing) => {
            const existing = existingById.get(listing.id);
            return {
                ...listing,
                coverUrl: listing.coverUrl || existing?.coverUrl,
                title: listing.title || existing?.title || "Property",
            };
        });

        return {
            ...owner,
            propertyCount: Math.max(owner.propertyCount, merged.length),
            propertyTitles: merged.map((property) => property.title),
            properties: merged,
            localities: [
                ...new Set(
                    [
                        ...merged.map((property) => property.locality).filter(Boolean),
                        ...owner.localities,
                    ].filter((value): value is string => Boolean(value)),
                ),
            ],
        };
    });
}

async function listOwners(
    filters: ContactsFilters,
    page = 1,
    limit = 20,
    signal?: AbortSignal,
    withListingCovers = true,
): Promise<{
    owners: OwnerRow[];
    total: number;
    page: number;
    totalPages: number;
    summary: Pick<
        ContactsSummary,
        "ownerCount" | "lapsedOwnerCount" | "platformOwnerCount" | "customOwnerCount"
    >;
}> {
    if (isMockMode()) {
        // Add owner and the listing picker share the exclusive-owner store.
        // Include that store here too, so sample volumes and newly added owners
        // appear in Contacts instead of only in the property form's picker.
        const exclusive = await exclusiveOwnersApi.list({ limit: Number.MAX_SAFE_INTEGER }, signal);
        const customOwners = [
            ...new Map(
                [...exclusive.items.map(exclusiveOwnerToRow), ...mockCustomOwners].map((owner) => [
                    owner.id,
                    owner,
                ]),
            ).values(),
        ];
        const platformOwners = mockOwnerRows();
        const needle = filters.q.trim().toLowerCase();
        const all = [...customOwners, ...platformOwners].filter((owner) => {
            if (filters.ownerOrigin !== "all" && owner.origin !== filters.ownerOrigin) return false;
            if (!needle) return true;
            return [owner.name, ...owner.localities, ...owner.propertyTitles]
                .join(" ")
                .toLowerCase()
                .includes(needle);
        });
        if (filters.sort === "name") all.sort((a, b) => a.name.localeCompare(b.name));
        if (filters.sort === "most_active") all.sort((a, b) => b.liveDealCount - a.liveDealCount);
        const paged = paginateItems(all, page, limit);
        return {
            owners: paged.items,
            total: paged.total,
            page: paged.page,
            totalPages: paged.totalPages,
            summary: {
                ownerCount: all.length,
                lapsedOwnerCount: all.filter(
                    (owner) => owner.origin === "platform" && !owner.hasActiveRepresentation,
                ).length,
                platformOwnerCount: platformOwners.length,
                customOwnerCount: customOwners.length,
            },
        };
    }

    // Exclusive owners are the broker CRM list for the Owners tab.
    // Platform/represented owners remain available when explicitly filtered.
    if (filters.ownerOrigin === "platform") {
        const params = new URLSearchParams();
        if (filters.q.trim()) params.set("search", filters.q.trim());
        params.set("sort", filters.sort);
        params.set("page", String(page));
        params.set("limit", String(limit));
        const qs = params.toString();
        const data = await apiFetch<ApiOwnersResponse>(`/clients/owners${qs ? `?${qs}` : ""}`, {
            signal,
        });
        return {
            owners: (data.items ?? []).map(toOwnerRow),
            total: data.total ?? 0,
            page: data.page ?? page,
            totalPages: Math.max(1, data.totalPages ?? 1),
            summary: {
                ownerCount: data.summary?.ownerCount ?? data.total ?? 0,
                lapsedOwnerCount: data.summary?.lapsedOwnerCount ?? 0,
                platformOwnerCount: data.summary?.platformOwnerCount ?? data.total ?? 0,
                customOwnerCount: data.summary?.customOwnerCount ?? 0,
            },
        };
    }

    const data = await exclusiveOwnersApi.list(
        {
            search: filters.q.trim() || undefined,
            sort: filters.sort === "name" ? "name" : "recent",
            page,
            limit,
        },
        signal,
    );

    const rows = data.items.map(exclusiveOwnerToRow);
    const owners = withListingCovers ? await attachExclusiveOwnerListings(rows, signal) : rows;

    return {
        owners,
        total: data.total,
        page: data.page,
        totalPages: data.totalPages,
        summary: {
            ownerCount: data.total,
            lapsedOwnerCount: 0,
            platformOwnerCount: 0,
            customOwnerCount: data.total,
        },
    };
}

/** With platform owners off, a saved "Platform" / "All" filter falls back to broker-added owners. */
function ownerFiltersForFeature(filters: ContactsFilters): ContactsFilters {
    return FEATURE_PLATFORM_OWNER ? filters : { ...filters, ownerOrigin: "custom" };
}

export type ContactsResult = {
    buyers: BuyerRow[];
    owners: OwnerRow[];
    summary: ContactsSummary;
};

export function sortBuyerRows(rows: BuyerRow[], sort: ContactsFilters["sort"]): BuyerRow[] {
    const sorted = [...rows];
    if (sort === "name") {
        return sorted.sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sort === "most_active") {
        return sorted.sort((a, b) => b.liveDealCount - a.liveDealCount);
    }
    return sorted.sort((a, b) => {
        const aAt = a.lastContactedAt ? new Date(a.lastContactedAt).getTime() : 0;
        const bAt = b.lastContactedAt ? new Date(b.lastContactedAt).getTime() : 0;
        return bAt - aAt;
    });
}

export const contactsApi = {
    async ownerSearchSource(filters: ContactsFilters, signal?: AbortSignal): Promise<OwnerRow[]> {
        const owners: OwnerRow[] = [];
        let page = 1;
        let totalPages = 1;
        while (page <= totalPages) {
            signal?.throwIfAborted();
            const result = await listOwners(
                { ...ownerFiltersForFeature(filters), q: "" },
                page,
                100,
                signal,
                false,
            );
            owners.push(...result.owners);
            totalPages = result.totalPages;
            page++;
        }
        return isMockMode() ? owners : attachExclusiveOwnerListings(owners, signal, Infinity);
    },
    /** One client by id (`GET /clients/:id`); null when it isn't in scope. */
    async getBuyer(id: string, signal?: AbortSignal): Promise<BuyerRow | null> {
        const client = await getClientWithLeadSummary(id, signal);
        return client ? toBuyerRow(client) : null;
    },
    /** Resolve deep links independently of the list's filters and loaded pages. */
    async findContact(
        id: string,
        type?: "buyer" | "owner",
        signal?: AbortSignal,
    ): Promise<{ type: "buyer"; row: BuyerRow } | { type: "owner"; row: OwnerRow } | null> {
        const filters = { ...DEFAULT_CONTACTS_FILTERS, q: "" };
        if (type !== "owner") {
            // One request by id instead of walking every client page.
            const row = await contactsApi.getBuyer(id, signal);
            if (row) return { type: "buyer", row };
        }
        if (type !== "buyer") {
            // Also finds an owner in Deleted, so an old link can restore them.
            const owner = await exclusiveOwnersApi.get(id, signal);
            if (owner) {
                const [row] = isMockMode()
                    ? [exclusiveOwnerToRow(owner)]
                    : await attachExclusiveOwnerListings([exclusiveOwnerToRow(owner)], signal);
                return { type: "owner", row: row! };
            }
            if (FEATURE_PLATFORM_OWNER) {
                let cursor: string | null = null;
                do {
                    const page = await contactsApi.listOwnersPage(
                        { ...filters, ownerOrigin: "platform" },
                        cursor,
                        signal,
                    );
                    const row = page.items.find((item) => item.id === id);
                    if (row) return { type: "owner", row };
                    cursor = page.nextCursor;
                } while (cursor);
            }
        }
        return null;
    },
    /** The Deleted view for clients or owners, newest first. */
    async listDeletedPage(
        type: DeletedContact["type"],
        search: string,
        cursor: string | null,
        signal?: AbortSignal,
    ): Promise<InfinitePage<DeletedContact>> {
        const page = cursor ? Number(cursor) || 1 : 1;
        const limit = 20;
        const result =
            type === "buyer"
                ? await listDeletedClientsPage({ search, page, limit, signal })
                : await exclusiveOwnersApi.listDeleted({ search, page, limit }, signal);
        return {
            items: result.items.map((item): DeletedContact => {
                const shared = {
                    id: item.id,
                    name: item.name,
                    avatarUrl: item.avatarUrl?.trim() || undefined,
                    deletedAt: item.deletedAt ?? null,
                };
                return "leads" in item
                    ? {
                          ...shared,
                          type: "buyer",
                          phoneDigits: item.phoneDigits,
                          wonDealCount: item.closedDealCount,
                          lostDealCount: item.leads.filter(
                              (lead) => lead.stage === "closed_lost" || lead.stage === "lost",
                          ).length,
                          propertyCount: 0,
                      }
                    : {
                          ...shared,
                          type: "owner",
                          phoneDigits: exclusiveOwnerPhoneDigits(item.phone),
                          wonDealCount: 0,
                          lostDealCount: 0,
                          propertyCount: item.propertyCount,
                      };
            }),
            total: result.total,
            nextCursor: result.page < result.totalPages ? String(result.page + 1) : null,
        };
    },
    /** Move a client or owner to Deleted. */
    async remove(type: DeletedContact["type"], id: string): Promise<void> {
        if (type === "buyer") return clientsApi.remove(id);
        if (isMockMode()) {
            const index = mockCustomOwners.findIndex((item) => item.id === id);
            if (index >= 0) mockCustomOwners.splice(index, 1);
            mockPlatformOwnerTracking.delete(id);
        }
        return exclusiveOwnersApi.remove(id);
    },
    restore(type: DeletedContact["type"], id: string, phoneDigits?: string): Promise<void> {
        return type === "buyer"
            ? clientsApi.restore(id, phoneDigits)
            : exclusiveOwnersApi.restore(id, phoneDigits);
    },
    erase(type: DeletedContact["type"], id: string): Promise<void> {
        return type === "buyer" ? clientsApi.erase(id) : exclusiveOwnersApi.erase(id);
    },
    async listBuyersPage(
        filters: ContactsFilters,
        cursor: string | null,
        signal?: AbortSignal,
    ): Promise<InfinitePage<BuyerRow>> {
        const page = cursor ? Number(cursor) || 1 : 1;
        // Buyers are broker Client contacts — `GET /clients` (with lead summary).
        // There is no `/contacts/buyers` route on the API.
        const result = await listClientsPageWithLeadSummary({
            // Searched on the server: each word may match a different field.
            search: filters.q,
            sort: filters.sort,
            page,
            limit: 20,
            signal,
        });
        return {
            items: result.items.map(toBuyerRow),
            total: result.total,
            nextCursor: result.page < result.totalPages ? String(result.page + 1) : null,
        };
    },

    async listOwnersPage(
        filters: ContactsFilters,
        cursor: string | null,
        signal?: AbortSignal,
        searchSource?: () => Promise<OwnerRow[]>,
    ): Promise<InfinitePage<OwnerRow>> {
        const page = cursor ? Number(cursor) || 1 : 1;
        if (filters.q.trim()) {
            const source = await (searchSource?.() ??
                contactsApi.ownerSearchSource(filters, signal));
            signal?.throwIfAborted();
            return paginateItems(
                source.filter((row) => matchesOwnerSearch(row, filters.q)),
                page,
                20,
            );
        }
        const result = await listOwners(ownerFiltersForFeature(filters), page, 20, signal);
        return {
            items: result.owners,
            total: result.total,
            nextCursor: result.page < result.totalPages ? String(result.page + 1) : null,
        };
    },

    async summary(signal?: AbortSignal): Promise<ContactsSummary> {
        const base = { ...DEFAULT_CONTACTS_FILTERS, q: "" };
        const [buyers, owners, platform] = await Promise.all([
            listClientsPageWithLeadSummary({ page: 1, limit: 1, signal }),
            listOwners({ ...base, ownerOrigin: "custom" }, 1, 1, signal),
            FEATURE_PLATFORM_OWNER
                ? listOwners({ ...base, ownerOrigin: "platform" }, 1, 1, signal)
                : Promise.resolve({
                      summary: { lapsedOwnerCount: 0, platformOwnerCount: 0 },
                  }),
        ]);
        return {
            buyerCount: buyers.total,
            ownerCount: owners.summary.customOwnerCount,
            unmatchedBuyerCount: buyers.unlinkedTotal,
            lapsedOwnerCount: platform.summary.lapsedOwnerCount,
            platformOwnerCount: platform.summary.platformOwnerCount,
            customOwnerCount: owners.summary.customOwnerCount,
        };
    },

    /**
     * Buyers from `GET /clients`; exclusive owners from `GET /exclusive-owners`.
     */
    async list(filters: ContactsFilters): Promise<ContactsResult> {
        const search = filters.q.trim();
        const [allClients, searchedClients, ownersResult] = await Promise.all([
            listClientsWithLeadSummary(),
            search ? listClientsWithLeadSummary({ search }) : Promise.resolve(null),
            listOwners(ownerFiltersForFeature(filters)),
        ]);

        const buyersAll = allClients.map(toBuyerRow);
        const buyers = (searchedClients ?? allClients).map(toBuyerRow);

        return {
            buyers: sortBuyerRows(buyers, filters.sort),
            owners: ownersResult.owners,
            summary: {
                buyerCount: buyersAll.length,
                ownerCount: ownersResult.summary.ownerCount,
                unmatchedBuyerCount: buyersAll.filter((row) => row.liveDealCount === 0).length,
                lapsedOwnerCount: ownersResult.summary.lapsedOwnerCount,
                platformOwnerCount: ownersResult.summary.platformOwnerCount,
                customOwnerCount: ownersResult.summary.customOwnerCount,
            },
        };
    },

    async checkDuplicate(
        rawPhone: string,
        countryIso2 = "IN",
    ): Promise<{ id: string; name: string; type: "buyer" | "owner" } | null> {
        if (!parseClientMobile(rawPhone, countryIso2)) return null;
        const phone = clientPhoneForStorage(rawPhone, countryIso2);
        const buyers = await clientsApi.list({ search: phone });
        const buyer = buyers.find((item) => item.phoneDigits === phone);
        if (buyer) return { id: buyer.id, name: buyer.name, type: "buyer" };
        if (isMockMode()) {
            const owner = [...mockCustomOwners, ...mockOwnerRows()].find(
                (item) => item.phoneDigits === phone,
            );
            return owner ? { id: owner.id, name: owner.name, type: "owner" } : null;
        }
        return null;
    },

    /** Create/update buyer via existing `POST|PATCH /clients` — no DB changes. */
    async saveBuyer(input: NewBuyerInput, buyerId?: string): Promise<string | undefined> {
        const saved = buyerId
            ? await clientsApi.update(buyerId, input)
            : await clientsApi.create(input);
        return saved.id;
    },

    async saveOwner(
        values: OwnerContactForm,
        ownerId?: string,
        origin?: "platform" | "custom",
    ): Promise<OwnerRow> {
        if (isMockMode()) {
            if (ownerId) {
                const customIndex = mockCustomOwners.findIndex((item) => item.id === ownerId);
                if (customIndex >= 0) {
                    const current = mockCustomOwners[customIndex]!;
                    const next = ownerRowFromValues(values, ownerId, current.linkedListingId);
                    mockCustomOwners[customIndex] = next;
                    return next;
                }
                if (origin === "custom") {
                    const saved = await exclusiveOwnersApi.update(ownerId, {
                        fullName: values.name.trim(),
                        phone: values.phone,
                        email: values.email,
                        ownerType:
                            values.ownerType === "builder" || values.ownerType === "company"
                                ? values.ownerType
                                : "individual",
                        society: values.societyName,
                        area: values.locality,
                        country: values.country,
                        state: values.state,
                        city: values.city,
                        pincode: values.pincode,
                        fullAddress: values.fullAddress || values.address,
                        reraNumber: values.reraNumber,
                        source: (values.source as ExclusiveOwnerFormValues["source"]) || "",
                        notes: values.notes,
                    });
                    const refreshed = await exclusiveOwnersApi.list({
                        limit: Number.MAX_SAFE_INTEGER,
                    });
                    return exclusiveOwnerToRow(
                        refreshed.items.find((item) => item.id === ownerId) ?? saved,
                    );
                }
                const platform = mockOwnerRows().find((item) => item.id === ownerId);
                if (!platform) throw new Error("Owner not found");
                const tracking = {
                    status: values.status,
                    lastSpokeAt: values.lastSpokeAt,
                    tags: values.tags,
                    notes: values.notes,
                };
                mockPlatformOwnerTracking.set(ownerId, tracking);
                return { ...platform, ...tracking };
            }
            const created = ownerRowFromValues(values, `custom_owner_${Date.now()}`);
            mockCustomOwners.unshift(created);
            return created;
        }

        if (ownerId && origin === "platform") {
            const item = await apiFetch<ApiOwnerItem>(`/contacts/owners/${ownerId}`, {
                method: "PATCH",
                body: JSON.stringify({
                    status: values.status,
                    lastSpokeAt: values.lastSpokeAt,
                    nextFollowUpAt: values.nextFollowUpAt || null,
                    tags: values.tags,
                    notes: values.notes.trim() || null,
                }),
            });
            return toOwnerRow(item);
        }

        const payload: ExclusiveOwnerFormValues = {
            fullName: values.name.trim(),
            phone: normalizeIndianPhone(values.phone),
            email: values.email.trim(),
            ownerType:
                values.ownerType === "builder" || values.ownerType === "company"
                    ? values.ownerType
                    : "individual",
            society: values.societyName.trim(),
            area: values.locality.trim(),
            country: values.country.trim(),
            state: values.state.trim(),
            city: values.city.trim(),
            pincode: values.pincode.trim(),
            fullAddress: values.fullAddress.trim() || values.address.trim(),
            reraNumber: values.reraNumber.trim(),
            source: (values.source as ExclusiveOwnerFormValues["source"]) || "",
            notes: values.notes.trim(),
        };
        if (ownerId) {
            const saved = await exclusiveOwnersApi.update(ownerId, payload);
            return exclusiveOwnerToRow(saved);
        }
        const created = await exclusiveOwnersApi.create(payload);
        return exclusiveOwnerToRow(created);
    },

    linkMockOwnerListing(ownerId: string, listingId: string, title: string): void {
        if (!isMockMode()) return;
        const owner = mockCustomOwners.find((item) => item.id === ownerId);
        if (!owner) return;
        owner.linkedListingId = listingId;
        owner.linkedListingTitle = title;
    },
};

function ownerRowFromValues(
    values: OwnerContactForm,
    id: string,
    linkedListingId: string | null = null,
): OwnerRow {
    const amount =
        values.intent === "sell"
            ? moneyToRupees(values.expectedPrice, values.priceUnit)
            : moneyToRupees(values.expectedRent);
    return {
        id,
        name: values.name.trim(),
        phoneDigits: normalizeIndianPhone(values.phone),
        hasActiveRepresentation: true,
        propertyCount: 1,
        propertyTitles: [values.societyName.trim()],
        localities: [values.locality],
        totalValueInr: amount,
        isAllRent: values.intent !== "sell",
        liveDealCount: 0,
        origin: "custom",
        propertyIntent: values.intent,
        propertyType: values.propertyType,
        configuration: values.configuration,
        linkedListingId,
        linkedListingTitle: values.societyName.trim(),
        lastSpokeAt: values.lastSpokeAt,
        status: values.status,
        tags: values.tags,
        notes: values.notes,
        details: { ...values },
    };
}
