import {
    type ApiLeadOption,
    type ApiShowing,
    type ApiVisitPropertyOption,
    mapVisitPropertyOption,
    type Paged,
    showingListingFacts,
    type VisitPropertyOption,
} from "@/lib/api/broker-visits-map";
import { ApiError, apiFetch } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";
import { withTestNetwork } from "@/lib/testing/test-network";

/**
 * Broker Visits client for `/slots/broker/*`. Converts API showings into the
 * Visits screen's shape once, here, so components never see API field names.
 */

export type VisitTab =
    "upcoming" | "running" | "needs_update" | "completed" | "not_attended" | "cancelled";
export type VisitSort = "start_asc" | "start_desc" | "booked_desc";
export type VisitDuration = 15 | 30 | 45 | 60;
export type VisitApiStatus = "scheduled" | "confirmed" | "completed" | "no_show" | "cancelled";

export type BrokerVisit = {
    id: string;
    leadId: string;
    clientId: string;
    clientName: string;
    clientAvatarUrl?: string | null;
    clientPhone: string | null;
    /** In Deleted: the visit's result can be marked, but nothing new is booked. */
    isClientDeleted?: boolean;
    /** Keep the owner's identity for contact links; never resolve a live visit by name. */
    ownerId?: string | null;
    /** Property owner; null when the API did not send one. */
    ownerName: string | null;
    isOwnerDeleted?: boolean;
    ownerAvatarUrl: string | null;
    propertyId: string;
    propertyTitle: string;
    locality: string;
    city: string;
    /** On the broker's own exclusive listing (can be rescheduled). */
    isExclusive: boolean;
    startsAt: string;
    endsAt: string;
    durationMinutes: number;
    status: VisitApiStatus;
    notes: string;
    bookedAt: string;
    updatedAt: string;
    reminders: number[];
    /** First listing photo, when the property has one. */
    coverImage?: string;
    /** Listing type (`PROPERTY_TYPES` value), for placeholder art. */
    propertyType?: string | null;
    /** Listing ask: sale price, or monthly rent when `isRent`. Unset when unknown. */
    amountInr?: number;
    isRent?: boolean;
    commissionPercent?: number | null;
    commissionAmountInr?: number | null;
};

export type VisitListQuery = {
    /** `active` = not yet marked or cancelled, any time. */
    tab: VisitTab | "active";
    search?: string;
    clientId?: string;
    propertyId?: string;
    leadId?: string;
    from?: string;
    to?: string;
    sort?: VisitSort;
    page?: number;
    limit?: number;
};

export type { VisitPropertyOption };

export type VisitListPage = {
    items: BrokerVisit[];
    total: number;
    page: number;
    totalPages: number;
    counts: Record<VisitTab, number>;
    clientOptions: { id: string; name: string; avatarUrl?: string | null }[];
    propertyOptions: VisitPropertyOption[];
    /** When a visit next starts or ends; refetch then so tabs stay right. */
    nextChangeAt: string | null;
};

/** A client with an open deal on one of the broker's exclusive listings. */
export type BookableLead = {
    leadId: string;
    clientId: string;
    clientName: string;
    clientAvatarUrl?: string | null;
    propertyId: string;
    propertyTitle: string;
    /** Listing details for the property picker; unset when the API omits them. */
    property?: VisitPropertyOption;
};

/** Counts and options come on page 1 only; later pages send null. */
type ApiVisitListPage = Paged<ApiShowing> & {
    counts?: Partial<Record<VisitTab, number>> | null;
    clientOptions?: { id: string; name: string; avatarUrl?: string | null }[] | null;
    propertyOptions?: ApiVisitPropertyOption[] | null;
    nextChangeAt?: string | null;
};

type ApiExclusiveOpen = {
    items?: Array<{ property: { id: string }; slots: Array<{ startAt: string }> }>;
    leadOptions?: ApiLeadOption[];
    propertyOptions?: ApiVisitPropertyOption[];
};

const EMPTY_COUNTS: Record<VisitTab, number> = {
    upcoming: 0,
    running: 0,
    needs_update: 0,
    completed: 0,
    not_attended: 0,
    cancelled: 0,
};

const DEFAULT_VISIT_MINUTES = 30;
const VISIT_STATUSES: VisitApiStatus[] = [
    "scheduled",
    "confirmed",
    "completed",
    "no_show",
    "cancelled",
];

/** Query string for the bookings list; empty values are left out. */
export function visitListParams(q: VisitListQuery): URLSearchParams {
    const params = new URLSearchParams();
    const set = (key: string, value: string | number | undefined) => {
        const text = value == null ? "" : String(value).trim();
        if (text) params.set(key, text);
    };
    set("tab", q.tab);
    set("search", q.search);
    set("clientId", q.clientId);
    set("propertyId", q.propertyId);
    set("leadId", q.leadId);
    set("from", q.from);
    set("to", q.to);
    set("sort", q.sort);
    set("page", q.page);
    set("limit", q.limit);
    return params;
}

export function mapShowing(api: ApiShowing): BrokerVisit {
    const startsAt = new Date(api.scheduledDate).toISOString();
    const endsAt = new Date(
        api.endAt ??
            api.visitSlot?.endAt ??
            Date.parse(api.scheduledDate) + DEFAULT_VISIT_MINUTES * 60_000,
    ).toISOString();
    const address = api.property?.address?.split(",")[0]?.trim();
    const city = api.property?.city ?? "";
    const status = VISIT_STATUSES.includes(api.status as VisitApiStatus)
        ? (api.status as VisitApiStatus)
        : "scheduled";
    return {
        id: api.id,
        leadId: api.leadId,
        clientId: api.client?.id ?? "",
        clientName: api.client?.name?.trim() || "Client",
        clientAvatarUrl: api.client?.avatarUrl || null,
        clientPhone: (!api.client?.deleted && api.client?.phone) || null,
        isClientDeleted: Boolean(api.client?.deleted),
        ownerId: api.owner?.id || null,
        ownerName: api.owner?.fullName?.trim() || null,
        isOwnerDeleted: Boolean(api.owner?.deleted),
        ownerAvatarUrl: api.owner?.avatarUrl || null,
        propertyId: api.propertyId,
        propertyTitle: api.property?.title?.trim() || "Property",
        locality: address || city,
        city,
        isExclusive: api.listingSource === "exclusive",
        startsAt,
        endsAt,
        durationMinutes: Math.round((Date.parse(endsAt) - Date.parse(startsAt)) / 60_000),
        status,
        notes: api.notes ?? "",
        bookedAt: api.createdAt ?? startsAt,
        updatedAt: api.updatedAt ?? api.createdAt ?? startsAt,
        reminders: api.reminders?.length ? [...api.reminders] : [30],
        ...showingListingFacts(api),
    };
}

function json(method: "POST" | "PATCH", body: unknown) {
    return {
        method,
        body: JSON.stringify(body),
        headers: { "Content-Type": "application/json" },
    };
}

export const siteVisitsApi = withTestNetwork({
    async searchSource(q: VisitListQuery, signal?: AbortSignal): Promise<VisitListPage> {
        const base = { ...q, search: undefined, limit: 100 };
        const first = await siteVisitsApi.list({ ...base, page: 1 }, signal);
        const items = [...first.items];
        for (let page = 2; page <= first.totalPages; page++) {
            signal?.throwIfAborted();
            const next = await siteVisitsApi.list({ ...base, page }, signal);
            items.push(...next.items);
        }
        return { ...first, items, total: items.length, page: 1, totalPages: 1 };
    },

    /** Search runs on the server, so tab counts and pages follow it too. */
    async list(q: VisitListQuery, signal?: AbortSignal): Promise<VisitListPage> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.list(q);
        }

        const response = await apiFetch<ApiVisitListPage>(
            `/slots/broker/bookings?${visitListParams(q)}`,
            { signal },
        );
        return {
            items: (response.items ?? []).map(mapShowing),
            total: response.total ?? 0,
            page: response.page ?? q.page ?? 1,
            totalPages: Math.max(1, response.totalPages ?? 1),
            counts: { ...EMPTY_COUNTS, ...response.counts },
            clientOptions: response.clientOptions ?? [],
            propertyOptions: (response.propertyOptions ?? []).map(mapVisitPropertyOption),
            nextChangeAt: response.nextChangeAt ?? null,
        };
    },

    /** Resolve a real visit without depending on the current list's tab or loaded pages. */
    async get(id: string, signal?: AbortSignal): Promise<BrokerVisit | null> {
        if (!id.trim()) return null;
        if (!isMockMode()) {
            try {
                return mapShowing(
                    await apiFetch<ApiShowing>(`/slots/broker/showings/${encodeURIComponent(id)}`, {
                        signal,
                    }),
                );
            } catch (error) {
                if (!(error instanceof ApiError)) throw error;
                // 403: another broker's visit. "Visit not found": no such visit.
                if (error.status === 403) return null;
                if (error.status === 404 && /visit not found/i.test(error.message)) return null;
                // An older API without the single-visit read answers 404 too;
                // fall back to scanning the lists.
                if (error.status !== 404) throw error;
            }
        }
        return siteVisitsApi.findInLists(id, signal);
    },

    /** Fallback for an API without the single-visit read: scan every tab. */
    async findInLists(id: string, signal?: AbortSignal): Promise<BrokerVisit | null> {
        if (!id.trim()) return null;
        // No single-showing read endpoint is assumed. The existing list supports
        // all six tabs, and omitting date bounds includes the complete history.
        const tabs: VisitTab[] = [
            "upcoming",
            "running",
            "needs_update",
            "completed",
            "not_attended",
            "cancelled",
        ];
        for (const tab of tabs) {
            let requestedPage = 1;
            while (true) {
                signal?.throwIfAborted();
                const page = await siteVisitsApi.list(
                    { tab, page: requestedPage, limit: 100, sort: "booked_desc" },
                    signal,
                );
                signal?.throwIfAborted();
                if (page.page !== requestedPage) {
                    throw new Error("Could not load the requested visit page. Please try again.");
                }
                const found = page.items.find((visit) => visit.id === id);
                if (found) return found;
                if (requestedPage >= page.totalPages) break;
                requestedPage += 1;
            }
        }
        return null;
    },

    /** The deal's earliest visit that is not yet marked or cancelled. */
    async activeForLead(leadId: string): Promise<BrokerVisit | null> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.list({ tab: "active", leadId, limit: 1 }).items[0] ?? null;
        }

        const params = new URLSearchParams({
            tab: "active",
            leadId,
            sort: "start_asc",
            limit: "1",
        });
        const response = await apiFetch<Paged<ApiShowing>>(`/slots/broker/bookings?${params}`);
        const first = response.items?.[0];
        return first ? mapShowing(first) : null;
    },

    /** Deals the broker can book a visit for (exclusive listings, open deals). */
    async bookable(): Promise<BookableLead[]> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.bookable();
        }

        const response = await apiFetch<ApiExclusiveOpen>(
            "/slots/broker/exclusive/open?leadsOnly=true",
        );
        const properties = new Map(
            (response.propertyOptions ?? []).map((option) => [
                option.id,
                mapVisitPropertyOption(option),
            ]),
        );
        return (response.leadOptions ?? [])
            .filter((lead) => lead.clientId)
            .map((lead) => ({
                leadId: lead.id,
                clientId: lead.clientId as string,
                clientName: lead.buyerName,
                clientAvatarUrl: lead.clientAvatarUrl ?? null,
                propertyId: lead.propertyId,
                propertyTitle: lead.propertyTitle,
                property: properties.get(lead.propertyId),
            }));
    },

    /** Free start times (ISO) on one listing and IST date for this length. */
    async freeTimes(a: {
        propertyId: string;
        leadId?: string;
        date: string;
        durationMinutes: VisitDuration;
        excludeShowingId?: string;
    }): Promise<string[]> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.freeTimes(a);
        }

        const params = new URLSearchParams({
            propertyId: a.propertyId,
            from: a.date,
            to: a.date,
            durationMinutes: String(a.durationMinutes),
        });
        if (a.leadId) params.set("leadId", a.leadId);
        if (a.excludeShowingId) params.set("excludeShowingId", a.excludeShowingId);
        const response = await apiFetch<ApiExclusiveOpen>(`/slots/broker/exclusive/open?${params}`);
        const item = response.items?.find((entry) => entry.property.id === a.propertyId);
        return (item?.slots ?? []).map((slot) => new Date(slot.startAt).toISOString());
    },

    async book(a: {
        propertyId: string;
        leadId: string;
        startAt: string;
        durationMinutes: VisitDuration;
        notes?: string;
        reminders?: number[];
    }): Promise<void> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.book(a);
        }

        await apiFetch("/slots/broker/exclusive/book", json("POST", a));
    },

    async reschedule(
        id: string,
        a: {
            startAt: string;
            durationMinutes: VisitDuration;
            notes?: string;
            reminders?: number[];
        },
    ): Promise<BrokerVisit> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.reschedule(id, a);
        }

        return mapShowing(
            await apiFetch<ApiShowing>(`/slots/broker/showings/${id}/reschedule`, json("PATCH", a)),
        );
    },

    async updateReminders(id: string, reminders: number[]): Promise<BrokerVisit> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.updateReminders(id, reminders);
        }

        return mapShowing(
            await apiFetch<ApiShowing>(
                `/slots/broker/showings/${id}/reminders`,
                json("PATCH", { reminders }),
            ),
        );
    },

    async cancel(id: string): Promise<void> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.cancel(id);
        }

        await apiFetch(`/slots/broker/showings/${id}/cancel`, { method: "PATCH" });
    },

    async setOutcome(id: string, status: "completed" | "no_show"): Promise<BrokerVisit> {
        if (isMockMode()) {
            const { sampleVisits } = await import("@/lib/testing/sample-visits");
            return sampleVisits.setOutcome(id, status);
        }

        return mapShowing(
            await apiFetch<ApiShowing>(
                `/slots/broker/showings/${id}/outcome`,
                json("PATCH", { status }),
            ),
        );
    },
});
