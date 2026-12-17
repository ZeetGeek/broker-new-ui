import { ApiError, apiFetch } from "@/lib/api/client";
import { isMockMode, paginateItems } from "@/lib/api/mock-mode";
import { isActiveLeadStage } from "@/lib/properties/lead-stage";
import { withTestNetwork } from "@/lib/testing/test-network";
import type { BuyerPropertyKind, BuyerSource } from "@/lib/validation/buyer";

import {
    MOCK_CLIENTS,
    MOCK_DELETED_CLIENTS,
    MOCK_ERASED_CLIENT_IDS,
    MOCK_PROPERTY_CLIENTS,
} from "@/features/clients/mock-clients";
import type { ClientItem, ClientLookingFor } from "@/features/clients/types";
import type { BuyerDocument } from "@/features/contacts/document-rules";
import { MOCK_DEALS } from "@/features/pipeline/mock-deals";
import { isLiveStage } from "@/features/pipeline/types";

export type PropertyClientsResult = {
    /** Every buyer on the broker's book. */
    clients: ClientItem[];
    /** Ids already attached to this property. */
    attachedIds: string[];
    /** API pipeline stage (`new`, `site_visit`, `closed_won`, …) per attached client id. */
    attachedStages: Record<string, string | null>;
};

export type AttachedClientRef = {
    id: string;
    name: string;
    stage?: string | null;
    /** Last 10 mobile digits, when the API sends the phone. */
    phoneDigits?: string | null;
    /** Raw API client type (`buyer` / `renter` / `both`). */
    clientType?: string | null;
    /** Contact photo the broker added. */
    avatarUrl?: string;
};

/** Fields the broker types when adding a buyer. */
export type NewBuyerInput = {
    name: string;
    phoneDigits: string;
    email?: string | null;
    lookingFor: ClientLookingFor;
    propertyKind: BuyerPropertyKind;
    preferredLocalities: string[];
    country?: string | null;
    state?: string | null;
    city?: string | null;
    budgetMinInr: number | null;
    budgetMaxInr: number | null;
    rentBudgetMinInr: number | null;
    rentBudgetMaxInr: number | null;
    bhk: number | null;
    source: BuyerSource;
    notes?: string | null;
    documents?: BuyerDocument[];
    /**
     * Key from `contactPhotosApi.upload`. `undefined` leaves the photo as it
     * is, `null` removes it.
     */
    avatarKey?: string | null;
    /**
     * The number belongs to a deleted client and this is a different person:
     * take the number over. Their history stays with the deleted client.
     */
    releaseDeletedPhone?: boolean;
};

/** All requests have settled; callers can refresh successful links and retry only failures. */
export class PartialClientAttachError extends Error {
    constructor(
        public readonly attachedPropertyIds: string[],
        public readonly failedPropertyIds: string[],
        cause?: unknown,
    ) {
        super(
            attachedPropertyIds.length
                ? `${attachedPropertyIds.length} ${attachedPropertyIds.length === 1 ? "property linked" : "properties linked"}. ${failedPropertyIds.length} could not be linked. Try the remaining properties again.`
                : cause instanceof Error
                  ? cause.message
                  : "Could not link properties. Try again.",
        );
        this.name = "PartialClientAttachError";
    }
}

/** Nested lead on `/clients` list items — active properties live here. */
export type ApiClientLead = {
    id: string;
    propertyId: string;
    stage?: string | null;
    offerAmount?: string | null;
    offerStatus?: string | null;
    listPrice?: string | null;
    closedAmount?: string | null;
    notes?: string | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    property?: {
        id: string;
        title?: string | null;
        city?: string | null;
        address?: string | null;
        salePrice?: string | null;
        monthlyRent?: string | null;
        commissionPercent?: string | number | null;
        commissionAmount?: string | number | null;
        photos?: unknown;
    } | null;
};

type ApiClientContact = {
    id: string;
    name: string;
    avatarUrl?: string | null;
    phone: string;
    email?: string | null;
    clientType?: string | null;
    propertyKind?: string | null;
    preferredLocalities?: string[] | null;
    country?: string | null;
    state?: string | null;
    city?: string | null;
    budgetMin?: string | null;
    budgetMax?: string | null;
    rentBudgetMin?: string | null;
    rentBudgetMax?: string | null;
    bhk?: number | null;
    source?: string | null;
    notes?: string | null;
    updatedAt?: string | null;
    deletedAt?: string | null;
    leads?: ApiClientLead[];
};

export type ClientLeadDetail = {
    leadId: string;
    propertyId: string;
    title: string;
    city: string;
    stage: string;
    updatedAt: string | null;
    offerAmountInr: number | null;
    listPriceInr: number | null;
    closedAmountInr: number | null;
    isRent: boolean;
    commissionPercent?: number | null;
    commissionAmountInr?: number | null;
};

export type ClientLeadSummary = {
    liveDealCount: number;
    closedDealCount: number;
    activePropertyTitles: string[];
    attachedProperties: Array<{
        id: string;
        leadId: string;
        title: string;
        locality?: string;
        coverUrl?: string;
    }>;
    /** Every lead on this buyer, including closed/lost — for the view modal. */
    leads: ClientLeadDetail[];
};

/** Accept string urls or common `{ url | src }` photo objects from nested payloads. */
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

const propertyCoverCache = new Map<string, string | null>();

async function fetchPropertyCoverUrl(
    propertyId: string,
    signal?: AbortSignal,
): Promise<string | undefined> {
    if (propertyCoverCache.has(propertyId)) {
        return propertyCoverCache.get(propertyId) || undefined;
    }

    const endpoints = [`/properties/${propertyId}`, `/properties/browse/${propertyId}`] as const;
    for (const path of endpoints) {
        try {
            const listing = await apiFetch<{
                photos?: unknown;
                imageSrc?: string | null;
                coverUrl?: string | null;
            }>(path, { signal });
            const cover =
                coverFromPhotos(listing.photos) ||
                (typeof listing.imageSrc === "string" && listing.imageSrc.trim()
                    ? listing.imageSrc.trim()
                    : undefined) ||
                (typeof listing.coverUrl === "string" && listing.coverUrl.trim()
                    ? listing.coverUrl.trim()
                    : undefined);
            if (cover) {
                propertyCoverCache.set(propertyId, cover);
                return cover;
            }
        } catch {
            // Try the next endpoint (inventory vs public browse).
        }
    }

    propertyCoverCache.set(propertyId, null);
    return undefined;
}

function mockLeadSummary(clientId: string): ClientLeadSummary {
    const deals = MOCK_DEALS.filter((deal) => deal.buyer.id === clientId);
    const live = deals.filter((deal) => isLiveStage(deal.status));
    const closed = deals.filter((deal) => deal.status === "closed");
    const details: ClientLeadDetail[] = deals.map((deal) => ({
        leadId: deal.id,
        propertyId: deal.property.id,
        title: deal.property.title,
        city: deal.property.city,
        stage: deal.status,
        updatedAt: deal.lastContactedAt,
        offerAmountInr: deal.offerAmountInr,
        listPriceInr: deal.property.amountInr,
        closedAmountInr: deal.closedAmountInr,
        isRent: deal.property.isRent,
        commissionPercent: deal.property.commissionPercent ?? null,
        commissionAmountInr: deal.property.commissionAmountInr ?? null,
    }));

    return {
        liveDealCount: live.length,
        closedDealCount: closed.length,
        activePropertyTitles: [...new Set(live.map((deal) => deal.property.title))],
        attachedProperties: live.map((deal) => ({
            id: deal.property.id,
            leadId: deal.id,
            title: deal.property.title,
            locality: deal.property.locality,
            coverUrl: deal.property.imageSrc || undefined,
        })),
        leads: details,
    };
}

function mockClientsWithLeads(search?: string, clients = MOCK_CLIENTS) {
    const needle = search?.trim().toLowerCase() ?? "";
    return clients
        .filter((client) => {
            if (!needle) return true;
            return [client.name, client.phoneDigits, ...(client.preferredLocalities ?? [])]
                .join(" ")
                .toLowerCase()
                .includes(needle);
        })
        .map((client) => ({ ...client, ...mockLeadSummary(client.id) }));
}

export type ClientsListResponse = {
    items: ApiClientContact[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    /** Clients in this result with no live property lead (older APIs omit it). */
    unlinkedTotal?: number;
};

export type ClientListPageWithLeadSummary = {
    items: Array<ClientItem & ClientLeadSummary>;
    total: number;
    page: number;
    totalPages: number;
    /** Clients with no live property lead; null when the API didn't say. */
    unlinkedTotal: number | null;
};

type ApiPropertyLead = {
    id: string;
    propertyId: string;
    clientId?: string | null;
    client?: {
        id: string;
        name: string;
        phone?: string;
        clientType?: string | null;
        avatarUrl?: string | null;
    } | null;
    stage?: string | null;
};

type LeadsListResponse = {
    items: ApiPropertyLead[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

type AttachClientsResponse = {
    items: ApiPropertyLead[];
    attached: number;
    alreadyLinkedClientIds: string[];
    propertyId: string;
};

const PROPERTY_KINDS = new Set<BuyerPropertyKind>([
    "apartment",
    "villa",
    "plot",
    "shop",
    "office",
    "any",
]);

const SOURCES = new Set<BuyerSource>([
    "referral",
    "walk_in",
    "portal",
    "social",
    "repeat",
    "other",
]);

function digitsOnly(value: string): string {
    return value.replace(/\D/g, "");
}

function lookingForFromType(clientType: string | null | undefined): ClientLookingFor {
    if (clientType === "renter") return "rent";
    if (clientType === "both") return "both";
    return "buy";
}

function clientTypeFromLookingFor(lookingFor: ClientLookingFor): "buyer" | "renter" | "both" {
    if (lookingFor === "rent") return "renter";
    if (lookingFor === "both") return "both";
    return "buyer";
}

function asPropertyKind(value: string | null | undefined): BuyerPropertyKind {
    if (value && PROPERTY_KINDS.has(value as BuyerPropertyKind)) {
        return value as BuyerPropertyKind;
    }
    return "any";
}

function asSource(value: string | null | undefined): BuyerSource | null {
    if (value && SOURCES.has(value as BuyerSource)) return value as BuyerSource;
    return null;
}

function isClosedLead(lead: ApiClientLead): boolean {
    const stage = lead.stage?.toLowerCase();
    return stage === "closed_won" || stage === "closed";
}

function isLostLead(lead: ApiClientLead): boolean {
    const stage = lead.stage?.toLowerCase();
    return stage === "closed_lost" || stage === "lost";
}

function toMoney(value: string | number | null | undefined): number | null {
    if (value == null || value === "") return null;
    const n = typeof value === "number" ? value : Number(value);
    return Number.isFinite(n) ? n : null;
}

function mapLeadDetail(lead: ApiClientLead): ClientLeadDetail | null {
    const propertyId = lead.property?.id ?? lead.propertyId;
    if (!propertyId) return null;

    const rent = toMoney(lead.property?.monthlyRent);
    const sale = toMoney(lead.property?.salePrice);
    const isRent = (rent ?? 0) > 0 && (sale ?? 0) <= 0;

    const commissionPercent = toMoney(lead.property?.commissionPercent);
    const commissionAmountInr = toMoney(lead.property?.commissionAmount);

    return {
        leadId: lead.id,
        propertyId,
        title: lead.property?.title?.trim() || "Property",
        city: lead.property?.city?.trim() || "",
        stage: (lead.stage ?? "new").toLowerCase(),
        updatedAt: lead.updatedAt ?? lead.createdAt ?? null,
        offerAmountInr: toMoney(lead.offerAmount),
        listPriceInr: toMoney(lead.listPrice) ?? sale ?? rent,
        closedAmountInr: toMoney(lead.closedAmount),
        isRent,
        commissionPercent:
            commissionPercent != null && commissionPercent > 0 ? commissionPercent : null,
        commissionAmountInr:
            commissionAmountInr != null && commissionAmountInr > 0 ? commissionAmountInr : null,
    };
}

/** Live leads (not closed/lost) — drives the property line on buyer cards. */
export function summarizeClientLeads(leads: ApiClientLead[] | undefined): ClientLeadSummary {
    const list = leads ?? [];
    const details = list
        .map(mapLeadDetail)
        .filter((item): item is ClientLeadDetail => item != null)
        // Newest activity first.
        .sort((a, b) => {
            const aAt = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
            const bAt = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
            return bAt - aAt;
        });

    const live = list.filter((lead) => !isClosedLead(lead) && !isLostLead(lead));
    const closed = list.filter((lead) => isClosedLead(lead));
    const titles = [
        ...new Set(
            live
                .map((lead) => lead.property?.title?.trim())
                .filter((title): title is string => Boolean(title)),
        ),
    ];
    const attachedProperties = live
        .map((lead) => {
            const id = lead.property?.id ?? lead.propertyId;
            if (!id) return null;
            return {
                id,
                leadId: lead.id,
                title: lead.property?.title?.trim() || "Property",
                locality: lead.property?.city?.trim() || undefined,
                coverUrl: coverFromPhotos(lead.property?.photos),
            };
        })
        .filter((item): item is NonNullable<typeof item> => item != null)
        // Dedupe by property id (keep first).
        .filter((item, index, all) => all.findIndex((row) => row.id === item.id) === index);

    return {
        liveDealCount: live.length,
        closedDealCount: closed.length,
        activePropertyTitles: titles,
        attachedProperties,
        leads: details,
    };
}

function mapContact(contact: ApiClientContact): ClientItem {
    const phoneDigits = digitsOnly(contact.phone);
    // Keep last 10 digits for Indian mobiles stored as +91XXXXXXXXXX.
    const normalized =
        contact.phone.trim().startsWith("+") && !phoneDigits.startsWith("91")
            ? `+${phoneDigits}`
            : phoneDigits.length === 12 && phoneDigits.startsWith("91")
              ? phoneDigits.slice(2)
              : phoneDigits;

    return {
        id: contact.id,
        name: contact.name,
        avatarUrl: contact.avatarUrl?.trim() || undefined,
        phoneDigits: normalized,
        email: contact.email?.trim() || null,
        lookingFor: lookingForFromType(contact.clientType),
        hasRecordedIntent: ["buyer", "renter", "both"].includes(contact.clientType ?? ""),
        propertyKind: asPropertyKind(contact.propertyKind),
        preferredLocalities: contact.preferredLocalities ?? [],
        country: contact.country?.trim() || null,
        state: contact.state?.trim() || null,
        city: contact.city?.trim() || null,
        budgetMinInr: contact.budgetMin != null ? Number(contact.budgetMin) : null,
        budgetMaxInr: contact.budgetMax != null ? Number(contact.budgetMax) : null,
        rentBudgetMinInr: contact.rentBudgetMin != null ? Number(contact.rentBudgetMin) : null,
        rentBudgetMaxInr: contact.rentBudgetMax != null ? Number(contact.rentBudgetMax) : null,
        bhk: contact.bhk ?? null,
        source: asSource(contact.source),
        notes: contact.notes ?? null,
        lastContactedAt: contact.updatedAt ?? null,
        deletedAt: contact.deletedAt ?? null,
        attachedPropertyCount: contact.leads?.length ?? 0,
        documents: [],
    };
}

/**
 * When `/clients` nests property titles but omits `photos`, fill covers from
 * `GET /properties/:id` for the unique missing ids on this page only.
 */
export async function enrichAttachedPropertyCovers<T extends ClientLeadSummary>(
    items: T[],
    signal?: AbortSignal,
): Promise<T[]> {
    const missingIds = [
        ...new Set(
            items.flatMap((item) =>
                item.attachedProperties
                    .filter((property) => !property.coverUrl)
                    .map((property) => property.id),
            ),
        ),
    ];
    if (missingIds.length === 0) return items;

    const coverById = new Map<string, string>();
    await Promise.all(
        missingIds.map(async (id) => {
            const cover = await fetchPropertyCoverUrl(id, signal);
            if (cover) coverById.set(id, cover);
        }),
    );

    // Pipeline leads nest photos more reliably than `/clients` — fill any leftovers.
    const stillMissing = missingIds.filter((id) => !coverById.has(id));
    if (stillMissing.length > 0) {
        const needed = new Set(stillMissing);
        try {
            let page = 1;
            let totalPages = 1;
            while (page <= totalPages && needed.size > 0 && page <= 5) {
                const qs = new URLSearchParams({ page: String(page), limit: "100" });
                const response = await apiFetch<{
                    items?: Array<{
                        propertyId?: string;
                        property?: { id?: string; photos?: unknown } | null;
                    }>;
                    totalPages?: number;
                }>(`/clients/leads?${qs}`, { signal });
                for (const lead of response.items ?? []) {
                    const id = lead.property?.id ?? lead.propertyId;
                    if (!id || !needed.has(id)) continue;
                    const cover = coverFromPhotos(lead.property?.photos);
                    if (cover) {
                        coverById.set(id, cover);
                        propertyCoverCache.set(id, cover);
                        needed.delete(id);
                    }
                }
                totalPages = Math.max(1, response.totalPages ?? 1);
                page += 1;
            }
        } catch {
            // Leave missing covers empty; tiles keep the designed placeholder.
        }
    }

    if (coverById.size === 0) return items;

    return items.map((item) => ({
        ...item,
        attachedProperties: item.attachedProperties.map((property) =>
            property.coverUrl ? property : { ...property, coverUrl: coverById.get(property.id) },
        ),
    }));
}

/**
 * Clients plus the lead summary from nested `/clients` leads. Contacts list
 * uses this so buyer cards show real active properties without joining pipeline.
 */
export async function listClientsWithLeadSummary(options?: {
    search?: string;
    signal?: AbortSignal;
}): Promise<Array<ClientItem & ClientLeadSummary>> {
    if (isMockMode()) {
        return mockClientsWithLeads(options?.search);
    }
    const contacts = await fetchAllContacts(options);
    // Full-book fetches skip cover enrichment (too many property lookups).
    // Paginated contacts use listClientsPageWithLeadSummary instead.
    return contacts.map((contact) => ({
        ...mapContact(contact),
        ...summarizeClientLeads(contact.leads),
    }));
}

export async function listClientsPageWithLeadSummary(options: {
    search?: string;
    sort?: string;
    page: number;
    limit: number;
    signal?: AbortSignal;
}): Promise<ClientListPageWithLeadSummary> {
    if (isMockMode()) {
        const all = mockClientsWithLeads(options.search);
        all.sort((a, b) => {
            if (options.sort === "name") return a.name.localeCompare(b.name);
            if (options.sort === "most_active") return b.liveDealCount - a.liveDealCount;
            return Date.parse(b.lastContactedAt ?? "") - Date.parse(a.lastContactedAt ?? "") || 0;
        });
        const paged = paginateItems(all, options.page, options.limit);
        return {
            items: paged.items,
            total: paged.total,
            page: paged.page,
            totalPages: paged.totalPages,
            unlinkedTotal: all.filter((item) => item.liveDealCount === 0).length,
        };
    }
    const qs = new URLSearchParams({
        page: String(options.page),
        limit: String(options.limit),
    });
    if (options.search?.trim()) qs.set("search", options.search.trim());
    if (options.sort) qs.set("sort", options.sort);

    const response = await apiFetch<ClientsListResponse>(`/clients?${qs}`, {
        signal: options.signal,
    });

    const items = await enrichAttachedPropertyCovers(
        (response.items ?? []).map((contact) => ({
            ...mapContact(contact),
            ...summarizeClientLeads(contact.leads),
        })),
        options.signal,
    );

    return {
        items,
        total: response.total ?? 0,
        page: response.page ?? options.page,
        totalPages: Math.max(1, response.totalPages ?? 1),
        unlinkedTotal: typeof response.unlinkedTotal === "number" ? response.unlinkedTotal : null,
    };
}

/** Clients in Deleted, newest first. Erased ones are gone from this list. */
export async function listDeletedClientsPage(options: {
    search?: string;
    page: number;
    limit: number;
    signal?: AbortSignal;
}): Promise<Omit<ClientListPageWithLeadSummary, "unlinkedTotal">> {
    if (isMockMode()) {
        return paginateItems(
            mockClientsWithLeads(options.search, MOCK_DELETED_CLIENTS),
            options.page,
            options.limit,
        );
    }
    const qs = new URLSearchParams({ page: String(options.page), limit: String(options.limit) });
    if (options.search?.trim()) qs.set("search", options.search.trim());
    const response = await apiFetch<ClientsListResponse>(`/clients/deleted?${qs}`, {
        signal: options.signal,
    });
    return {
        items: (response.items ?? []).map((contact) => ({
            ...mapContact(contact),
            ...summarizeClientLeads(contact.leads),
        })),
        total: response.total ?? 0,
        page: response.page ?? options.page,
        totalPages: Math.max(1, response.totalPages ?? 1),
    };
}

/**
 * One client plus its lead summary (`GET /clients/:id`). A deleted client is
 * returned too, with `deletedAt`. Null when the client is not in this broker's
 * scope: erased, or someone else's.
 */
export async function getClientWithLeadSummary(
    clientId: string,
    signal?: AbortSignal,
): Promise<(ClientItem & ClientLeadSummary) | null> {
    if (isMockMode()) {
        return (
            mockClientsWithLeads(undefined, [...MOCK_CLIENTS, ...MOCK_DELETED_CLIENTS]).find(
                (item) => item.id === clientId,
            ) ?? null
        );
    }
    try {
        const contact = await apiFetch<ApiClientContact>(
            `/clients/${encodeURIComponent(clientId)}`,
            { signal },
        );
        const [item] = await enrichAttachedPropertyCovers(
            [{ ...mapContact(contact), ...summarizeClientLeads(contact.leads) }],
            signal,
        );
        return item ?? null;
    } catch (error) {
        if (error instanceof ApiError && (error.status === 404 || error.status === 400)) {
            return null;
        }
        throw error;
    }
}

async function fetchAllContacts(options?: {
    search?: string;
    signal?: AbortSignal;
}): Promise<ApiClientContact[]> {
    const items: ApiClientContact[] = [];
    let page = 1;
    let totalPages = 1;
    const search = options?.search?.trim();

    while (page <= totalPages) {
        options?.signal?.throwIfAborted();
        const qs = new URLSearchParams({
            page: String(page),
            limit: "100",
        });
        if (search) qs.set("search", search);
        const response = await apiFetch<ClientsListResponse>(`/clients?${qs}`, {
            signal: options?.signal,
        });
        items.push(...(response.items ?? []));
        totalPages = Math.max(1, response.totalPages ?? 1);
        page += 1;
    }

    return items;
}

async function fetchLeadsForProperty(propertyId: string): Promise<ApiPropertyLead[]> {
    const items: ApiPropertyLead[] = [];
    let page = 1;
    let totalPages = 1;

    while (page <= totalPages) {
        const qs = new URLSearchParams({
            propertyId,
            page: String(page),
            limit: "100",
        });
        const response = await apiFetch<LeadsListResponse>(`/clients/leads?${qs}`);
        items.push(...(response.items ?? []));
        totalPages = Math.max(1, response.totalPages ?? 1);
        page += 1;
    }

    return items;
}

async function fetchAllLeads(
    signal?: AbortSignal,
    filter: Record<string, string> = {},
): Promise<ApiPropertyLead[]> {
    const fetchPage = (page: number) =>
        apiFetch<LeadsListResponse>(
            `/clients/leads?${new URLSearchParams({ ...filter, page: String(page), limit: "100" })}`,
            { signal },
        );
    const first = await fetchPage(1);
    const totalPages = Math.max(1, first.totalPages ?? 1);
    // The page count is known after page 1, so the rest load together instead
    // of one round trip after another (a large book took seconds on mobile data).
    const rest = await Promise.all(
        Array.from({ length: totalPages - 1 }, (_, index) => fetchPage(index + 2)),
    );
    return [first, ...rest].flatMap((response) => response.items ?? []);
}

function leadClientRef(lead: ApiPropertyLead): AttachedClientRef | null {
    const id = lead.client?.id ?? lead.clientId;
    if (!id) return null;
    const phoneDigits = digitsOnly(lead.client?.phone ?? "").slice(-10);
    return {
        id,
        name: lead.client?.name?.trim() || "Client",
        stage: lead.stage ?? null,
        phoneDigits: phoneDigits.length === 10 ? phoneDigits : null,
        clientType: lead.client?.clientType ?? null,
        avatarUrl: lead.client?.avatarUrl?.trim() || undefined,
    };
}

/**
 * Buyers already linked to a property (from live leads). Used by request/invite cards.
 */
/**
 * A property's clients whose deal is still active. Won and lost deals are
 * history: they stay in the Pipeline, but are not listed as the property's clients.
 */
export async function attachedClientsFor(propertyId: string): Promise<AttachedClientRef[]> {
    if (isMockMode()) {
        const ids = MOCK_PROPERTY_CLIENTS[propertyId] ?? [];
        return MOCK_CLIENTS.filter(
            (client) =>
                ids.includes(client.id) && isActiveLeadStage(mockDealStage(propertyId, client.id)),
        ).map((client) => ({
            id: client.id,
            name: client.name,
        }));
    }
    const leads = await fetchLeadsForProperty(propertyId);
    const seen = new Set<string>();
    const attached: AttachedClientRef[] = [];

    for (const lead of leads) {
        if (!isActiveLeadStage(lead.stage)) continue;
        const ref = leadClientRef(lead);
        if (!ref || seen.has(ref.id)) continue;
        seen.add(ref.id);
        attached.push(ref);
    }

    return attached;
}

function mockDealStage(propertyId: string, clientId: string): string | null {
    return (
        MOCK_DEALS.find((deal) => deal.property.id === propertyId && deal.buyer.id === clientId)
            ?.status ?? null
    );
}

/**
 * Group attached buyers by property in one leads scan — avoids N+1 on list pages.
 * Only active deals count; won and lost ones stay in the Pipeline.
 */
export async function attachedClientsByProperty(
    signal?: AbortSignal,
): Promise<Map<string, AttachedClientRef[]>> {
    if (isMockMode()) {
        const map = new Map<string, AttachedClientRef[]>();
        for (const [propertyId, ids] of Object.entries(MOCK_PROPERTY_CLIENTS)) {
            map.set(
                propertyId,
                MOCK_CLIENTS.filter(
                    (client) =>
                        ids.includes(client.id) &&
                        isActiveLeadStage(mockDealStage(propertyId, client.id)),
                ).map((client) => ({
                    id: client.id,
                    name: client.name,
                    phoneDigits: client.phoneDigits,
                    clientType: client.lookingFor,
                    avatarUrl: client.avatarUrl,
                    stage: mockDealStage(propertyId, client.id),
                })),
            );
        }
        return map;
    }
    return groupActiveLeads(await fetchAllLeads(signal));
}

/** The API accepts up to this many property ids in one leads request. */
const PROPERTY_IDS_PER_REQUEST = 100;

/**
 * Active clients of just these properties, grouped by property. A list page
 * passes the cards it shows, so the request stays small however many clients
 * the broker has — instead of downloading the whole book on every page.
 */
export async function attachedClientsForProperties(
    propertyIds: readonly string[],
    signal?: AbortSignal,
): Promise<Map<string, AttachedClientRef[]>> {
    const ids = [...new Set(propertyIds)];
    if (ids.length === 0) return new Map();
    if (isMockMode()) {
        const all = await attachedClientsByProperty(signal);
        return new Map(ids.flatMap((id) => (all.has(id) ? [[id, all.get(id)!]] : [])));
    }
    const batches: string[][] = [];
    for (let start = 0; start < ids.length; start += PROPERTY_IDS_PER_REQUEST) {
        batches.push(ids.slice(start, start + PROPERTY_IDS_PER_REQUEST));
    }
    const leads = await Promise.all(
        batches.map((batch) =>
            fetchAllLeads(signal, { propertyIds: batch.join(","), activeOnly: "true" }),
        ),
    );
    return groupActiveLeads(leads.flat());
}

/** One entry per client per property; won and lost deals are left out. */
function groupActiveLeads(leads: ApiPropertyLead[]): Map<string, AttachedClientRef[]> {
    const map = new Map<string, AttachedClientRef[]>();

    for (const lead of leads) {
        if (!isActiveLeadStage(lead.stage)) continue;
        const ref = leadClientRef(lead);
        if (!ref) continue;

        const list = map.get(lead.propertyId) ?? [];
        if (!list.some((item) => item.id === ref.id)) {
            list.push(ref);
            map.set(lead.propertyId, list);
        }
    }

    return map;
}

export const clientsApi = withTestNetwork({
    /** Every buyer on the broker's book. */
    async list(options?: { search?: string }): Promise<ClientItem[]> {
        if (isMockMode()) {
            return mockClientsWithLeads(options?.search);
        }
        const contacts = await fetchAllContacts(options);
        return contacts.map(mapContact);
    },

    /**
     * Add a buyer. Backend rejects duplicate phones for the same broker scope.
     */
    async create(input: NewBuyerInput): Promise<ClientItem> {
        if (isMockMode()) {
            const created: ClientItem = {
                id: `cl_${Date.now()}`,
                name: input.name,
                avatarUrl: input.avatarKey ?? undefined,
                phoneDigits: input.phoneDigits,
                email: input.email ?? null,
                lookingFor: input.lookingFor,
                propertyKind: input.propertyKind,
                preferredLocalities: input.preferredLocalities,
                country: input.country ?? null,
                state: input.state ?? null,
                city: input.city ?? null,
                budgetMinInr: input.budgetMinInr,
                budgetMaxInr: input.budgetMaxInr,
                rentBudgetMinInr: input.rentBudgetMinInr,
                rentBudgetMaxInr: input.rentBudgetMaxInr,
                bhk: input.bhk,
                source: input.source,
                notes: input.notes ?? null,
                lastContactedAt: new Date().toISOString(),
                attachedPropertyCount: 0,
                documents: input.documents ?? [],
            };
            MOCK_CLIENTS.unshift(created);
            return created;
        }
        const contact = await apiFetch<ApiClientContact>("/clients", {
            method: "POST",
            body: JSON.stringify(toClientPayload(input)),
        });
        return mapContact(contact);
    },

    /**
     * Save only a client's notes. A partial PATCH, so it never rewrites intent,
     * source, budget or anything else edited since the row loaded.
     */
    async updateNotes(clientId: string, notes: string | null): Promise<void> {
        const value = notes?.trim() || null;
        if (isMockMode()) {
            const client = MOCK_CLIENTS.find((item) => item.id === clientId);
            if (client) client.notes = value;
            return;
        }
        await apiFetch<ApiClientContact>(`/clients/${encodeURIComponent(clientId)}`, {
            method: "PATCH",
            body: JSON.stringify({ notes: value }),
        });
    },

    /** Update an existing buyer contact. */
    async update(clientId: string, input: NewBuyerInput): Promise<ClientItem> {
        if (isMockMode()) {
            const index = MOCK_CLIENTS.findIndex((client) => client.id === clientId);
            if (index < 0) {
                return {
                    id: clientId,
                    name: input.name,
                    phoneDigits: input.phoneDigits,
                    email: input.email ?? null,
                    lookingFor: input.lookingFor,
                    propertyKind: input.propertyKind,
                    preferredLocalities: input.preferredLocalities,
                    country: input.country ?? null,
                    state: input.state ?? null,
                    city: input.city ?? null,
                    budgetMinInr: input.budgetMinInr,
                    budgetMaxInr: input.budgetMaxInr,
                    rentBudgetMinInr: input.rentBudgetMinInr,
                    rentBudgetMaxInr: input.rentBudgetMaxInr,
                    bhk: input.bhk,
                    source: input.source,
                    notes: input.notes ?? null,
                    lastContactedAt: new Date().toISOString(),
                    attachedPropertyCount: 0,
                    documents: input.documents ?? [],
                };
            }
            const next: ClientItem = {
                ...MOCK_CLIENTS[index]!,
                name: input.name,
                avatarUrl:
                    input.avatarKey === undefined
                        ? MOCK_CLIENTS[index]!.avatarUrl
                        : (input.avatarKey ?? undefined),
                phoneDigits: input.phoneDigits,
                email: input.email ?? null,
                lookingFor: input.lookingFor,
                propertyKind: input.propertyKind,
                preferredLocalities: input.preferredLocalities,
                country: input.country ?? null,
                state: input.state ?? null,
                city: input.city ?? null,
                budgetMinInr: input.budgetMinInr,
                budgetMaxInr: input.budgetMaxInr,
                rentBudgetMinInr: input.rentBudgetMinInr,
                rentBudgetMaxInr: input.rentBudgetMaxInr,
                bhk: input.bhk,
                source: input.source,
                notes: input.notes ?? null,
                lastContactedAt: new Date().toISOString(),
                documents: input.documents ?? MOCK_CLIENTS[index]!.documents,
            };
            MOCK_CLIENTS[index] = next;
            return next;
        }
        const contact = await apiFetch<ApiClientContact>(`/clients/${clientId}`, {
            method: "PATCH",
            body: JSON.stringify(toClientPayload(input, true)),
        });
        return mapContact(contact);
    },

    /** Move a client to Deleted. Their won and lost deals keep counting. */
    async remove(clientId: string): Promise<void> {
        if (isMockMode()) {
            const index = MOCK_CLIENTS.findIndex((client) => client.id === clientId);
            if (index < 0) return;
            const [client] = MOCK_CLIENTS.splice(index, 1);
            MOCK_DELETED_CLIENTS.unshift({ ...client!, deletedAt: new Date().toISOString() });
            return;
        }
        await apiFetch<void>(`/clients/${encodeURIComponent(clientId)}`, { method: "DELETE" });
    },

    /**
     * Bring a client back from Deleted, with their open deals. `phoneDigits`
     * replaces a number that another client has now (409 `phone_in_use`).
     */
    async restore(clientId: string, phoneDigits?: string): Promise<void> {
        if (isMockMode()) {
            const index = MOCK_DELETED_CLIENTS.findIndex((client) => client.id === clientId);
            if (index < 0) return;
            const [client] = MOCK_DELETED_CLIENTS.splice(index, 1);
            MOCK_CLIENTS.unshift({
                ...client!,
                deletedAt: null,
                ...(phoneDigits ? { phoneDigits } : {}),
            });
            return;
        }
        await apiFetch<ApiClientContact>(`/clients/${encodeURIComponent(clientId)}/restore`, {
            method: "POST",
            body: JSON.stringify(phoneDigits ? { phone: toE164(phoneDigits) } : {}),
        });
    },

    /** Wipe a deleted client's personal details for good. */
    async erase(clientId: string): Promise<void> {
        if (isMockMode()) {
            const index = MOCK_DELETED_CLIENTS.findIndex((client) => client.id === clientId);
            if (index < 0) return;
            MOCK_DELETED_CLIENTS.splice(index, 1);
            MOCK_ERASED_CLIENT_IDS.add(clientId);
            return;
        }
        await apiFetch<void>(`/clients/${encodeURIComponent(clientId)}/permanent`, {
            method: "DELETE",
        });
    },

    /** Buyers plus who is already on this property, for the attach picker. */
    async listForProperty(propertyId: string): Promise<PropertyClientsResult> {
        if (isMockMode()) {
            const attachedIds = MOCK_PROPERTY_CLIENTS[propertyId] ?? [];
            const attachedStages = Object.fromEntries(
                attachedIds.map((id) => [
                    id,
                    MOCK_DEALS.find(
                        (deal) => deal.property.id === propertyId && deal.buyer.id === id,
                    )?.status ?? null,
                ]),
            );
            return { clients: MOCK_CLIENTS, attachedIds, attachedStages };
        }
        const [contacts, leads] = await Promise.all([
            fetchAllContacts(),
            fetchLeadsForProperty(propertyId),
        ]);

        const attachedIds = [
            ...new Set(
                leads
                    .map((lead) => lead.client?.id ?? lead.clientId)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];

        const attachedStages: Record<string, string | null> = {};
        for (const lead of leads) {
            const id = lead.client?.id ?? lead.clientId;
            if (id && !(id in attachedStages)) attachedStages[id] = lead.stage ?? null;
        }

        return {
            clients: contacts.map(mapContact),
            attachedIds,
            attachedStages,
        };
    },

    /**
     * Buyers with an open (not closed) lead on the property. Closed leads
     * cannot be booked for a visit, so they are left out.
     */
    async listOpenLeadClientIds(propertyId: string): Promise<string[]> {
        if (isMockMode()) {
            return [...(MOCK_PROPERTY_CLIENTS[propertyId] ?? [])];
        }
        const leads = await fetchLeadsForProperty(propertyId);
        return [
            ...new Set(
                leads
                    .filter((lead) => lead.stage !== "closed_won" && lead.stage !== "closed_lost")
                    .map((lead) => lead.client?.id ?? lead.clientId)
                    .filter((id): id is string => Boolean(id)),
            ),
        ];
    },

    /**
     * Link the selected buyers to the property. Already-linked ids are skipped
     * server-side. This is additive; use detachClientFromProperty to unlink a buyer.
     */
    async setPropertyClients(propertyId: string, clientIds: string[]): Promise<void> {
        if (isMockMode()) {
            MOCK_PROPERTY_CLIENTS[propertyId] = [
                ...new Set([...(MOCK_PROPERTY_CLIENTS[propertyId] ?? []), ...clientIds]),
            ];
            return;
        }
        if (clientIds.length === 0) return;

        await apiFetch<AttachClientsResponse>("/clients/leads", {
            method: "POST",
            body: JSON.stringify({
                propertyId,
                clientIds,
            }),
        });
    },

    /** Attach one buyer to one or more properties (skips already-linked pairs). */
    /**
     * Returns the properties actually linked, plus the ones the API skipped
     * because this client already has a deal there (including a closed one).
     */
    async attachClientToProperties(
        clientId: string,
        propertyIds: string[],
    ): Promise<{ linkedPropertyIds: string[]; skippedPropertyIds: string[] }> {
        const unique = [...new Set(propertyIds.filter(Boolean))];
        if (unique.length === 0) return { linkedPropertyIds: [], skippedPropertyIds: [] };
        const results = await Promise.allSettled(
            unique.map((propertyId) =>
                isMockMode()
                    ? import("@/lib/testing/sample-client-links").then(({ attachSampleClients }) =>
                          attachSampleClients(propertyId, [clientId]),
                      )
                    : apiFetch<AttachClientsResponse>("/clients/leads", {
                          method: "POST",
                          body: JSON.stringify({ propertyId, clientIds: [clientId] }),
                      }),
            ),
        );
        const attached = unique.filter((_, index) => results[index].status === "fulfilled");
        const failed = unique.filter((_, index) => results[index].status === "rejected");
        if (failed.length) {
            const firstFailure = results.find((result) => result.status === "rejected");
            throw new PartialClientAttachError(attached, failed, firstFailure?.reason);
        }
        const skippedPropertyIds = unique.filter((_, index) => {
            const result = results[index];
            if (result.status !== "fulfilled") return false;
            const value = result.value as Partial<AttachClientsResponse> | undefined;
            return typeof value?.attached === "number" && value.attached === 0;
        });
        return {
            linkedPropertyIds: attached.filter((id) => !skippedPropertyIds.includes(id)),
            skippedPropertyIds,
        };
    },

    /** Unlink only this buyer/property pair, leaving the contact and other properties intact. */
    async detachClientFromProperty(propertyId: string, clientId: string): Promise<void> {
        if (isMockMode()) {
            const leads = MOCK_DEALS.filter(
                (deal) => deal.property.id === propertyId && deal.buyer.id === clientId,
            );
            for (const lead of leads) await clientsApi.removeLead(lead.id);
            MOCK_PROPERTY_CLIENTS[propertyId] = (MOCK_PROPERTY_CLIENTS[propertyId] ?? []).filter(
                (id) => id !== clientId,
            );
            return;
        }
        const leads = await fetchLeadsForProperty(propertyId);
        const matching = leads.filter(
            (lead) =>
                lead.propertyId === propertyId && (lead.client?.id ?? lead.clientId) === clientId,
        );
        for (const lead of matching) await clientsApi.removeLead(lead.id);
    },

    /** Unlink a buyer from one property (deletes the lead). */
    async removeLead(leadId: string): Promise<void> {
        if (isMockMode()) {
            const deal = MOCK_DEALS.find((item) => item.id === leadId);
            if (deal) {
                deal.status = "lost";
                const propertyId = deal.property.id;
                const clientId = deal.buyer.id;
                const attached = MOCK_PROPERTY_CLIENTS[propertyId];
                if (attached) {
                    MOCK_PROPERTY_CLIENTS[propertyId] = attached.filter((id) => id !== clientId);
                    if (MOCK_PROPERTY_CLIENTS[propertyId]?.length === 0) {
                        delete MOCK_PROPERTY_CLIENTS[propertyId];
                    }
                }
                const client = MOCK_CLIENTS.find((item) => item.id === clientId);
                if (client && client.attachedPropertyCount > 0) {
                    client.attachedPropertyCount -= 1;
                }
            }
            return;
        }
        await apiFetch<void>(`/clients/leads/${leadId}`, { method: "DELETE" });
    },
});

function clearable(value: string | null | undefined, updating: boolean) {
    if (value === undefined) return undefined;
    return value?.trim() || (updating ? null : undefined);
}

function toE164(phoneDigits: string): string {
    return phoneDigits.startsWith("+") ? phoneDigits : `+91${phoneDigits}`;
}

function toClientPayload(input: NewBuyerInput, updating = false) {
    return {
        name: input.name,
        phone: toE164(input.phoneDigits),
        email:
            input.email === undefined
                ? undefined
                : input.email?.trim() || (updating ? null : undefined),
        clientType: clientTypeFromLookingFor(input.lookingFor),
        propertyKind: input.propertyKind,
        preferredLocalities: input.preferredLocalities,
        // On edit, a cleared field must be sent as null — the API keeps the old
        // value when a field is left out.
        country: clearable(input.country, updating),
        state: clearable(input.state, updating),
        city: clearable(input.city, updating),
        budgetMin: input.lookingFor === "rent" ? null : input.budgetMinInr,
        budgetMax: input.lookingFor === "rent" ? null : input.budgetMaxInr,
        rentBudgetMin: input.lookingFor === "buy" ? null : input.rentBudgetMinInr,
        rentBudgetMax: input.lookingFor === "buy" ? null : input.rentBudgetMaxInr,
        bhk: input.bhk === undefined ? undefined : (input.bhk ?? (updating ? null : undefined)),
        source: input.source,
        notes:
            input.notes === undefined
                ? undefined
                : input.notes?.trim() || (updating ? null : undefined),
        avatarKey: input.avatarKey,
        releaseDeletedPhone: input.releaseDeletedPhone,
    };
}
