import { buildPropertyTitle } from "@/lib/format/property-title";
import { testSnapshot } from "@/lib/testing/test-data";
import { testData } from "@/lib/testing/test-data";
import { isTestSampleMode } from "@/lib/testing/test-lab";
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
    MyListingAmenity,
    MyListingCategory,
    MyListingFurnishing,
    MyListingItem,
    MyListingParking,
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

function daysAgoIso(days: number): string {
    return new Date(Date.now() - days * 86_400_000).toISOString();
}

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

const SEED_AMENITIES: MyListingAmenity[][] = [
    ["parking", "lift", "security"],
    ["parking", "lift", "power_backup", "gym"],
    ["parking", "garden"],
    ["parking", "lift", "security", "power_backup"],
    ["parking"],
    ["lift", "security"],
    ["parking", "lift", "gym", "garden"],
    ["parking", "security"],
];

type SeedDraft = Omit<
    MyListingItem,
    | "category"
    | "bathrooms"
    | "balconies"
    | "floorNumber"
    | "totalFloors"
    | "facing"
    | "parking"
    | "maintenanceInr"
    | "commissionPercent"
    | "commissionAmount"
    | "securityDeposit"
    | "securityDepositMode"
    | "nearbyPlaces"
    | "suitableFor"
    | "videoUrl"
    | "virtualTourUrl"
    | "landmark"
    | "society"
    | "cabins"
    | "meetingRooms"
    | "workstations"
    | "ceilingHeightFt"
> & {
    category?: MyListingCategory;
    bathrooms?: number | null;
    balconies?: number | null;
    floorNumber?: number | null;
    totalFloors?: number | null;
    facing?: MyListingItem["facing"];
    parking?: MyListingParking;
    maintenanceInr?: number | null;
    commissionPercent?: number | null;
    commissionAmount?: number | null;
    securityDeposit?: number | null;
    securityDepositMode?: MyListingItem["securityDepositMode"];
    nearbyPlaces?: string[];
    suitableFor?: string[];
    videoUrl?: string;
    virtualTourUrl?: string;
    landmark?: string;
    society?: string;
    cabins?: number | null;
    meetingRooms?: number | null;
    workstations?: number | null;
    ceilingHeightFt?: number | null;
};

function hydrateSeed(item: SeedDraft): MyListingItem {
    return {
        ...item,
        category: item.category ?? categoryForPropertyType(item.propertyType as PropertyType),
        parking: item.parking ?? "1",
        bathrooms: item.bathrooms ?? null,
        balconies: item.balconies ?? null,
        floorNumber: item.floorNumber ?? null,
        totalFloors: item.totalFloors ?? null,
        facing: item.facing ?? null,
        maintenanceInr: item.maintenanceInr ?? null,
        commissionPercent: item.commissionPercent ?? null,
        commissionAmount: item.commissionAmount ?? null,
        securityDeposit: item.securityDeposit ?? null,
        securityDepositMode: item.securityDepositMode ?? null,
        nearbyPlaces: item.nearbyPlaces ?? [],
        suitableFor: item.suitableFor ?? [],
        cabins: item.cabins ?? null,
        meetingRooms: item.meetingRooms ?? null,
        workstations: item.workstations ?? null,
        ceilingHeightFt: item.ceilingHeightFt ?? null,
        videoUrl: item.videoUrl ?? "",
        virtualTourUrl: item.virtualTourUrl ?? "",
        landmark: item.landmark ?? "",
        society: item.society ?? "",
        attachedClients: item.attachedClients ?? [],
    };
}

const SEED_DRAFTS: SeedDraft[] = [
    {
        id: "own_001",
        title: "3 BHK · Andheri West",
        configLabel: "3 BHK",
        propertyType: "apartment",
        propertyTypeLabel: "Apartment",
        bhk: 3,
        locality: "Andheri West",
        city: "Mumbai",
        address: "12 Green Avenue, Andheri West",
        pinCode: "400058",
        transactionType: "sale",
        saleAmountInr: 11_500_000,
        rentAmountInr: null,
        areaSqft: 1680,
        furnishing: "semi",
        furnishingLabel: "Semi-furnished",
        description:
            "Spacious 3 BHK with balcony facing the society garden. Close to the Mall and schools.",
        amenities: SEED_AMENITIES[0]!,
        availableFrom: null,
        status: "published",
        inboundRequestCount: 2,
        listedDaysAgo: 4,
        photoCount: 6,
        imageSrc: "/properties/1.jpg",
        imageSrcs: [
            "/properties/1.jpg",
            "/properties/2.jpg",
            "/properties/3.jpg",
            "/properties/4.jpg",
            "/properties/5.jpg",
            "/properties/6.jpg",
        ],
        createdAt: daysAgoIso(4),
        updatedAt: daysAgoIso(1),
        bathrooms: 3,
        balconies: 2,
        floorNumber: 6,
        totalFloors: 12,
        facing: "north_east",
        parking: "2",
        ownerName: "Ramesh Patel",
        ownerPhoneDigits: "9825012345",
        exclusiveOwnerId: "eo_ramesh",
        attachedClients: [
            { id: "buy_01", name: "Ayush" },
            { id: "buy_02", name: "Shiv" },
            { id: "buy_03", name: "Client Test" },
        ],
    },
    {
        id: "own_002",
        title: "2 BHK rent · Baner",
        configLabel: "2 BHK",
        propertyType: "apartment",
        propertyTypeLabel: "Apartment",
        bhk: 2,
        locality: "Baner",
        city: "Pune",
        address: "B-402 Palm Heights, Baner",
        pinCode: "411045",
        transactionType: "rent",
        saleAmountInr: null,
        rentAmountInr: 22_000,
        areaSqft: 1050,
        furnishing: "furnished",
        furnishingLabel: "Furnished",
        description:
            "Ready-to-move 2 BHK on a quiet lane near the bridge. Ideal for a small family.",
        amenities: SEED_AMENITIES[1]!,
        availableFrom: daysAgoIso(-7).slice(0, 10),
        status: "published",
        inboundRequestCount: 1,
        listedDaysAgo: 9,
        photoCount: 5,
        imageSrc: "/properties/2.jpg",
        imageSrcs: [
            "/properties/2.jpg",
            "/properties/4.jpg",
            "/properties/6.jpg",
            "/properties/1.jpg",
            "/properties/3.jpg",
        ],
        createdAt: daysAgoIso(9),
        updatedAt: daysAgoIso(3),
        bathrooms: 2,
        balconies: 1,
        floorNumber: 4,
        totalFloors: 10,
        parking: "1",
        maintenanceInr: 2500,
    },
    {
        id: "own_003",
        title: "4 BHK · Indiranagar",
        configLabel: "4 BHK",
        propertyType: "villa",
        propertyTypeLabel: "Villa",
        bhk: 4,
        locality: "Indiranagar",
        city: "Bengaluru",
        address: "Villa 7, Lakeview Estate, Indiranagar",
        pinCode: "400058",
        transactionType: "sale",
        saleAmountInr: 28_000_000,
        rentAmountInr: null,
        areaSqft: 3200,
        furnishing: "unfurnished",
        furnishingLabel: "Unfurnished",
        description: "Independent villa with private parking for two cars and a small lawn.",
        amenities: SEED_AMENITIES[2]!,
        availableFrom: null,
        status: "draft",
        inboundRequestCount: 0,
        listedDaysAgo: 1,
        photoCount: 5,
        imageSrc: "/properties/3.jpg",
        imageSrcs: [
            "/properties/3.jpg",
            "/properties/5.jpg",
            "/properties/1.jpg",
            "/properties/6.jpg",
            "/properties/2.jpg",
        ],
        createdAt: daysAgoIso(1),
        updatedAt: daysAgoIso(1),
        bathrooms: 4,
        balconies: 3,
        parking: "2",
    },
    {
        id: "own_004",
        title: "1 BHK · Satellite",
        configLabel: "1 BHK",
        propertyType: "apartment",
        propertyTypeLabel: "Apartment",
        bhk: 1,
        locality: "Satellite",
        city: "Ahmedabad",
        address: "A-110 Silver Nest, Satellite",
        pinCode: "411045",
        transactionType: "sale",
        saleAmountInr: 4_200_000,
        rentAmountInr: null,
        areaSqft: 620,
        furnishing: "semi",
        furnishingLabel: "Semi-furnished",
        description: "Compact 1 BHK near the circle. Good for first-time buyers.",
        amenities: SEED_AMENITIES[3]!,
        availableFrom: null,
        status: "published",
        inboundRequestCount: 0,
        listedDaysAgo: 14,
        photoCount: 4,
        imageSrc: "/properties/4.jpg",
        imageSrcs: [
            "/properties/4.jpg",
            "/properties/5.jpg",
            "/properties/2.jpg",
            "/properties/3.jpg",
        ],
        createdAt: daysAgoIso(14),
        updatedAt: daysAgoIso(5),
        bathrooms: 1,
        balconies: 1,
        floorNumber: 1,
        totalFloors: 7,
    },
    {
        id: "own_005",
        title: "Shop · Connaught Place",
        configLabel: "Shop",
        propertyType: "shop",
        propertyTypeLabel: "Shop",
        bhk: 0,
        locality: "Connaught Place",
        city: "New Delhi",
        address: "Shop 18, Textile Market, Connaught Place",
        pinCode: "110001",
        transactionType: "both",
        saleAmountInr: 6_500_000,
        rentAmountInr: 45_000,
        areaSqft: 380,
        furnishing: "unfurnished",
        furnishingLabel: "Unfurnished",
        description: "Ground-floor shop with frontage on Connaught Place. High footfall area.",
        amenities: SEED_AMENITIES[4]!,
        availableFrom: null,
        status: "unpublished",
        inboundRequestCount: 0,
        listedDaysAgo: 21,
        photoCount: 5,
        imageSrc: "/properties/5.jpg",
        imageSrcs: [
            "/properties/5.jpg",
            "/properties/6.jpg",
            "/properties/3.jpg",
            "/properties/4.jpg",
            "/properties/1.jpg",
        ],
        createdAt: daysAgoIso(21),
        updatedAt: daysAgoIso(2),
        category: "commercial",
        parking: "none",
        floorNumber: 0,
        totalFloors: 3,
    },
    {
        id: "own_006",
        title: "3 BHK rent · Koregaon Park",
        configLabel: "3 BHK",
        propertyType: "apartment",
        propertyTypeLabel: "Apartment",
        bhk: 3,
        locality: "Koregaon Park",
        city: "Pune",
        address: "C-801 Horizon Towers, Koregaon Park",
        pinCode: "400058",
        transactionType: "rent",
        saleAmountInr: null,
        rentAmountInr: 35_000,
        areaSqft: 1450,
        furnishing: "furnished",
        furnishingLabel: "Furnished",
        description: "Fully furnished flat with sea-facing balcony. Society has pool and gym.",
        amenities: SEED_AMENITIES[5]!,
        availableFrom: daysAgoIso(-3).slice(0, 10),
        status: "published",
        inboundRequestCount: 3,
        listedDaysAgo: 6,
        photoCount: 5,
        imageSrc: "/properties/6.jpg",
        imageSrcs: [
            "/properties/6.jpg",
            "/properties/1.jpg",
            "/properties/2.jpg",
            "/properties/5.jpg",
            "/properties/4.jpg",
        ],
        createdAt: daysAgoIso(6),
        updatedAt: daysAgoIso(0),
        bathrooms: 3,
        balconies: 2,
        floorNumber: 8,
        totalFloors: 14,
        facing: "west",
        parking: "2",
        maintenanceInr: 4500,
    },
    {
        id: "own_007",
        title: "2 BHK · Bopal",
        configLabel: "2 BHK",
        propertyType: "apartment",
        propertyTypeLabel: "Apartment",
        bhk: 2,
        locality: "Bopal",
        city: "Ahmedabad",
        address: "Flat 305, Riverfront Residency, Bopal",
        pinCode: "560038",
        transactionType: "sale",
        saleAmountInr: 7_800_000,
        rentAmountInr: null,
        areaSqft: 1120,
        furnishing: "semi",
        furnishingLabel: "Semi-furnished",
        description: "Corner flat with cross ventilation. Near Bopal main road.",
        amenities: SEED_AMENITIES[6]!,
        availableFrom: null,
        status: "draft",
        inboundRequestCount: 0,
        listedDaysAgo: 0,
        photoCount: 4,
        imageSrc: "/properties/1.jpg",
        imageSrcs: [
            "/properties/1.jpg",
            "/properties/4.jpg",
            "/properties/6.jpg",
            "/properties/2.jpg",
        ],
        createdAt: daysAgoIso(0),
        updatedAt: daysAgoIso(0),
        bathrooms: 2,
        balconies: 1,
        floorNumber: 3,
        totalFloors: 9,
    },
    {
        id: "own_008",
        title: "Office · VIP Road",
        configLabel: "Office",
        propertyType: "office",
        propertyTypeLabel: "Office",
        bhk: 0,
        locality: "VIP Road",
        city: "Mumbai",
        address: "302 Business Hub, VIP Road",
        pinCode: "400058",
        transactionType: "rent",
        saleAmountInr: null,
        rentAmountInr: 55_000,
        areaSqft: 900,
        furnishing: "furnished",
        furnishingLabel: "Furnished",
        description: "Furnished office cabin with reception area. Covered parking included.",
        amenities: SEED_AMENITIES[7]!,
        availableFrom: null,
        status: "published",
        inboundRequestCount: 0,
        listedDaysAgo: 11,
        photoCount: 5,
        imageSrc: "/properties/3.jpg",
        imageSrcs: [
            "/properties/3.jpg",
            "/properties/4.jpg",
            "/properties/1.jpg",
            "/properties/5.jpg",
            "/properties/6.jpg",
        ],
        createdAt: daysAgoIso(11),
        updatedAt: daysAgoIso(4),
        category: "commercial",
        parking: "1",
        floorNumber: 3,
        totalFloors: 8,
        maintenanceInr: 8000,
    },
];

export const MOCK_MY_LISTINGS_SEED: MyListingItem[] = testData(SEED_DRAFTS.map(hydrateSeed));

if (isTestSampleMode()) {
    MOCK_MY_LISTINGS_SEED.forEach((listing, index) => {
        listing.exclusiveOwnerId = `sample-owner-${listing.id}`;
        listing.ownerId = listing.exclusiveOwnerId;
        listing.ownerOrigin = "custom";
        listing.ownerName =
            ["Aarav Shah", "Priya Desai", "Mehul Patel", "Nisha Mehta"][index % 4] +
            (index > 3 ? ` ${index + 1}` : "");
        listing.ownerPhoneDigits = `980000${String(index).padStart(4, "0")}`;
        if (index % 10 === 8) {
            listing.isSold = true;
            listing.soldAt = new Date().toISOString();
        }
        if (index % 10 === 9) listing.deletedAt = new Date().toISOString();
    });
}

export const MOCK_BROKER_REQUESTS: BrokerRequestsResult = testSnapshot({
    counts: { approved: 3, pending: 4, declined: 2 },
    quota: { limit: 10, used: 8, remaining: 2, resetsOn: "2026-09-30" },
    items: [
        {
            id: "req_042",
            type: "approved_untouched",
            propertyId: "pr_108",
            title: "3 BHK · Andheri West",
            amountInr: 11_500_000,
            isRent: false,
            approvedAt: "2026-09-05T09:10:00+05:30",
            daysSince: 2,
            note: "Approved 2 days ago · no client added yet",
            action: { label: "Open", href: "/broker/properties/pr_108" },
        },
        {
            id: "req_039",
            type: "approved",
            propertyId: "pr_099",
            title: "1 BHK · Satellite",
            amountInr: 4_200_000,
            isRent: false,
            approvedAt: "2026-09-06T14:00:00+05:30",
            daysSince: 1,
            note: "Approved · 1 client attached",
            action: { label: "Open", href: "/broker/properties/pr_099" },
        },
        {
            id: "req_055",
            type: "approved",
            propertyId: "pr_088",
            title: "2 BHK rent · Indiranagar",
            amountInr: 28_000,
            isRent: true,
            approvedAt: "2026-09-03T11:20:00+05:30",
            daysSince: 4,
            note: "Approved · 2 clients attached",
            action: { label: "Open", href: "/broker/properties/pr_088" },
        },
        {
            id: "req_047",
            type: "pending_stale",
            propertyId: "pr_121",
            title: "2 BHK rent · Baner",
            amountInr: 22_000,
            isRent: true,
            requestedAt: "2026-09-01T16:40:00+05:30",
            daysWaiting: 6,
            ownerSeen: false,
            note: "Waiting 6 days · owner hasn't opened",
            action: { label: "Nudge", href: "/broker/owner-listings" },
        },
        {
            id: "req_051",
            type: "pending",
            propertyId: "pr_130",
            title: "4 BHK · Andheri West",
            amountInr: 18_500_000,
            isRent: false,
            requestedAt: "2026-09-05T10:00:00+05:30",
            daysWaiting: 2,
            ownerSeen: true,
            note: "Waiting on owner · viewed yesterday",
            action: { label: "View", href: "/broker/owner-listings" },
        },
        {
            id: "req_060",
            type: "pending",
            propertyId: "pr_140",
            title: "Shop · Connaught Place",
            amountInr: 45_000,
            isRent: true,
            requestedAt: "2026-09-06T18:15:00+05:30",
            daysWaiting: 1,
            ownerSeen: false,
            note: "Sent yesterday · waiting for a reply",
            action: { label: "View", href: "/broker/owner-listings" },
        },
        {
            id: "req_061",
            type: "pending",
            propertyId: "pr_141",
            title: "3 BHK · Koregaon Park",
            amountInr: 12_200_000,
            isRent: false,
            requestedAt: "2026-09-07T08:30:00+05:30",
            daysWaiting: 0,
            ownerSeen: false,
            note: "Sent today · waiting for a reply",
            action: { label: "View", href: "/broker/owner-listings" },
        },
        {
            id: "req_033",
            type: "declined",
            propertyId: "pr_095",
            title: "2 BHK · Baner",
            amountInr: 6_800_000,
            isRent: false,
            daysSince: 8,
            note: "Owner declined · no reason given",
            action: { label: "Browse similar", href: "/broker/owner-listings" },
        },
        {
            id: "req_028",
            type: "declined",
            propertyId: "pr_092",
            title: "3 BHK · Satellite",
            amountInr: 9_200_000,
            isRent: false,
            daysSince: 12,
            note: "Owner declined · already has enough brokers",
            action: { label: "Browse similar", href: "/broker/owner-listings" },
        },
    ] satisfies BrokerRequestItem[],
});
