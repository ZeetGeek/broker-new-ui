import { apiFetch } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";
import { appendDealListingQuery, dealListingApiQuery } from "@/lib/properties/deal-listing-query";
import {
    matchesPropertyCriteria,
    normalizePropertyCriteria,
    type PropertyFilterRecord,
} from "@/lib/properties/list-criteria";
import { collectPeopleFilterOptions, matchesPeopleFilters } from "@/lib/properties/people-filters";
import { matchesDealSearch } from "@/lib/search/crm-search";
import { withTestNetwork } from "@/lib/testing/test-network";
import type { FinalCommission } from "@/lib/validation/final-commission";

import { MOCK_DELETED_CLIENTS, MOCK_ERASED_CLIENT_IDS } from "@/features/clients/mock-clients";
import type { ClosedAs } from "@/features/pipeline/closed-as";
import { MOCK_DEALS } from "@/features/pipeline/mock-deals";
import {
    DEAL_STAGE_ORDER,
    type DealDetail,
    type DealHistoryEntry,
    type DealItem,
    type DealLostReason,
    type DealsFilters,
    type DealsResult,
    type DealsSummary,
    type DealStage,
    type DealStatus,
    isLiveStage,
    type StageCounts,
    STALLED_AFTER_DAYS,
} from "@/features/pipeline/types";

type ApiLead = {
    id: string;
    propertyId: string;
    clientId?: string | null;
    stage?: string | null;
    listPrice?: string | null;
    offerAmount?: string | null;
    offerStatus?: string | null;
    closedAmount?: string | null;
    lostReason?: string | null;
    notes?: string | null;
    stageHistory?: Array<{
        status?: string;
        at?: string;
        note?: string;
        by?: string;
        kind?: string;
    }> | null;
    createdAt?: string | null;
    updatedAt?: string | null;
    nextVisitAt?: string | null;
    property?:
        | ({
              id: string;
              title?: string | null;
              city?: string | null;
              address?: string | null;
              salePrice?: string | null;
              monthlyRent?: string | null;
              transactionType?: string | null;
              propertyType?: string | null;
              subtype?: string | null;
              bhkConfig?: string | null;
              bedrooms?: number | null;
              areaSqft?: number | null;
              photos?: string[] | null;
              commissionPercent?: string | number | null;
              commissionAmount?: string | number | null;
              exclusiveOwnerId?: string | null;
              isBrokerInventory?: boolean;
              isExclusiveProperty?: boolean;
              /** `available` | `sold` | `unavailable`. */
              status?: string | null;
              /** `published` | `draft`. */
              publishStatus?: string | null;
              ownerType?: string | null;
              ownedByBrokerId?: string | null;
          } & Omit<
              PropertyFilterRecord,
              "commissionPercent" | "commissionAmount" | "salePrice" | "monthlyRent"
          >)
        | null;
    owner?: {
        id: string;
        fullName?: string | null;
        phone?: string | null;
        email?: string | null;
        avatarUrl?: string | null;
        isRepresentationActive?: boolean;
        representationId?: string | null;
        origin?: "platform" | "exclusive";
    } | null;
    exclusiveOwner?: {
        id: string;
        fullName?: string | null;
        phone?: string | null;
        email?: string | null;
        ownerType?: string | null;
        society?: string | null;
        area?: string | null;
        city?: string | null;
        origin?: "exclusive";
        deleted?: boolean;
    } | null;
    client?: {
        id: string;
        name: string;
        phone?: string;
        email?: string | null;
        clientType?: string | null;
        budgetMax?: string | null;
        rentBudgetMax?: string | null;
        avatarUrl?: string | null;
        deleted?: boolean;
    } | null;
};

type LeadsListResponse = {
    items: ApiLead[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
};

const BHK_CONFIG_TO_NUMBER: Record<string, number> = {
    one_rk: 0,
    one_bhk: 1,
    two_bhk: 2,
    three_bhk: 3,
    four_bhk: 4,
    five_plus_bhk: 5,
};

const DAY_MS = 86_400_000;

/** Shown when a lead has no owner name. Never matched by search. */
const OWNER_PLACEHOLDER = "Owner";

export function daysSince(iso: string | null): number | null {
    if (!iso) return null;
    return Math.floor((Date.now() - new Date(iso).getTime()) / DAY_MS);
}

export function isStalled(deal: DealItem): boolean {
    if (!isLiveStage(deal.status)) return false;
    const since = daysSince(deal.lastContactedAt ?? deal.stageEnteredAt);
    return since != null && since >= STALLED_AFTER_DAYS;
}

export function hasUpcomingVisit(deal: DealItem): boolean {
    if (!deal.nextVisitAt) return false;
    return new Date(deal.nextVisitAt).getTime() >= Date.now();
}

export function isOverBudget(deal: DealItem): boolean {
    if (deal.buyer.budgetMaxInr == null) return false;
    return deal.property.amountInr > deal.buyer.budgetMaxInr;
}

function toNumber(value: string | number | null | undefined): number {
    if (value == null || value === "") return 0;
    const n = typeof value === "number" ? value : Number(value);
    return Number.isFinite(n) ? n : 0;
}

function digitsOnly(value: string | null | undefined): string {
    return (value ?? "").replace(/\D/g, "");
}

function titleCase(value: string): string {
    return value
        .split(/[\s_]+/)
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
        .join(" ");
}

/** UI board stage ↔ API lead stage. */
export function toApiStage(status: DealStatus): string {
    switch (status) {
        case "visit":
            return "site_visit";
        case "closed":
            return "closed_won";
        case "lost":
            return "closed_lost";
        default:
            return status;
    }
}

export function fromApiStage(stage: string | null | undefined): DealStatus {
    switch (stage) {
        case "site_visit":
            return "visit";
        case "offer_made":
            return "negotiation";
        case "closed_won":
            return "closed";
        case "closed_lost":
            return "lost";
        case "new":
        case "contacted":
        case "negotiation":
            return stage;
        default:
            return "new";
    }
}

/**
 * Title of a logged call. Calls logged before calls carried a note were
 * stored as a history entry with only this text as the note.
 */
export const CALL_LOGGED_NOTE = "Call logged";

/** True when a history entry is a logged call, old format or new. */
export function isCallEntry(entry: { kind?: string | null; note?: string | null }): boolean {
    return entry.kind === "call" || entry.note?.trim() === CALL_LOGGED_NOTE;
}

/** What the broker wrote about a call; old entries have none. */
export function callEntryNote(entry: {
    kind?: string | null;
    note?: string | null;
}): string | null {
    const note = entry.note?.trim();
    return note && note !== CALL_LOGGED_NOTE ? note : null;
}

/** API stages a lead can sit in. Any other history status is an event on the current stage. */
const API_STAGES = new Set([
    "new",
    "contacted",
    "site_visit",
    "negotiation",
    "offer_made",
    "closed_won",
    "closed_lost",
]);

/**
 * When the lead entered its current stage, and the last call logged since.
 * Same-stage entries (a logged call, a saved note) and an owner rejecting an
 * offer do not move the lead, so they must not restart the clock.
 */
function stageTimes(lead: ApiLead): { enteredAt: string; lastCallAt: string | null } {
    const history = Array.isArray(lead.stageHistory) ? lead.stageHistory : [];
    let stage: string | null = null;
    let enteredAt: string | null = null;
    let lastCallAt: string | null = null;

    for (const entry of history) {
        const status = entry.status?.trim() ?? "";
        if (API_STAGES.has(status) && status !== stage) {
            stage = status;
            enteredAt = entry.at ?? enteredAt;
            lastCallAt = null;
        } else if (isCallEntry(entry) && entry.at) {
            lastCallAt = entry.at;
        }
    }

    return {
        enteredAt: enteredAt ?? lead.updatedAt ?? lead.createdAt ?? "",
        lastCallAt,
    };
}

/** The last live stage recorded before the lead was marked lost. */
function lostFromStage(lead: ApiLead): DealStage | null {
    const history = Array.isArray(lead.stageHistory) ? lead.stageHistory : [];
    let last: DealStage | null = null;
    for (const entry of history) {
        const status = entry.status?.trim() ?? "";
        if (!API_STAGES.has(status)) continue;
        const ui = fromApiStage(status);
        if (ui === "lost") return last;
        if (isLiveStage(ui)) last = ui as DealStage;
    }
    return last;
}

function mapHistory(lead: ApiLead): DealHistoryEntry[] {
    const history = Array.isArray(lead.stageHistory) ? lead.stageHistory : [];
    return history.map((entry) => ({
        status: entry.status?.trim() || "unknown",
        at: entry.at ?? null,
        note: entry.note?.trim() || null,
        by: entry.by?.trim() || null,
        ...(entry.kind === "call" ? { kind: "call" as const } : {}),
    }));
}

function mapLeadToDeal(lead: ApiLead): DealItem | null {
    const property = lead.property;
    const client = lead.client;
    if (!property?.id || !client?.id) return null;

    const rent = toNumber(property.monthlyRent);
    const sale = toNumber(property.salePrice ?? lead.listPrice);
    const isRent =
        property.transactionType === "rent" ||
        (property.transactionType !== "sale" && rent > 0 && sale <= 0);
    const amountInr = isRent ? rent : sale;
    const bhk = property.bhkConfig
        ? (BHK_CONFIG_TO_NUMBER[property.bhkConfig] ?? property.bedrooms ?? 0)
        : (property.bedrooms ?? 0);
    const locality = titleCase(property.address?.trim() || property.city?.trim() || "");
    const city = titleCase(property.city?.trim() || "");
    const typeLabel = titleCase(
        (property.subtype ?? property.propertyType ?? "property").replace(/_/g, " "),
    );
    const configLabel = bhk > 0 ? `${bhk} BHK` : typeLabel;
    const title =
        property.title?.trim() ||
        [configLabel, locality || city].filter(Boolean).join(" · ") ||
        "Property";
    const phoneDigits = digitsOnly(client.phone);
    const normalizedPhone = phoneDigits.length > 10 ? phoneDigits.slice(-10) : phoneDigits;
    const ownerPhone = digitsOnly(lead.owner?.phone ?? lead.exclusiveOwner?.phone);
    const isExclusiveProperty = Boolean(lead.property?.isExclusiveProperty);
    const ownerOrigin: "platform" | "exclusive" =
        lead.owner?.origin === "exclusive" || (!lead.owner && Boolean(lead.exclusiveOwner))
            ? "exclusive"
            : "platform";
    const ownerName =
        lead.owner?.fullName?.trim() || lead.exclusiveOwner?.fullName?.trim() || OWNER_PLACEHOLDER;
    const status = fromApiStage(lead.stage);
    const times = stageTimes(lead);
    // Later note edits must not change the displayed completion/loss date.
    const resolved =
        status === "closed" || status === "lost"
            ? ([...(lead.stageHistory ?? [])]
                  .reverse()
                  .find((entry) => fromApiStage(entry.status) === status && entry.at)?.at ?? null)
            : null;

    return {
        id: lead.id,
        status,
        buyer: {
            id: client.id,
            name: client.name,
            isDeleted: Boolean(client.deleted),
            avatarUrl: client.avatarUrl?.trim() || undefined,
            phoneDigits: normalizedPhone,
            clientType: client.clientType ?? null,
            budgetMaxInr: (() => {
                const cap = isRent ? client.rentBudgetMax : client.budgetMax;
                return cap != null ? toNumber(cap) : null;
            })(),
        },
        property: {
            filterFacts: {
                ...property,
                bhk,
                amountInr,
                isRent,
                commissionPercent:
                    property.commissionPercent == null
                        ? null
                        : toNumber(property.commissionPercent),
                commissionAmount:
                    property.commissionAmount == null ? null : toNumber(property.commissionAmount),
            },
            id: property.id,
            title,
            configLabel,
            propertyTypeLabel: typeLabel,
            locality: locality || city,
            city,
            areaSqft: property.areaSqft ?? 0,
            bhk,
            amountInr,
            isRent,
            commissionPercent: toNumber(property.commissionPercent),
            commissionAmountInr: toNumber(property.commissionAmount),
            // Empty, never a stock photo. A listing with no photos is a real
            // state the card renders deliberately (docs/DESIGN.md §4.5);
            // substituting someone else's building here would be a lie.
            imageSrc: property.photos?.find(Boolean) ?? "",
            imageSrcs: property.photos?.filter(Boolean) ?? [],
            photoCount: property.photos?.filter(Boolean).length ?? 0,
            isExclusiveProperty,
            isSold: property.status === "sold",
            isDraft: property.publishStatus === "draft",
            // Same test as the API's: a broker-owned listing.
            isBrokerListing:
                (property.ownerType === "broker" && Boolean(property.ownedByBrokerId)) ||
                Boolean(property.isBrokerInventory),
            // The API asks which way a Sale & Rent listing closed.
            ...(property.transactionType === "both"
                ? { saleAndRent: { salePriceInr: sale, monthlyRentInr: rent } }
                : {}),
        },
        owner: {
            id: lead.owner?.id ?? lead.exclusiveOwner?.id ?? property.exclusiveOwnerId ?? undefined,
            name: ownerName,
            isDeleted: !lead.owner && Boolean(lead.exclusiveOwner?.deleted),
            avatarUrl: lead.owner?.avatarUrl ?? undefined,
            phoneDigits:
                (lead.owner?.isRepresentationActive || ownerOrigin === "exclusive") && ownerPhone
                    ? ownerPhone.length > 10
                        ? ownerPhone.slice(-10)
                        : ownerPhone
                    : undefined,
            isRepresentationActive:
                ownerOrigin === "exclusive" ? true : Boolean(lead.owner?.isRepresentationActive),
            origin: ownerOrigin,
            representationId:
                ownerOrigin === "platform" ? (lead.owner?.representationId ?? null) : null,
        },
        stageEnteredAt: times.enteredAt,
        lastContactedAt: times.lastCallAt,
        nextVisitAt: lead.nextVisitAt ?? null,
        // Logging a call used to overwrite the deal note with this placeholder.
        note: lead.notes?.trim() === CALL_LOGGED_NOTE ? "" : lead.notes?.trim() || "",
        resolvedAt: resolved,
        closedAmountInr:
            status === "closed" && lead.closedAmount != null ? toNumber(lead.closedAmount) : null,
        lostReason: status === "lost" ? lead.lostReason?.trim() || undefined : undefined,
        lostFromStage: status === "lost" ? lostFromStage(lead) : undefined,
        offerAmountInr: lead.offerAmount != null ? toNumber(lead.offerAmount) : null,
        offerStatus:
            // The owner can only answer at offer_made. A "pending" left on a lead
            // that moved on (saved before the API withdrew it) is not waiting.
            lead.offerStatus === "pending"
                ? lead.stage === "offer_made"
                    ? "pending"
                    : null
                : lead.offerStatus === "accepted" || lead.offerStatus === "rejected"
                  ? lead.offerStatus
                  : null,
        createdAt: lead.createdAt ?? null,
    };
}

function mapLeadToDetail(lead: ApiLead): DealDetail | null {
    const deal = mapLeadToDeal(lead);
    if (!deal) return null;

    const listFromLead = lead.listPrice != null ? toNumber(lead.listPrice) : 0;
    const listPriceInr = listFromLead > 0 ? listFromLead : deal.property.amountInr || null;

    return {
        ...deal,
        apiStage: lead.stage ?? null,
        listPriceInr,
        createdAt: lead.createdAt ?? null,
        updatedAt: lead.updatedAt ?? null,
        buyerEmail: lead.client?.email?.trim() || null,
        history: mapHistory(lead),
    };
}

/**
 * Search box: client, owner and area (plus property title and client phone).
 * Every word must match some field, so "ravi andheri" narrows to Ravi's deal
 * in Andheri. A phone typed with spaces ("98765 43210") matches on digits.
 */
function matchesQuery(deal: DealItem, q: string): boolean {
    return matchesDealSearch(
        deal.owner.name === OWNER_PLACEHOLDER
            ? { ...deal, owner: { ...deal.owner, name: "" } }
            : deal,
        q,
    );
}

/**
 * Epoch ms of an ISO date, or `fallback` when it is missing or unparseable.
 * A NaN inside a comparator makes `Array.sort` order the whole list arbitrarily.
 */
function sortTime(iso: string | null | undefined, fallback: number): number {
    const time = iso ? Date.parse(iso) : Number.NaN;
    return Number.isFinite(time) ? time : fallback;
}

/** When the deal last changed: finished/lost date for outcomes, stage entry for live deals. */
function movedAt(deal: DealItem): number {
    return sortTime(deal.resolvedAt ?? deal.stageEnteredAt, Number.NEGATIVE_INFINITY);
}

/** A finished deal is worth what it closed at; anything else, its ask. */
function dealValue(deal: DealItem): number {
    return deal.status === "closed" && deal.closedAmountInr != null && deal.closedAmountInr > 0
        ? deal.closedAmountInr
        : deal.property.amountInr;
}

/** Newest first; ties (and bad dates) keep a stable order. */
function byNewest(a: DealItem, b: DealItem): number {
    const aAt = movedAt(a);
    const bAt = movedAt(b);
    return aAt === bAt ? 0 : bAt > aAt ? 1 : -1;
}

export function sortDeals(items: DealItem[], sort: DealsFilters["sort"]): DealItem[] {
    const sorted = [...items];

    switch (sort) {
        case "stalled":
            // Longest without contact first. An unknown date can't be called quiet.
            return sorted.sort((a, b) => {
                const aAt = sortTime(a.lastContactedAt ?? a.stageEnteredAt, Infinity);
                const bAt = sortTime(b.lastContactedAt ?? b.stageEnteredAt, Infinity);
                return aAt === bAt ? byNewest(a, b) : aAt < bAt ? -1 : 1;
            });
        case "price_desc":
            return sorted.sort((a, b) => dealValue(b) - dealValue(a) || byNewest(a, b));
        case "price_asc":
            return sorted.sort((a, b) => dealValue(a) - dealValue(b) || byNewest(a, b));
        case "visit_soon":
            return sorted.sort((a, b) => {
                const aAt = sortTime(a.nextVisitAt, Infinity);
                const bAt = sortTime(b.nextVisitAt, Infinity);
                return aAt === bAt ? byNewest(a, b) : aAt < bAt ? -1 : 1;
            });
        default:
            return sorted.sort(byNewest);
    }
}

function buildSummary(all: DealItem[]): DealsSummary {
    const counts = Object.fromEntries(
        DEAL_STAGE_ORDER.map((stage) => [
            stage,
            all.filter((deal) => deal.status === stage).length,
        ]),
    ) as StageCounts;

    const live = all.filter((deal) => isLiveStage(deal.status));
    const closedCount = all.filter((deal) => deal.status === "closed").length;
    const lostCount = all.filter((deal) => deal.status === "lost").length;
    const resolved = closedCount + lostCount;

    return {
        counts,
        liveTotal: live.length,
        stalledCount: live.filter(isStalled).length,
        upcomingVisitCount: live.filter(hasUpcomingVisit).length,
        liveValueInr: live.reduce((sum, deal) => sum + deal.property.amountInr, 0),
        closedCount,
        lostCount,
        winRate: resolved === 0 ? 0 : Math.round((closedCount / resolved) * 100),
    };
}

/** Filter sheet → query params. The API narrows leads by the property on each one. */
function leadFilterParams(filters: DealsFilters): URLSearchParams {
    const params = new URLSearchParams();
    const criteria = normalizePropertyCriteria({
        ...filters.propertyFilters,
        type: filters.dealType || filters.propertyFilters?.type || "",
        where: filters.propertyFilters?.where || filters.locality,
    });
    if (criteria.where) params.set("where", criteria.where);
    if (filters.propertyId) params.set("propertyId", filters.propertyId);
    appendDealListingQuery(
        params,
        dealListingApiQuery({ type: criteria.type, propertyFilters: criteria }),
    );
    return params;
}

/** Every lead matching the filter sheet and search, across all API pages. */
async function fetchAllLeads(
    filterParams?: URLSearchParams,
    signal?: AbortSignal,
): Promise<ApiLead[]> {
    async function fetchPage(page: number) {
        const qs = new URLSearchParams(filterParams);
        qs.set("page", String(page));
        qs.set("limit", "100");
        return apiFetch<LeadsListResponse>(`/clients/leads?${qs}`, { signal });
    }
    const first = await fetchPage(1);
    const items = [...(first.items ?? [])];
    const totalPages = Math.max(1, first.totalPages ?? 1);
    // Keep complete stage totals while avoiding a serial round trip per API page.
    // At most three requests run together, including on slower mobile connections.
    for (let page = 2; page <= totalPages; page += 3) {
        if (signal?.aborted) throw new DOMException("Request aborted", "AbortError");
        const pages = await Promise.all(
            Array.from({ length: Math.min(3, totalPages - page + 1) }, (_, offset) =>
                fetchPage(page + offset),
            ),
        );
        for (const response of pages) items.push(...(response.items ?? []));
    }
    return [...new Map(items.map((item) => [item.id, item])).values()];
}

export type SetStageOptions = {
    note?: string;
    lostReason?: DealLostReason;
    closedAmountInr?: number;
    /** How a Sale & Rent listing closed. Required by the API for those listings. */
    closedAs?: ClosedAs;
    /** What the broker says the commission was. Replaces the listing's in Earnings. */
    finalCommission?: FinalCommission;
};

/* ------------------------------------------------------------------------ */
/* Mock mode (NEXT_PUBLIC_USE_MOCK_DATA=true)                                */
/* In-memory copy of MOCK_DEALS so board actions stick until a reload.       */
/* ------------------------------------------------------------------------ */

type MockStore = { deals: DealItem[]; history: Map<string, DealHistoryEntry[]> };

let mockStore: MockStore | null = null;

function getMockStore(): MockStore {
    if (!mockStore) {
        const deals = structuredClone(MOCK_DEALS).map((deal) => ({
            ...deal,
            property: {
                ...deal.property,
                filterFacts: deal.property.filterFacts ?? {
                    locality: deal.property.locality,
                    city: deal.property.city,
                    propertyTypeLabel: deal.property.propertyTypeLabel,
                    areaSqft: deal.property.areaSqft,
                    bhk: deal.property.bhk,
                    amountInr: deal.property.amountInr,
                    isRent: deal.property.isRent,
                    transactionType: deal.property.isRent ? "rent" : "sale",
                    commissionPercent: deal.property.commissionPercent ?? null,
                    commissionAmount: deal.property.commissionAmountInr ?? null,
                },
            },
        }));
        const history = new Map<string, DealHistoryEntry[]>(
            deals.map((deal) => [
                deal.id,
                [
                    {
                        status: toApiStage(deal.status),
                        at: deal.resolvedAt ?? deal.stageEnteredAt,
                        note: deal.note || null,
                        by: null,
                    },
                ],
            ]),
        );
        mockStore = { deals, history };
    }
    return mockStore;
}

function mockFind(dealId: string): DealItem {
    const deal = getMockStore().deals.find((item) => item.id === dealId);
    if (!deal) throw new Error("Deal not found.");
    return deal;
}

function mockPushHistory(dealId: string, entry: Omit<DealHistoryEntry, "at" | "by">) {
    const store = getMockStore();
    const list = store.history.get(dealId) ?? [];
    list.push({ ...entry, at: new Date().toISOString(), by: null });
    store.history.set(dealId, list);
}

/** Same as the API: a deleted client's open deals are hidden, closed ones stay. */
function mockVisibleDeals(): DealItem[] {
    const deleted = new Set([
        ...MOCK_DELETED_CLIENTS.map((client) => client.id),
        ...MOCK_ERASED_CLIENT_IDS,
    ]);
    return getMockStore().deals.flatMap((deal) => {
        if (!deleted.has(deal.buyer.id)) return [deal];
        if (isLiveStage(deal.status)) return [];
        return [{ ...deal, buyer: mockDeletedBuyer(deal.buyer) }];
    });
}

function mockDeletedBuyer(buyer: DealItem["buyer"]): DealItem["buyer"] {
    return MOCK_ERASED_CLIENT_IDS.has(buyer.id)
        ? {
              ...buyer,
              name: "Deleted client",
              phoneDigits: "",
              avatarUrl: undefined,
              isDeleted: true,
          }
        : { ...buyer, isDeleted: true };
}

function mockList(filters: DealsFilters): DealsResult {
    const criteria = normalizePropertyCriteria({
        ...filters.propertyFilters,
        type: filters.dealType || filters.propertyFilters?.type || "",
        where: filters.propertyFilters?.where || filters.locality,
    });
    const all = mockVisibleDeals()
        .filter(
            (deal) =>
                matchesPeopleFilters(deal.owner.id, [deal.buyer], filters) &&
                matchesQuery(deal, filters.q) &&
                (!filters.propertyId || deal.property.id === filters.propertyId) &&
                (!filters.dealType || (filters.dealType === "rent") === deal.property.isRent) &&
                matchesPropertyCriteria(deal.property.filterFacts ?? {}, criteria),
        )
        .map((deal) => structuredClone(deal));
    const items = filters.stage ? all.filter((deal) => deal.status === filters.stage) : all;
    return { items: sortDeals(items, filters.sort), summary: buildSummary(all) };
}

function mockDetail(dealId: string): DealDetail {
    const deal = structuredClone(
        mockVisibleDeals().find((item) => item.id === dealId) ?? mockFind(dealId),
    );
    return {
        ...deal,
        apiStage: toApiStage(deal.status),
        listPriceInr: deal.property.amountInr || null,
        createdAt: deal.createdAt ?? deal.stageEnteredAt,
        updatedAt: new Date().toISOString(),
        buyerEmail: null,
        history: structuredClone(getMockStore().history.get(dealId) ?? []),
    };
}

function mockSetStage(dealId: string, status: DealStatus, options: SetStageOptions = {}) {
    const deal = mockFind(dealId);
    const now = new Date().toISOString();
    // Mock parity: putting the sold deal back on the board makes the property available.
    if (deal.status === "closed" && isLiveStage(status) && deal.property.isSold) {
        for (const other of getMockStore().deals) {
            if (other.property.id === deal.property.id) other.property.isSold = false;
        }
    }
    if (status === "lost" && isLiveStage(deal.status)) deal.lostFromStage = deal.status;
    // Same as the API: moving on from the offer withdraws one still pending.
    if (status !== deal.status && deal.offerStatus === "pending") deal.offerStatus = null;
    deal.status = status;
    deal.stageEnteredAt = now;
    deal.lastContactedAt = null;
    deal.resolvedAt = status === "closed" || status === "lost" ? now : null;
    deal.closedAmountInr =
        status === "closed" ? (options.closedAmountInr ?? deal.property.amountInr) : null;
    deal.lostReason = status === "lost" ? options.lostReason : undefined;
    if (status !== "lost") deal.lostFromStage = undefined;
    if (options.note?.trim()) deal.note = options.note.trim();
    mockPushHistory(dealId, { status: toApiStage(status), note: options.note?.trim() || null });
    if (status === "closed") mockCloseProperty(deal);
}

/** Mock parity with the API: a sale closes the property for every other client. */
function mockCloseProperty(sold: DealItem) {
    const now = new Date().toISOString();
    for (const other of getMockStore().deals) {
        if (other.property.id !== sold.property.id) continue;
        other.property.isSold = true;
        if (other.id === sold.id || !isLiveStage(other.status)) continue;
        other.lostFromStage = other.status;
        other.status = "lost";
        other.stageEnteredAt = now;
        other.resolvedAt = now;
        other.closedAmountInr = null;
        // Same as the API: shown as "Bought somewhere else".
        other.lostReason = "bought_elsewhere";
        if (other.offerStatus === "pending") other.offerStatus = "rejected";
        mockPushHistory(other.id, { status: "closed_lost", note: "Sold to another client" });
    }
}

export const pipelineApi = withTestNetwork({
    async peopleOptions(signal?: AbortSignal) {
        const deals = isMockMode()
            ? mockVisibleDeals()
            : (await fetchAllLeads(undefined, signal))
                  .map(mapLeadToDeal)
                  .filter((deal): deal is DealItem => deal != null);
        return collectPeopleFilterOptions(
            deals.map((deal) => ({
                owner: deal.owner.id
                    ? {
                          id: deal.owner.id,
                          name: deal.owner.name,
                          phoneDigits: deal.owner.phoneDigits,
                          imageUrl: deal.owner.avatarUrl,
                      }
                    : null,
                clients: [
                    {
                        id: deal.buyer.id,
                        name: deal.buyer.name,
                        phoneDigits: deal.buyer.phoneDigits,
                        imageUrl: deal.buyer.avatarUrl,
                        clientType: deal.buyer.clientType,
                    },
                ],
            })),
        );
    },
    async list(filters: DealsFilters, signal?: AbortSignal): Promise<DealsResult> {
        if (isMockMode()) return mockList(filters);
        const params = leadFilterParams(filters);
        // Searched on the server: every word must match a name, phone, area,
        // property type, BHK or note shown on the deal card.
        const search = filters.q.trim();
        if (search) params.set("search", search);
        const leads = await fetchAllLeads(params, signal);
        // Stage counts follow the search.
        const all = leads
            .map(mapLeadToDeal)
            .filter(
                (deal): deal is DealItem =>
                    deal != null && matchesPeopleFilters(deal.owner.id, [deal.buyer], filters),
            );

        const items = filters.stage ? all.filter((deal) => deal.status === filters.stage) : all;

        return { items: sortDeals(items, filters.sort), summary: buildSummary(all) };
    },

    async get(dealId: string): Promise<DealDetail> {
        if (isMockMode()) return mockDetail(dealId);
        const lead = await apiFetch<ApiLead>(`/clients/leads/${encodeURIComponent(dealId)}`);
        const detail = mapLeadToDetail(lead);
        if (!detail) {
            throw new Error("Lead is missing property or client details.");
        }
        return detail;
    },

    async setStage(
        dealId: string,
        status: DealItem["status"],
        options: SetStageOptions = {},
    ): Promise<void> {
        if (isMockMode()) return mockSetStage(dealId, status, options);
        const closedAmount =
            status === "closed" && options.closedAmountInr != null && options.closedAmountInr > 0
                ? Math.round(options.closedAmountInr)
                : null;
        await apiFetch(`/clients/leads/${encodeURIComponent(dealId)}/status`, {
            method: "PATCH",
            body: JSON.stringify({
                status: toApiStage(status),
                ...(options.note?.trim() ? { note: options.note.trim() } : {}),
                ...(closedAmount != null ? { closedAmount } : {}),
                ...(status === "closed" && options.closedAs ? { closedAs: options.closedAs } : {}),
                ...(status === "closed" && options.finalCommission
                    ? "percent" in options.finalCommission
                        ? { commissionPercent: options.finalCommission.percent }
                        : { commissionInr: Math.round(options.finalCommission.amountInr) }
                    : {}),
                ...(status === "lost" && options.lostReason
                    ? { lostReason: options.lostReason }
                    : {}),
            }),
        });
    },

    /** Submit or revise an offer — moves the lead to offer_made (negotiation column). */
    async makeOffer(dealId: string, offerAmount: number, notes?: string): Promise<void> {
        if (isMockMode()) {
            const deal = mockFind(dealId);
            // The offer note goes in the history only, as on the API.
            if (deal.status !== "negotiation") mockSetStage(dealId, "negotiation");
            deal.offerAmountInr = offerAmount;
            deal.offerStatus = "pending";
            mockPushHistory(dealId, { status: "offer_made", note: notes?.trim() || null });
            return;
        }
        await apiFetch(`/clients/leads/${encodeURIComponent(dealId)}/offer`, {
            method: "POST",
            body: JSON.stringify({
                offerAmount,
                ...(notes?.trim() ? { notes: notes.trim() } : {}),
            }),
        });
    },

    /** Logs a call, with what was discussed. The card stays in its stage and the deal note is untouched. */
    async logContact(dealId: string, note?: string): Promise<void> {
        const trimmed = note?.trim() || undefined;
        if (isMockMode()) {
            const deal = mockFind(dealId);
            deal.lastContactedAt = new Date().toISOString();
            mockPushHistory(dealId, {
                status: toApiStage(deal.status),
                note: trimmed ?? null,
                kind: "call",
            });
            return;
        }
        await apiFetch(`/clients/leads/${encodeURIComponent(dealId)}/call`, {
            method: "POST",
            body: JSON.stringify(trimmed ? { note: trimmed } : {}),
        });
    },

    async setVisit(_dealId: string, _visitAtIso: string | null): Promise<void> {
        // Visits are booked through the slots/showings flow — not editable here yet.
    },

    async setNote(dealId: string, _currentStatus: DealStatus, note: string): Promise<void> {
        if (isMockMode()) {
            const deal = mockFind(dealId);
            deal.note = note.trim();
            mockPushHistory(dealId, { status: toApiStage(deal.status), note: note.trim() });
            return;
        }
        const lead = await apiFetch<ApiLead>(`/clients/leads/${encodeURIComponent(dealId)}`);
        if (!lead.stage?.trim())
            throw new Error("Could not verify the current lead stage. Refresh and try again.");
        await apiFetch(`/clients/leads/${encodeURIComponent(dealId)}/status`, {
            method: "PATCH",
            body: JSON.stringify({
                status: lead.stage,
                note: note.trim(),
            }),
        });
    },

    async reopen(dealId: string, stage: DealStage, note?: string): Promise<void> {
        await this.setStage(dealId, stage, { note });
    },
});
