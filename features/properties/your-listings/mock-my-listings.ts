import { buildPropertyTitle } from "@/lib/format/property-title";
import {
    DEMO_LISTINGS,
    demoConfigLabel,
    type DemoListing,
    demoListingDates,
    demoPropertyTypeLabel,
} from "@/lib/testing/demo/listings";
import { DEMO_REGION } from "@/lib/testing/demo/market";
import { demoOwner } from "@/lib/testing/demo/people";
import { daysAgo } from "@/lib/testing/demo/time";
import { testData, testSnapshot } from "@/lib/testing/test-data";
import {
    categoryForPropertyType,
    needsBhk,
    PROPERTY_TYPE_LABELS,
    type PropertyType,
} from "@/lib/validation/property";

import type {
    BrokerRequestItem,
    BrokerRequestsResult,
    CreateMyListingInput,
    MyListingCategory,
    MyListingFurnishing,
    MyListingItem,
    MyListingPropertyType,
    MyListingStatus,
    UpdateMyListingInput,
} from "@/features/properties/your-listings/types";

const FURNISHING_LABELS: Record<MyListingFurnishing, string> = {
    "": "",
    furnished: "Furnished",
    semi: "Semi-furnished",
    unfurnished: "Unfurnished",
};

function configLabelFor(bhk: number, propertyType: MyListingPropertyType): string {
    if (!needsBhk(propertyType as PropertyType)) {
        return PROPERTY_TYPE_LABELS[propertyType as PropertyType];
    }
    return bhk >= 5 ? "5+ BHK" : `${bhk} BHK`;
}

function resolveTitle(input: {
    title?: string;
    bhk: number;
    propertyType: MyListingPropertyType;
    locality: string;
    city: string;
}): string {
    const trimmed = input.title?.trim();
    if (trimmed) return trimmed;
    return buildPropertyTitle({
        bhk: input.bhk,
        propertyType: input.propertyType as PropertyType,
        locality: input.locality,
        city: input.city,
    });
}

export function listingFromCreateInput(
    id: string,
    input: CreateMyListingInput,
    now = new Date().toISOString(),
): MyListingItem {
    const imageSrcs = input.imageSrcs.filter((src) => src.trim());
    const status: MyListingStatus = input.publish ? "published" : "draft";
    const category: MyListingCategory =
        input.category ?? categoryForPropertyType(input.propertyType as PropertyType);

    return {
        id,
        title: resolveTitle(input),
        configLabel: configLabelFor(input.bhk, input.propertyType),
        category,
        propertyType: input.propertyType,
        subtype: input.subtype ?? null,
        propertyTypeLabel: PROPERTY_TYPE_LABELS[input.propertyType as PropertyType],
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
        furnishingLabel: FURNISHING_LABELS[input.furnishing],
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
        status,
        inboundRequestCount: 0,
        listedDaysAgo: 0,
        photoCount: imageSrcs.length,
        imageSrc: imageSrcs[0] ?? "",
        imageSrcs,
        publishedAt: input.publish ? now : null,
        createdAt: now,
        updatedAt: now,
    };
}

export function applyListingUpdate(
    item: MyListingItem,
    input: UpdateMyListingInput,
): MyListingItem {
    const next: MyListingItem = { ...item };

    if (input.transactionType != null) next.transactionType = input.transactionType;
    if (input.category != null) next.category = input.category;
    if (input.propertyType != null) {
        next.propertyType = input.propertyType;
        next.propertyTypeLabel = PROPERTY_TYPE_LABELS[input.propertyType as PropertyType];
        if (input.category == null) {
            next.category = categoryForPropertyType(input.propertyType as PropertyType);
        }
    }
    if (input.bhk != null) next.bhk = input.bhk;
    if (input.subtype != null) next.subtype = input.subtype;
    if (input.locality != null) next.locality = input.locality;
    if (input.city != null) next.city = input.city;
    if (input.address != null) next.address = input.address;
    if (input.pinCode != null) next.pinCode = input.pinCode;
    if (input.landmark != null) next.landmark = input.landmark;
    if (input.society != null) next.society = input.society;
    if (input.saleAmountInr !== undefined) next.saleAmountInr = input.saleAmountInr;
    if (input.rentAmountInr !== undefined) next.rentAmountInr = input.rentAmountInr;
    if (input.areaSqft != null) next.areaSqft = input.areaSqft;
    if (input.furnishing != null) {
        next.furnishing = input.furnishing;
        next.furnishingLabel = FURNISHING_LABELS[input.furnishing];
    }
    if (input.imageSrcs != null) {
        next.imageSrcs = input.imageSrcs.filter((src) => src.trim());
        next.imageSrc = next.imageSrcs[0] ?? "";
        next.photoCount = next.imageSrcs.length;
    }
    if (input.bathrooms !== undefined) next.bathrooms = input.bathrooms;
    if (input.balconies !== undefined) next.balconies = input.balconies;
    if (input.floorNumber !== undefined) next.floorNumber = input.floorNumber;
    if (input.totalFloors !== undefined) next.totalFloors = input.totalFloors;
    if (input.facing !== undefined) next.facing = input.facing;
    if (input.parking != null) next.parking = input.parking;
    if (input.maintenanceInr !== undefined) next.maintenanceInr = input.maintenanceInr;
    if (input.commissionPercent !== undefined) next.commissionPercent = input.commissionPercent;
    if (input.commissionAmount !== undefined) next.commissionAmount = input.commissionAmount;
    if (input.securityDeposit !== undefined) next.securityDeposit = input.securityDeposit;
    if (input.securityDepositMode !== undefined) {
        next.securityDepositMode = input.securityDepositMode;
    }
    if (input.availableFrom !== undefined) next.availableFrom = input.availableFrom;
    if (input.description != null) next.description = input.description;
    if (input.amenities != null) next.amenities = input.amenities;
    if (input.nearbyPlaces != null) next.nearbyPlaces = input.nearbyPlaces;
    if (input.suitableFor != null) next.suitableFor = input.suitableFor;
    if (input.cabins !== undefined) next.cabins = input.cabins;
    if (input.meetingRooms !== undefined) next.meetingRooms = input.meetingRooms;
    if (input.workstations !== undefined) next.workstations = input.workstations;
    if (input.ceilingHeightFt !== undefined) next.ceilingHeightFt = input.ceilingHeightFt;
    if (input.videoUrl != null) next.videoUrl = input.videoUrl;
    if (input.virtualTourUrl != null) next.virtualTourUrl = input.virtualTourUrl;
    if (input.status != null) next.status = input.status;
    else if (input.publish === true) next.status = "published";
    else if (input.publish === false && next.status === "published") next.status = "draft";

    next.configLabel = configLabelFor(next.bhk, next.propertyType);
    next.title = resolveTitle({
        title: input.title ?? next.title,
        bhk: next.bhk,
        propertyType: next.propertyType,
        locality: next.locality,
        city: next.city,
    });
    next.updatedAt = new Date().toISOString();
    if (next.status === "published" && item.status !== "published") {
        next.publishedAt = next.updatedAt;
        next.listedDaysAgo = 0;
    }

    return next;
}

/** One demo listing as My listings holds it, with its owner contact attached. */
function listingFromDemo(listing: DemoListing): MyListingItem {
    const owner = demoOwner(listing.ownerId);
    const dates = demoListingDates(listing);
    const isSold = listing.soldDaysAgo != null;
    return {
        id: listing.id,
        title: listing.title,
        configLabel: demoConfigLabel(listing),
        category: categoryForPropertyType(listing.propertyType),
        propertyType: listing.propertyType,
        subtype: listing.subtype ?? null,
        propertyTypeLabel: demoPropertyTypeLabel(listing),
        bhk: listing.bhk,
        locality: listing.locality,
        city: listing.city,
        country: DEMO_REGION.country,
        state: DEMO_REGION.state,
        address: listing.address,
        pinCode: listing.pinCode,
        landmark: listing.landmark,
        society: listing.society,
        transactionType: listing.transactionType,
        saleAmountInr: listing.saleAmountInr,
        rentAmountInr: listing.rentAmountInr,
        areaSqft: listing.areaSqft,
        carpetAreaSqft: listing.carpetAreaSqft ?? null,
        furnishing: listing.furnishing,
        furnishingLabel: FURNISHING_LABELS[listing.furnishing],
        bathrooms: listing.bathrooms,
        balconies: listing.balconies,
        floorNumber: listing.floorNumber,
        totalFloors: listing.totalFloors,
        propertyAge: listing.propertyAge ?? null,
        propertyCondition: listing.propertyCondition ?? null,
        facing: listing.facing,
        parking: listing.parking,
        maintenanceInr: listing.maintenanceInr,
        commissionPercent: listing.commissionPercent,
        commissionAmount: listing.commissionAmountInr,
        securityDeposit: listing.securityDepositMonths ?? null,
        securityDepositMode: listing.securityDepositMonths == null ? null : "months_of_rent",
        description: listing.description,
        amenities: [...listing.amenities],
        nearbyPlaces: [...listing.nearbyPlaces],
        suitableFor: [...(listing.suitableFor ?? [])],
        cabins: listing.cabins ?? null,
        meetingRooms: listing.meetingRooms ?? null,
        workstations: listing.workstations ?? null,
        ceilingHeightFt: listing.ceilingHeightFt ?? null,
        videoUrl: "",
        virtualTourUrl: "",
        availableFrom: dates.availableFrom,
        status: listing.status,
        isSold,
        soldAt: dates.soldAt,
        inboundRequestCount: 0,
        listedDaysAgo: listing.listedDaysAgo,
        photoCount: listing.photos.length,
        imageSrc: listing.photos[0] ?? "",
        imageSrcs: [...listing.photos],
        publishedAt: listing.status === "published" ? dates.createdAt : null,
        createdAt: dates.createdAt,
        updatedAt: dates.updatedAt,
        deletedAt: dates.deletedAt,
        ownerId: owner.id,
        ownerOrigin: "custom",
        ownerName: owner.name,
        ownerAvatarUrl: owner.avatarUrl ?? null,
        ownerPhoneDigits: owner.phoneDigits,
        ownerType: owner.ownerType,
        exclusiveOwnerId: owner.id,
        visibility: "private",
        attachedClients: [],
    };
}

/**
 * The broker's inventory, built from the demo account in `lib/testing/demo/`.
 * Sold and deleted listings are part of the seed, so the Sold and Deleted tabs
 * match the closed deals in the pipeline.
 */
export const MOCK_MY_LISTINGS_SEED: MyListingItem[] = testData(DEMO_LISTINGS.map(listingFromDemo));

/**
 * Requests to represent other owners' listings. Phase 2 only: the screen stays
 * behind `FEATURE_PLATFORM_OWNER`. Kept in the same city as the demo account.
 */
export const MOCK_BROKER_REQUESTS: BrokerRequestsResult = testSnapshot({
    counts: { approved: 3, pending: 4, declined: 2 },
    quota: { limit: 10, used: 8, remaining: 2, resetsOn: daysAgo(-9).slice(0, 10) },
    items: [
        {
            id: "req_042",
            type: "approved_untouched",
            propertyId: "pr_108",
            title: "3 BHK · Upper East Side",
            amountInr: 780_000,
            isRent: false,
            approvedAt: daysAgo(2),
            daysSince: 2,
            note: "Approved 2 days ago · no client added yet",
            action: { label: "Open", href: "/broker/properties/pr_108" },
        },
        {
            id: "req_039",
            type: "approved",
            propertyId: "pr_099",
            title: "1 BHK · Midtown",
            amountInr: 365_000,
            isRent: false,
            approvedAt: daysAgo(1),
            daysSince: 1,
            note: "Approved · 1 client attached",
            action: { label: "Open", href: "/broker/properties/pr_099" },
        },
        {
            id: "req_055",
            type: "approved",
            propertyId: "pr_088",
            title: "2 BHK rent · Downtown Doral",
            amountInr: 3_300,
            isRent: true,
            approvedAt: daysAgo(4),
            daysSince: 4,
            note: "Approved · 2 clients attached",
            action: { label: "Open", href: "/broker/properties/pr_088" },
        },
        {
            id: "req_047",
            type: "pending_stale",
            propertyId: "pr_121",
            title: "2 BHK rent · Edgewater",
            amountInr: 3_800,
            isRent: true,
            requestedAt: daysAgo(6),
            daysWaiting: 6,
            ownerSeen: false,
            note: "Waiting 6 days · owner hasn't opened",
            action: { label: "Nudge", href: "/broker/owner-listings" },
        },
        {
            id: "req_051",
            type: "pending",
            propertyId: "pr_130",
            title: "4 BHK · Coconut Grove",
            amountInr: 3_650_000,
            isRent: false,
            requestedAt: daysAgo(2),
            daysWaiting: 2,
            ownerSeen: true,
            note: "Waiting on owner · viewed yesterday",
            action: { label: "View", href: "/broker/owner-listings" },
        },
        {
            id: "req_060",
            type: "pending",
            propertyId: "pr_140",
            title: "Shop · Wynwood",
            amountInr: 4_200,
            isRent: true,
            requestedAt: daysAgo(1),
            daysWaiting: 1,
            ownerSeen: false,
            note: "Sent yesterday · waiting for a reply",
            action: { label: "View", href: "/broker/owner-listings" },
        },
        {
            id: "req_061",
            type: "pending",
            propertyId: "pr_141",
            title: "3 BHK · Brickell",
            amountInr: 1_320_000,
            isRent: false,
            requestedAt: daysAgo(0),
            daysWaiting: 0,
            ownerSeen: false,
            note: "Sent today · waiting for a reply",
            action: { label: "View", href: "/broker/owner-listings" },
        },
        {
            id: "req_033",
            type: "declined",
            propertyId: "pr_095",
            title: "2 BHK · North Beach",
            amountInr: 560_000,
            isRent: false,
            daysSince: 8,
            note: "Owner declined · no reason given",
            action: { label: "Browse similar", href: "/broker/owner-listings" },
        },
        {
            id: "req_028",
            type: "declined",
            propertyId: "pr_092",
            title: "3 BHK · Kendall",
            amountInr: 610_000,
            isRent: false,
            daysSince: 12,
            note: "Owner declined · already has enough brokers",
            action: { label: "Browse similar", href: "/broker/owner-listings" },
        },
    ] satisfies BrokerRequestItem[],
});
