import { DEMO_DEALS, type DemoDeal, demoDealNextVisitAt } from "@/lib/testing/demo/deals";
import {
    demoConfigLabel,
    type DemoListing,
    demoListing,
    demoPropertyTypeLabel,
} from "@/lib/testing/demo/listings";
import { demoClient, demoOwner } from "@/lib/testing/demo/people";
import { testData } from "@/lib/testing/test-data";

import type { DealBuyer, DealItem, DealOwner, DealProperty } from "@/features/pipeline/types";

/** The listing as a deal carries it: the ask this client is being quoted. */
function dealProperty(listing: DemoListing): DealProperty {
    const isRent = listing.transactionType === "rent";
    return {
        id: listing.id,
        title: listing.title,
        configLabel: demoConfigLabel(listing),
        propertyTypeLabel: demoPropertyTypeLabel(listing),
        locality: listing.locality,
        city: listing.city,
        areaSqft: listing.areaSqft,
        bhk: listing.bhk,
        amountInr: (isRent ? listing.rentAmountInr : listing.saleAmountInr) ?? 0,
        isRent,
        commissionPercent: listing.commissionPercent,
        commissionAmountInr: listing.commissionAmountInr,
        imageSrc: listing.photos[0] ?? "",
        imageSrcs: listing.photos.slice(0, 3),
        photoCount: listing.photos.length,
        isExclusiveProperty: true,
        isBrokerListing: true,
        isSold: listing.soldDaysAgo != null,
        isDraft: listing.status === "draft",
        ...(listing.transactionType === "both" &&
        listing.saleAmountInr != null &&
        listing.rentAmountInr != null
            ? {
                  saleAndRent: {
                      salePriceInr: listing.saleAmountInr,
                      monthlyRentInr: listing.rentAmountInr,
                  },
              }
            : {}),
    };
}

function dealBuyer(clientId: string, isRent: boolean): DealBuyer {
    const client = demoClient(clientId);
    return {
        id: client.id,
        name: client.name,
        avatarUrl: client.avatarUrl,
        phoneDigits: client.phoneDigits,
        // A tenant's budget is a monthly rent; a buyer's is a price.
        budgetMaxInr: isRent ? client.rentBudgetMaxInr : client.budgetMaxInr,
    };
}

/** Every demo owner is the broker's own contact, so the number is always there. */
function dealOwner(ownerId: string): DealOwner {
    const owner = demoOwner(ownerId);
    return {
        id: owner.id,
        name: owner.name,
        avatarUrl: owner.avatarUrl,
        phoneDigits: owner.phoneDigits,
        isRepresentationActive: true,
        origin: "exclusive",
    };
}

function toDealItem(deal: DemoDeal): DealItem {
    const listing = demoListing(deal.listingId);
    const property = dealProperty(listing);
    return {
        id: deal.id,
        status: deal.status,
        buyer: dealBuyer(deal.clientId, property.isRent),
        property,
        owner: dealOwner(listing.ownerId),
        stageEnteredAt: deal.stageEnteredAt,
        lastContactedAt: deal.lastContactedAt,
        nextVisitAt: demoDealNextVisitAt(deal),
        note: deal.note,
        lostReason: deal.lostReason,
        lostFromStage: deal.lostFromStage,
        resolvedAt: deal.resolvedAt ?? null,
        closedAmountInr: deal.closedAmountInr ?? null,
        offerAmountInr: deal.offerAmountInr ?? null,
        offerStatus: deal.offerStatus ?? null,
        createdAt: deal.createdAt,
        source: deal.source,
        lastContactMethod: deal.lastContactMethod,
        nextFollowUpAt: deal.nextFollowUpAt ?? null,
    };
}

/**
 * Fixture set for the pipeline board, built from the demo account in
 * `lib/testing/demo/`. It covers every stage and both outcomes, plus the states
 * the board has to show honestly: an offer waiting on the owner, an accepted
 * offer, a visit today, a deal gone quiet for two weeks, two clients on one
 * listing, and one client on two.
 */
export const MOCK_DEALS: DealItem[] = testData(DEMO_DEALS.map(toDealItem));
