import { paginateItems } from "@/lib/api/mock-mode";
import type {
    BookableLead,
    BrokerVisit,
    VisitDuration,
    VisitListPage,
    VisitListQuery,
    VisitTab,
} from "@/lib/api/site-visits";
import { matchesVisitSearch } from "@/lib/search/crm-search";
import { DEMO_VISITS, demoVisitStatus, demoVisitTimes } from "@/lib/testing/demo/visits";
import { inputValueToUtc, istDateKey } from "@/lib/visits/time";

import { MOCK_DEALS } from "@/features/pipeline/mock-deals";
import type { DealItem } from "@/features/pipeline/types";

/** Listing details the sample visits don't carry. */
const EMPTY_PROPERTY_FACTS = {
    areaSqft: null,
    bhk: null,
    commissionPercent: null,
    commissionAmountInr: null,
};

/** Copies made for the larger data volumes carry a `__testN` suffix on every id. */
const COPY_SUFFIX = /__test\d+$/;

/**
 * The demo visit diary, joined to the deals on the board. A copied deal gets a
 * copy of the same visits, so every list stays linked at any data volume.
 */
const visits: BrokerVisit[] = MOCK_DEALS.flatMap((deal) => {
    const copy = deal.id.match(COPY_SUFFIX)?.[0] ?? "";
    const dealId = copy ? deal.id.slice(0, -copy.length) : deal.id;
    return DEMO_VISITS.filter((visit) => visit.dealId === dealId).map((visit) => {
        const times = demoVisitTimes(visit);
        return visitForDeal(deal, {
            id: `demo-visit-${visit.key}${copy}`,
            startsAt: times.startsAt,
            durationMinutes: visit.durationMinutes,
            status: demoVisitStatus(visit),
            notes: visit.notes,
            bookedAt: times.bookedAt,
            reminders: [30],
        });
    });
});

/** A visit on this deal: who, where and what the listing asks come from the deal. */
function visitForDeal(
    deal: DealItem,
    visit: Pick<
        BrokerVisit,
        "id" | "startsAt" | "durationMinutes" | "status" | "notes" | "bookedAt" | "reminders"
    >,
): BrokerVisit {
    return {
        ...visit,
        leadId: deal.id,
        clientId: deal.buyer.id,
        clientName: deal.buyer.name,
        clientAvatarUrl: deal.buyer.avatarUrl ?? null,
        clientPhone: deal.buyer.phoneDigits || null,
        ownerId: deal.owner.id,
        ownerName: deal.owner.name,
        ownerAvatarUrl: deal.owner.avatarUrl ?? null,
        propertyId: deal.property.id,
        propertyTitle: deal.property.title,
        locality: deal.property.locality,
        city: deal.property.city,
        isExclusive: true,
        endsAt: new Date(Date.parse(visit.startsAt) + visit.durationMinutes * 60_000).toISOString(),
        updatedAt: visit.bookedAt,
        coverImage: deal.property.imageSrc,
        amountInr: deal.property.amountInr,
        isRent: deal.property.isRent,
        commissionPercent: deal.property.commissionPercent,
        commissionAmountInr: deal.property.commissionAmountInr,
    };
}

function tabFor(visit: BrokerVisit): VisitTab {
    if (visit.status === "completed") return "completed";
    if (visit.status === "no_show") return "not_attended";
    if (visit.status === "cancelled") return "cancelled";
    if (Date.parse(visit.endsAt) <= Date.now()) return "needs_update";
    return Date.parse(visit.startsAt) <= Date.now() ? "running" : "upcoming";
}

function find(id: string): BrokerVisit {
    const visit = visits.find((item) => item.id === id);
    if (!visit) throw new Error("Visit not found.");
    return visit;
}

function matchesDateBound(
    startsAt: string,
    bound: string | undefined,
    side: "from" | "to",
): boolean {
    if (!bound) return true;
    if (/^\d{4}-\d{2}-\d{2}$/.test(bound)) {
        const day = istDateKey(startsAt);
        return side === "from" ? day >= bound : day <= bound;
    }
    const timestamp = Date.parse(startsAt);
    const boundary = Date.parse(bound);
    return side === "from" ? timestamp >= boundary : timestamp <= boundary;
}

export const sampleVisits = {
    list(query: VisitListQuery): VisitListPage {
        const scope = visits.filter(
            (visit) =>
                (!query.clientId || visit.clientId === query.clientId) &&
                (!query.propertyId || visit.propertyId === query.propertyId) &&
                (!query.leadId || visit.leadId === query.leadId) &&
                matchesDateBound(visit.startsAt, query.from, "from") &&
                matchesDateBound(visit.startsAt, query.to, "to") &&
                (!query.search || matchesVisitSearch(visit, query.search)),
        );
        const counts: VisitListPage["counts"] = {
            upcoming: 0,
            running: 0,
            needs_update: 0,
            completed: 0,
            not_attended: 0,
            cancelled: 0,
        };
        for (const visit of scope) counts[tabFor(visit)]++;
        const matched = scope.filter((visit) =>
            query.tab === "active"
                ? ["upcoming", "running", "needs_update"].includes(tabFor(visit))
                : tabFor(visit) === query.tab,
        );
        matched.sort((a, b) =>
            query.sort === "booked_desc"
                ? b.bookedAt.localeCompare(a.bookedAt)
                : query.sort === "start_desc"
                  ? b.startsAt.localeCompare(a.startsAt)
                  : a.startsAt.localeCompare(b.startsAt),
        );
        return {
            ...paginateItems(structuredClone(matched), query.page ?? 1, query.limit ?? 20),
            counts,
            clientOptions: [
                ...new Map(
                    scope.map((visit) => [
                        visit.clientId,
                        {
                            id: visit.clientId,
                            name: visit.clientName,
                            avatarUrl: visit.clientAvatarUrl ?? null,
                        },
                    ]),
                ).values(),
            ],
            propertyOptions: [
                ...new Map(
                    scope.map((visit) => [
                        visit.propertyId,
                        {
                            ...EMPTY_PROPERTY_FACTS,
                            id: visit.propertyId,
                            title: visit.propertyTitle,
                            locality: visit.locality,
                            city: visit.city,
                            imageUrl: visit.coverImage,
                            saleAmountInr: visit.isRent ? null : (visit.amountInr ?? null),
                            rentAmountInr: visit.isRent ? (visit.amountInr ?? null) : null,
                            clientIds: [
                                ...new Set(
                                    scope
                                        .filter((other) => other.propertyId === visit.propertyId)
                                        .map((other) => other.clientId),
                                ),
                            ].sort(),
                        },
                    ]),
                ).values(),
            ],
            nextChangeAt: null,
        };
    },
    bookable(): BookableLead[] {
        return MOCK_DEALS.filter((deal) => !["closed", "lost"].includes(deal.status)).map(
            (deal) => ({
                leadId: deal.id,
                clientId: deal.buyer.id,
                clientName: deal.buyer.name,
                clientAvatarUrl: deal.buyer.avatarUrl ?? null,
                propertyId: deal.property.id,
                propertyTitle: deal.property.title,
                property: {
                    ...EMPTY_PROPERTY_FACTS,
                    id: deal.property.id,
                    title: deal.property.title,
                    locality: deal.property.locality,
                    city: deal.property.city,
                    imageUrl: deal.property.imageSrc,
                    saleAmountInr: deal.property.isRent ? null : (deal.property.amountInr ?? null),
                    rentAmountInr: deal.property.isRent ? (deal.property.amountInr ?? null) : null,
                },
            }),
        );
    },
    freeTimes(args: {
        propertyId: string;
        date: string;
        durationMinutes: VisitDuration;
        excludeShowingId?: string;
    }): string[] {
        return ["09:00", "10:00", "11:00", "12:00", "14:00", "15:00", "16:00", "17:00"]
            .map((time) => inputValueToUtc(`${args.date}T${time}`))
            .filter(
                (start): start is string =>
                    !!start &&
                    Date.parse(start) > Date.now() &&
                    !visits.some(
                        (visit) =>
                            visit.id !== args.excludeShowingId &&
                            visit.propertyId === args.propertyId &&
                            !["cancelled", "no_show"].includes(visit.status) &&
                            Date.parse(visit.startsAt) <
                                Date.parse(start) + args.durationMinutes * 60_000 &&
                            Date.parse(visit.endsAt) > Date.parse(start),
                    ),
            );
    },
    book(args: {
        propertyId: string;
        leadId: string;
        startAt: string;
        durationMinutes: VisitDuration;
        notes?: string;
        reminders?: number[];
    }): void {
        const deal = MOCK_DEALS.find(
            (item) => item.id === args.leadId && item.property.id === args.propertyId,
        );
        if (!deal) throw new Error("Choose an available deal to book this visit.");
        visits.push(
            visitForDeal(deal, {
                id: `test-booking-${Date.now()}`,
                startsAt: args.startAt,
                durationMinutes: args.durationMinutes,
                notes: args.notes ?? "",
                reminders: args.reminders ?? [],
                status: "confirmed",
                bookedAt: new Date().toISOString(),
            }),
        );
    },
    reschedule(
        id: string,
        args: {
            startAt: string;
            durationMinutes: VisitDuration;
            notes?: string;
            reminders?: number[];
        },
    ): BrokerVisit {
        const visit = find(id);
        Object.assign(visit, {
            startsAt: args.startAt,
            endsAt: new Date(
                Date.parse(args.startAt) + args.durationMinutes * 60_000,
            ).toISOString(),
            durationMinutes: args.durationMinutes,
            notes: args.notes ?? visit.notes,
            reminders: args.reminders ?? visit.reminders,
            status: "confirmed",
            updatedAt: new Date().toISOString(),
        });
        return structuredClone(visit);
    },
    updateReminders(id: string, reminders: number[]): BrokerVisit {
        const visit = find(id);
        visit.reminders = [...reminders];
        return structuredClone(visit);
    },
    cancel(id: string): void {
        find(id).status = "cancelled";
    },
    setOutcome(id: string, status: "completed" | "no_show"): BrokerVisit {
        const visit = find(id);
        visit.status = status;
        return structuredClone(visit);
    },
};
