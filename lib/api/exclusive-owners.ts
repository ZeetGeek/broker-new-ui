import { ApiError, apiFetch } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";
import { isTestSampleMode } from "@/lib/testing/test-lab";
import { withTestNetwork } from "@/lib/testing/test-network";
import {
    type ExclusiveOwnerFormValues,
    normalizeExclusiveOwnerPhone,
} from "@/lib/validation/exclusive-owner";

import { MOCK_MY_LISTINGS_SEED } from "@/features/properties/your-listings/mock-my-listings";

export type ExclusiveOwnerProperty = {
    id: string;
    title?: string | null;
    city?: string | null;
    address?: string | null;
    society?: string | null;
    photos?: unknown;
    salePrice?: string | number | null;
    monthlyRent?: string | number | null;
    propertyType?: string | null;
    bhkConfig?: string | null;
};

export type ExclusiveOwnerItem = {
    id: string;
    fullName: string;
    name: string;
    phone: string;
    email: string | null;
    /** Contact photo the broker added. */
    avatarUrl?: string | null;
    ownerType: "individual" | "builder" | "company";
    society: string;
    area: string | null;
    country?: string | null;
    state?: string | null;
    city: string | null;
    pincode: string | null;
    fullAddress: string | null;
    reraNumber: string | null;
    source: string | null;
    notes: string | null;
    propertyCount: number;
    /** Present when the API nests inventory rows on the owner. */
    properties?: ExclusiveOwnerProperty[] | null;
    origin: "custom";
    createdAt: string | null;
    updatedAt: string | null;
    /** When the broker moved them to Deleted. Unset for an active owner. */
    deletedAt?: string | null;
};

export type ExclusiveOwnerListPage = {
    items: ExclusiveOwnerItem[];
    total: number;
    page: number;
    totalPages: number;
    limit: number;
};

export type ExclusiveOwnerListQuery = {
    search?: string;
    sort?: "recent" | "name";
    page?: number;
    limit?: number;
};

export type NewExclusiveOwnerInput = ExclusiveOwnerFormValues & {
    /** Key from `contactPhotosApi.upload`; `null` removes the photo. */
    avatarKey?: string | null;
    /** The number belongs to a deleted owner and this is a different person. */
    releaseDeletedPhone?: boolean;
};

/**
 * Broker-added owners can be edited (`PATCH /exclusive-owners/:id`). Platform
 * owners manage their own details; callers gate those separately.
 */
export function canEditExclusiveOwners(): boolean {
    return true;
}

const mockExclusiveOwners: ExclusiveOwnerItem[] = isTestSampleMode()
    ? MOCK_MY_LISTINGS_SEED.map((listing, index) => ({
          id: listing.exclusiveOwnerId ?? `sample-owner-${listing.id}`,
          fullName:
              listing.ownerName ||
              ["Aarav Shah", "Priya Desai", "Mehul Patel", "Nisha Mehta"][index % 4] +
                  (index > 3 ? ` ${index + 1}` : ""),
          name:
              listing.ownerName ||
              ["Aarav Shah", "Priya Desai", "Mehul Patel", "Nisha Mehta"][index % 4] +
                  (index > 3 ? ` ${index + 1}` : ""),
          phone: `+91980000${String(index).padStart(4, "0")}`,
          email: null,
          ownerType: "individual",
          society: listing.society || "Sample society",
          area: listing.locality,
          country: "India",
          state: null,
          city: listing.city,
          pincode: listing.pinCode,
          fullAddress: listing.address,
          reraNumber: null,
          source: "personal_contact",
          notes: "Sample owner for testing.",
          propertyCount: 1,
          properties: [
              {
                  id: listing.id,
                  title: listing.title,
                  city: listing.city,
                  address: listing.address,
                  photos: listing.imageSrcs,
                  salePrice: listing.saleAmountInr,
                  monthlyRent: listing.rentAmountInr,
                  propertyType: listing.category,
              },
          ],
          origin: "custom",
          createdAt: listing.createdAt,
          updatedAt: listing.updatedAt,
      }))
    : [];

/** Sample owners in Deleted, newest first. */
const mockDeletedOwners: ExclusiveOwnerItem[] = [];

function digitsOnly(value: string): string {
    return value.replace(/\D/g, "");
}

/**
 * On create an empty field is left out. On update it is sent as null — the API
 * keeps a field's old value when it is left out, so clearing needs null.
 */
function toPayload(input: NewExclusiveOwnerInput, updating = false) {
    const phoneDigits = normalizeExclusiveOwnerPhone(input.phone);
    const empty = updating ? null : undefined;
    return {
        fullName: input.fullName.trim(),
        phone: `+91${phoneDigits}`,
        email: input.email.trim() || empty,
        ownerType: input.ownerType,
        society: input.society?.trim() || empty,
        area: input.area?.trim() || empty,
        country: input.country?.trim() || empty,
        state: input.state?.trim() || empty,
        city: input.city?.trim() || empty,
        pincode: input.pincode?.trim() || empty,
        fullAddress: input.fullAddress?.trim() || empty,
        reraNumber: input.reraNumber?.trim() || empty,
        source: input.source || empty,
        notes: input.notes?.trim() || empty,
        avatarKey: input.avatarKey,
        releaseDeletedPhone: input.releaseDeletedPhone,
    };
}

function matchesSearch(item: ExclusiveOwnerItem, search?: string) {
    const needle = search?.trim().toLowerCase();
    if (!needle) return true;
    return [
        item.fullName,
        item.phone,
        item.email ?? "",
        item.society,
        item.area ?? "",
        item.city ?? "",
    ]
        .join(" ")
        .toLowerCase()
        .includes(needle);
}

export const exclusiveOwnersApi = withTestNetwork({
    async list(
        query: ExclusiveOwnerListQuery = {},
        signal?: AbortSignal,
    ): Promise<ExclusiveOwnerListPage> {
        if (isMockMode()) {
            const { getMockMyListings } = await import("@/lib/api/my-listings");
            const inventory = getMockMyListings();
            const owners = mockExclusiveOwners.map((owner) => {
                const properties = inventory.filter(
                    (listing) => listing.exclusiveOwnerId === owner.id && !listing.deletedAt,
                );
                return {
                    ...owner,
                    propertyCount: properties.length,
                    properties: properties.map((listing) => ({
                        id: listing.id,
                        title: listing.title,
                        city: listing.city,
                        address: listing.address,
                        photos: listing.imageSrcs,
                        salePrice: listing.saleAmountInr,
                        monthlyRent: listing.rentAmountInr,
                        propertyType: listing.category,
                        bhkConfig: listing.configLabel,
                    })),
                };
            });
            const filtered = owners.filter((item) => matchesSearch(item, query.search));
            filtered.sort((a, b) =>
                query.sort === "name"
                    ? a.fullName.localeCompare(b.fullName)
                    : Date.parse(b.updatedAt || b.createdAt || "") -
                          Date.parse(a.updatedAt || a.createdAt || "") || 0,
            );
            const page = query.page ?? 1;
            const limit = query.limit ?? 20;
            const start = (page - 1) * limit;
            const items = filtered.slice(start, start + limit);
            return {
                items,
                total: filtered.length,
                page,
                totalPages: Math.max(1, Math.ceil(filtered.length / limit)),
                limit,
            };
        }

        const params = new URLSearchParams();
        if (query.search?.trim()) params.set("search", query.search.trim());
        if (query.sort) params.set("sort", query.sort);
        if (query.page != null) params.set("page", String(query.page));
        if (query.limit != null) params.set("limit", String(query.limit));
        const qs = params.toString();
        return apiFetch<ExclusiveOwnerListPage>(`/exclusive-owners${qs ? `?${qs}` : ""}`, {
            signal,
        });
    },

    /** One owner contact, also from Deleted (`deletedAt` is set then). */
    async get(ownerId: string, signal?: AbortSignal): Promise<ExclusiveOwnerItem | null> {
        if (isMockMode()) {
            const active = await exclusiveOwnersApi.list({ limit: Number.MAX_SAFE_INTEGER });
            return (
                [...active.items, ...mockDeletedOwners].find((item) => item.id === ownerId) ?? null
            );
        }
        try {
            return await apiFetch<ExclusiveOwnerItem>(
                `/exclusive-owners/${encodeURIComponent(ownerId)}`,
                { signal },
            );
        } catch (error) {
            // A platform owner's id, or someone this broker can't see.
            if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
                return null;
            }
            throw error;
        }
    },

    /** Owners in Deleted, newest first. Erased ones are gone from this list. */
    async listDeleted(
        query: Pick<ExclusiveOwnerListQuery, "search" | "page" | "limit"> = {},
        signal?: AbortSignal,
    ): Promise<ExclusiveOwnerListPage> {
        const page = query.page ?? 1;
        const limit = query.limit ?? 20;
        if (isMockMode()) {
            const all = mockDeletedOwners.filter((item) => matchesSearch(item, query.search));
            return {
                items: all.slice((page - 1) * limit, page * limit),
                total: all.length,
                page,
                totalPages: Math.max(1, Math.ceil(all.length / limit)),
                limit,
            };
        }
        const params = new URLSearchParams({ page: String(page), limit: String(limit) });
        if (query.search?.trim()) params.set("search", query.search.trim());
        return apiFetch<ExclusiveOwnerListPage>(`/exclusive-owners/deleted?${params}`, { signal });
    },

    async create(input: NewExclusiveOwnerInput): Promise<ExclusiveOwnerItem> {
        if (isMockMode()) {
            const phoneDigits = normalizeExclusiveOwnerPhone(input.phone);
            const created: ExclusiveOwnerItem = {
                id: `exclusive_owner_${Date.now()}`,
                fullName: input.fullName.trim(),
                name: input.fullName.trim(),
                phone: `+91${phoneDigits}`,
                email: input.email.trim() || null,
                avatarUrl: input.avatarKey ?? null,
                ownerType: input.ownerType,
                society: input.society?.trim() || "",
                area: input.area?.trim() || null,
                country: input.country?.trim() || null,
                state: input.state?.trim() || null,
                city: input.city?.trim() || null,
                pincode: input.pincode?.trim() || null,
                fullAddress: input.fullAddress?.trim() || null,
                reraNumber: input.reraNumber?.trim() || null,
                source: input.source || null,
                notes: input.notes?.trim() || null,
                propertyCount: 0,
                origin: "custom",
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString(),
            };
            mockExclusiveOwners.unshift(created);
            return created;
        }

        return apiFetch<ExclusiveOwnerItem>("/exclusive-owners", {
            method: "POST",
            body: JSON.stringify(toPayload(input)),
        });
    },

    async update(ownerId: string, input: NewExclusiveOwnerInput): Promise<ExclusiveOwnerItem> {
        if (!isMockMode()) {
            return apiFetch<ExclusiveOwnerItem>(
                `/exclusive-owners/${encodeURIComponent(ownerId)}`,
                { method: "PATCH", body: JSON.stringify(toPayload(input, true)) },
            );
        }
        const index = mockExclusiveOwners.findIndex((owner) => owner.id === ownerId);
        if (index < 0) throw new ApiError("Owner not found", 404);
        const payload = toPayload(input);
        const current = mockExclusiveOwners[index];
        const { avatarKey, releaseDeletedPhone: _release, ...fields } = payload;
        const updated: ExclusiveOwnerItem = {
            ...current,
            ...fields,
            avatarUrl: avatarKey === undefined ? current.avatarUrl : avatarKey,
            name: payload.fullName,
            email: payload.email ?? null,
            society: payload.society ?? "",
            area: payload.area ?? null,
            country: payload.country ?? null,
            state: payload.state ?? null,
            city: payload.city ?? null,
            pincode: payload.pincode ?? null,
            fullAddress: payload.fullAddress ?? null,
            reraNumber: payload.reraNumber ?? null,
            source: payload.source ?? null,
            notes: payload.notes ?? null,
            updatedAt: new Date().toISOString(),
        };
        mockExclusiveOwners[index] = updated;
        const { getMockMyListings } = await import("@/lib/api/my-listings");
        for (const listing of getMockMyListings()) {
            if (listing.exclusiveOwnerId === ownerId) {
                listing.ownerName = updated.fullName;
                listing.ownerPhoneDigits = exclusiveOwnerPhoneDigits(updated.phone);
            }
        }
        return updated;
    },

    /** Save only an owner's notes (partial PATCH); other details stay as they are. */
    async updateNotes(ownerId: string, notes: string | null): Promise<void> {
        const value = notes?.trim() || null;
        if (isMockMode()) {
            const owner = mockExclusiveOwners.find((item) => item.id === ownerId);
            if (owner) owner.notes = value;
            return;
        }
        await apiFetch<ExclusiveOwnerItem>(`/exclusive-owners/${encodeURIComponent(ownerId)}`, {
            method: "PATCH",
            body: JSON.stringify({ notes: value }),
        });
    },

    /**
     * Move an owner to Deleted. Their listings stay in My listings; published,
     * unsold ones move to drafts (a listing needs an owner to call to be live).
     */
    async remove(ownerId: string): Promise<void> {
        if (isMockMode()) {
            const index = mockExclusiveOwners.findIndex((item) => item.id === ownerId);
            if (index < 0) return;
            const [owner] = mockExclusiveOwners.splice(index, 1);
            mockDeletedOwners.unshift({ ...owner!, deletedAt: new Date().toISOString() });
            // Same as the API: a live listing with no owner to call goes back to a draft.
            const { getMockMyListings } = await import("@/lib/api/my-listings");
            for (const listing of getMockMyListings()) {
                if (
                    listing.exclusiveOwnerId === ownerId &&
                    !listing.isSold &&
                    listing.status === "published"
                ) {
                    listing.status = "draft";
                }
            }
            return;
        }
        await apiFetch<void>(`/exclusive-owners/${encodeURIComponent(ownerId)}`, {
            method: "DELETE",
        });
    },

    /**
     * Bring an owner back on every listing still linked to them. `phoneDigits`
     * replaces a number that another owner has now (409 `phone_in_use`).
     */
    async restore(ownerId: string, phoneDigits?: string): Promise<void> {
        const phone = phoneDigits ? `+91${normalizeExclusiveOwnerPhone(phoneDigits)}` : undefined;
        if (isMockMode()) {
            const index = mockDeletedOwners.findIndex((item) => item.id === ownerId);
            if (index < 0) return;
            const [owner] = mockDeletedOwners.splice(index, 1);
            mockExclusiveOwners.unshift({
                ...owner!,
                deletedAt: null,
                ...(phone ? { phone } : {}),
            });
            return;
        }
        await apiFetch<ExclusiveOwnerItem>(
            `/exclusive-owners/${encodeURIComponent(ownerId)}/restore`,
            { method: "POST", body: JSON.stringify(phone ? { phone } : {}) },
        );
    },

    /** Wipe a deleted owner's personal details for good. */
    async erase(ownerId: string): Promise<void> {
        if (isMockMode()) {
            const index = mockDeletedOwners.findIndex((item) => item.id === ownerId);
            if (index >= 0) mockDeletedOwners.splice(index, 1);
            return;
        }
        await apiFetch<void>(`/exclusive-owners/${encodeURIComponent(ownerId)}/permanent`, {
            method: "DELETE",
        });
    },
});

export function exclusiveOwnerPhoneDigits(phone: string): string {
    const digits = digitsOnly(phone);
    return digits.length > 10 ? digits.slice(-10) : digits;
}
