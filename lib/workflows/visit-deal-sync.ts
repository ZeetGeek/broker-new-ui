import { pipelineApi, sortDeals } from "@/lib/api/pipeline";
import { type BrokerVisit, siteVisitsApi } from "@/lib/api/site-visits";
import { VisitSyncError } from "@/lib/visits/sync-error";
import { notifyWorkflowSaved } from "@/lib/workflows/refresh";

import type { DealDetail, DealsFilters, DealStatus } from "@/features/pipeline/types";
import { isLiveStage } from "@/features/pipeline/types";

const savingLeads = new Set<string>();

async function forLead<T>(id: string, save: () => Promise<T>): Promise<T> {
    if (savingLeads.has(id))
        throw new VisitSyncError("This deal is still saving. Try again in a moment.");
    savingLeads.add(id);
    try {
        return await save();
    } finally {
        savingLeads.delete(id);
    }
}

function active(visit: BrokerVisit) {
    return visit.status === "scheduled" || visit.status === "confirmed";
}

async function activeVisits(leadId: string) {
    const page = await siteVisitsApi.searchSource({ tab: "active", leadId, sort: "start_asc" });
    return page.items.filter((visit) => visit.leadId === leadId && active(visit));
}

/*
 * The backend keeps the deal's stage in step with its visits, in the same
 * transaction as each visit write:
 * - booking, or moving a visit to a new time, puts a live deal in Site visit;
 * - cancelling the deal's last active visit returns it to its earlier stage;
 * - moving the deal off Site visit, recording an offer or marking it sold
 *   cancels its visits that haven't started.
 * Reminder and note edits never move the deal. The checks below only give
 * clearer messages before a request is sent.
 */

function matchesBooking(
    visit: BrokerVisit | null,
    input: Parameters<typeof siteVisitsApi.book>[0],
) {
    return (
        visit != null &&
        active(visit) &&
        visit.leadId === input.leadId &&
        visit.propertyId === input.propertyId &&
        Date.parse(visit.startsAt) === Date.parse(input.startAt) &&
        visit.durationMinutes === input.durationMinutes
    );
}

/** Book once, even when a lost response makes the broker try again. */
export async function bookVisitForDeal(input: Parameters<typeof siteVisitsApi.book>[0]) {
    return forLead(input.leadId, async () => {
        const deal = await pipelineApi.get(input.leadId);
        if (!isLiveStage(deal.status) || deal.property.isSold)
            throw new VisitSyncError(
                "This deal is finished. Choose an active deal to schedule a visit.",
            );
        if (deal.property.id !== input.propertyId)
            throw new VisitSyncError(
                "This property no longer matches the deal. Reopen the scheduler.",
            );
        // Retry the same booking without blocking a separate follow-up visit on another date.
        if ((await activeVisits(deal.id)).some((visit) => matchesBooking(visit, input))) return;
        try {
            await siteVisitsApi.book(input);
        } catch (error) {
            let booked: boolean;
            try {
                // A lost response can still mean the booking succeeded.
                booked = (await activeVisits(deal.id)).some((visit) =>
                    matchesBooking(visit, input),
                );
            } catch {
                throw new VisitSyncError(
                    "Could not verify whether the visit was saved. Check Visits before trying again.",
                );
            }
            if (booked) return;
            throw error;
        }
    });
}

async function updateActiveVisit(id: string, save: () => Promise<BrokerVisit>) {
    const visit = await siteVisitsApi.get(id);
    if (!visit || !active(visit))
        throw new VisitSyncError("This visit can no longer be updated. Refresh Visits.");
    return forLead(visit.leadId, async () => {
        const deal = await pipelineApi.get(visit.leadId);
        if (!isLiveStage(deal.status) || deal.property.isSold)
            throw new VisitSyncError("This deal is finished. Its visit cannot be updated.");
        return save();
    });
}

export function rescheduleVisitForDeal(
    id: string,
    input: Parameters<typeof siteVisitsApi.reschedule>[1],
) {
    return updateActiveVisit(id, () => siteVisitsApi.reschedule(id, input));
}

export function updateVisitRemindersForDeal(id: string, reminders: number[]) {
    return updateActiveVisit(id, () => siteVisitsApi.updateReminders(id, reminders));
}

/** Moving off Site visit cancels its visits that haven't started (on the server). */
export async function moveDealWithVisits(
    deal: DealDetail,
    status: DealStatus,
    options: Parameters<typeof pipelineApi.setStage>[2],
) {
    return forLead(deal.id, async () => {
        if (status === "visit" && !(await siteVisitsApi.activeForLead(deal.id)))
            throw new VisitSyncError("Schedule a visit before moving this deal to Site visit.");
        await pipelineApi.setStage(deal.id, status, options);
    }).finally(() => notifyWorkflowSaved("deal"));
}

/** The server returns the deal to its earlier stage when this was its last visit. */
export async function cancelVisitForDeal(id: string) {
    const visit = await siteVisitsApi.get(id);
    if (!visit)
        throw new VisitSyncError(
            "This visit is no longer available. Refresh Visits and try again.",
        );
    if (visit.status === "completed" || visit.status === "no_show")
        throw new VisitSyncError("This visit has already been marked. Its history has been kept.");
    if (visit.status === "cancelled") return;
    return forLead(visit.leadId, () => siteVisitsApi.cancel(id));
}

/** Both pages read dates from the same bookings, including in mock mode. */
export async function listDealsWithVisits(filters: DealsFilters, signal?: AbortSignal) {
    const [result, visits] = await Promise.all([
        pipelineApi.list(filters, signal),
        siteVisitsApi.searchSource({ tab: "active", sort: "start_asc" }, signal),
    ]);
    const dates = new Map<string, string>();
    for (const visit of visits.items) {
        if (
            active(visit) &&
            (!dates.has(visit.leadId) || visit.startsAt < dates.get(visit.leadId)!)
        )
            dates.set(visit.leadId, visit.startsAt);
    }
    return {
        ...result,
        items: sortDeals(
            result.items.map((deal) => ({ ...deal, nextVisitAt: dates.get(deal.id) ?? null })),
            filters.sort,
        ),
    };
}

export async function getDealWithVisit(id: string): Promise<DealDetail> {
    const [deal, visit] = await Promise.all([pipelineApi.get(id), siteVisitsApi.activeForLead(id)]);
    return { ...deal, nextVisitAt: visit?.startsAt ?? null };
}
