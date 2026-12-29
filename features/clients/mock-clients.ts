import { DEMO_DEALS, isDemoDealLive } from "@/lib/testing/demo/deals";
import { DEMO_REGION } from "@/lib/testing/demo/market";
import { DEMO_CLIENTS } from "@/lib/testing/demo/people";
import { testData, testRelationMap } from "@/lib/testing/test-data";

import type { ClientItem } from "@/features/clients/types";

/**
 * The broker's own book of clients. The people, and the deals that link them to
 * listings, are the demo account in `lib/testing/demo/`.
 */
export const MOCK_CLIENTS: ClientItem[] = testData(
    DEMO_CLIENTS.map((client) => ({
        ...client,
        ...DEMO_REGION,
        attachedPropertyCount: DEMO_DEALS.filter(
            (deal) => deal.clientId === client.id && isDemoDealLive(deal),
        ).length,
        documents: [],
    })),
);

/** Sample clients the broker moved to Deleted, newest first. */
export const MOCK_DELETED_CLIENTS: ClientItem[] = [];

/** Sample clients whose details were erased. Their closed deals keep counting. */
export const MOCK_ERASED_CLIENT_IDS = new Set<string>();

function liveClientsByListing(): Record<string, string[]> {
    const byListing: Record<string, string[]> = {};
    for (const deal of DEMO_DEALS) {
        if (!isDemoDealLive(deal)) continue;
        (byListing[deal.listingId] ??= []).push(deal.clientId);
    }
    return byListing;
}

/**
 * Which clients are on which listing, keyed by listing id. Mirrors what the API
 * returns alongside a listing: only clients with a live deal on it.
 */
export const MOCK_PROPERTY_CLIENTS: Record<string, string[]> =
    testRelationMap(liveClientsByListing());
