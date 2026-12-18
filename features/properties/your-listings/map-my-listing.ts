import { exclusiveOwnerPhoneDigits } from "@/lib/api/exclusive-owners";
import type { PropertyListing } from "@/lib/api/properties";
import { sessionCountryName } from "@/lib/auth/session";
import { buildPropertyTitle } from "@/lib/format/property-title";
import {
    categoryForPropertyType,
    needsBhk,
    PROPERTY_TYPE_LABELS,
    propertyCategorySchema,
    type PropertyType,
} from "@/lib/validation/property";

import type {
    CreateMyListingInput,
    MyListingFacing,
    MyListingFurnishing,
    MyListingItem,
    MyListingParking,
    MyListingPropertyType,
    MyListingStatus,
    MyListingTransactionType,
    UpdateMyListingInput,
} from "@/features/properties/your-listings/types";

const BHK_CONFIG_TO_NUMBER: Record<string, number> = {
    one_rk: 1,
    one_bhk: 1,
    two_bhk: 2,
    three_bhk: 3,
    four_bhk: 4,
    five_plus_bhk: 5,
};

const NUMBER_TO_BHK_CONFIG: Record<number, string> = {
    1: "one_bhk",
    2: "two_bhk",
    3: "three_bhk",
    4: "four_bhk",
    5: "five_plus_bhk",
};

const SUBTYPE_TO_UI: Record<string, MyListingPropertyType> = {
    apartment: "apartment",
    flat: "flat",
    villa: "villa",
    penthouse: "penthouse",
    independent_house: "independent_house",
    builder_floor: "builder_floor",
    farm_house: "farmhouse",
    row_house: "independent_house",
    duplex: "independent_house",
    studio: "apartment",
    serviced_apartment: "apartment",
    one_rk: "apartment",
    shop: "shop",
    retail_space: "shop",
    restaurant_space: "shop",
    showroom: "showroom",
    office_space: "office",
    coworking_space: "office",
    business_center: "office",
    commercial_building: "office",
    hotel_resort: "office",
    warehouse: "warehouse",
    godown: "warehouse",
    industrial_shed: "warehouse",
    cold_storage: "warehouse",
    factory: "factory",
    residential_plot: "plot",
    commercial_plot: "plot",
    industrial_plot: "plot",
    na_plot: "plot",
    farm_land: "plot",
    agricultural_land: "agricultural",
    orchard: "agricultural",
    poultry_farm: "agricultural",
};

const UI_TO_SUBTYPE: Partial<Record<MyListingPropertyType, string>> = {
    apartment: "apartment",
    villa: "villa",
    independent_house: "independent_house",
    builder_floor: "builder_floor",
    penthouse: "penthouse",
    farmhouse: "farm_house",
    flat: "flat",
};

const FURNISHING_LABELS: Record<MyListingFurnishing, string> = {
    "": "",
    furnished: "Furnished",
    semi: "Semi-furnished",
    unfurnished: "Unfurnished",
};

const FACING_SET = new Set<MyListingFacing>([
    "north",
    "east",
    "south",
    "west",
    "north_east",
    "north_west",
    "south_east",
    "south_west",
]);

function toNumber(value: string | number | null | undefined): number {
    if (value == null) return 0;
    const n = typeof value === "number" ? value : Number(value);
    return Number.isFinite(n) ? n : 0;
}

function daysAgo(iso: string | null | undefined): number {
    if (!iso) return 0;
    const then = new Date(iso).getTime();
    if (Number.isNaN(then)) return 0;
    return Math.max(0, Math.floor((Date.now() - then) / 86_400_000));
}

function mapFurnishing(value: string | null | undefined): MyListingFurnishing {
    if (value === "furnished" || value === "semi" || value === "unfurnished") {
        return value;
    }
    return "";
}

function mapPropertyType(listing: PropertyListing): MyListingPropertyType {
    const subtype = listing.subtype?.trim().toLowerCase();
    if (subtype && SUBTYPE_TO_UI[subtype]) {
        return SUBTYPE_TO_UI[subtype];
    }

    const category = listing.propertyType?.trim().toLowerCase();
    if (category === "commercial") return "office";
    if (category === "industrial") return "warehouse";
    if (category === "land") return "plot";
    if (category === "agricultural") return "agricultural";
    return "apartment";
}

function mapBhk(listing: PropertyListing): number {
    if (listing.bedrooms != null && listing.bedrooms > 0) {
        return listing.bedrooms;
    }
    const fromConfig = listing.bhkConfig ? BHK_CONFIG_TO_NUMBER[listing.bhkConfig] : undefined;
    return fromConfig ?? 0;
}

function configLabel(bhk: number, propertyType: MyListingPropertyType, isOneRk = false): string {
    if (!needsBhk(propertyType as PropertyType) || bhk <= 0) {
        return PROPERTY_TYPE_LABELS[propertyType as PropertyType] ?? propertyType;
    }
    if (isOneRk) return "1 RK";
    return bhk >= 5 ? "5+ BHK" : `${bhk} BHK`;
}

function mapStatus(listing: PropertyListing): MyListingStatus {
    if (listing.publishStatus === "published" || listing.isDraft === false) {
        return "published";
    }
    return "draft";
}

function mapTransactionType(value: string | null | undefined): MyListingTransactionType {
    if (value === "rent" || value === "both" || value === "sale") return value;
    return "sale";
}

function mapFacing(value: string | null | undefined): MyListingFacing | null {
    if (!value) return null;
    const normalized = value
        .trim()
        .toLowerCase()
        .replace(/[\s-]+/g, "_");
    if (FACING_SET.has(normalized as MyListingFacing)) {
        return normalized as MyListingFacing;
    }
    return null;
}

function mapParking(spaces: number | null | undefined): MyListingParking {
    if (spaces == null || spaces <= 0) return "none";
    if (spaces === 1) return "1";
    if (spaces === 2) return "2";
    return "3plus";
}

function parkingToSpaces(parking: MyListingParking | null | undefined): number | undefined {
    if (parking == null) return undefined;
    if (parking === "none") return 0;
    if (parking === "1") return 1;
    if (parking === "2") return 2;
    return 3;
}

function mapPricing(listing: PropertyListing): {
    saleAmountInr: number | null;
    rentAmountInr: number | null;
} {
    const saleRaw = toNumber(listing.salePrice);
    const rentRaw = toNumber(listing.monthlyRent);
    const saleAmountInr = saleRaw > 0 ? saleRaw : null;
    const rentAmountInr = rentRaw > 0 ? rentRaw : null;
    const type = listing.transactionType?.trim().toLowerCase();

    if (type === "sale") return { saleAmountInr, rentAmountInr: null };
    if (type === "rent") return { saleAmountInr: null, rentAmountInr };
    return { saleAmountInr, rentAmountInr };
}

export function bhkValuesToApiConfig(bhk: string[]): string[] {
    return bhk
        .map((value) => Number(value))
        .filter((n) => Number.isFinite(n) && n > 0)
        .map((n) => NUMBER_TO_BHK_CONFIG[n] ?? (n >= 5 ? "five_plus_bhk" : undefined))
        .filter((value): value is string => Boolean(value));
}

export function propertyTypeToApiFilters(propertyType: PropertyType | ""): {
    propertyType?: string;
    subtype?: string;
} {
    if (!propertyType) return {};
    const subtype = UI_TO_SUBTYPE[propertyType as MyListingPropertyType];
    if (subtype) return { subtype };

    if (propertyType === "shop" || propertyType === "office" || propertyType === "showroom") {
        return { propertyType: "commercial" };
    }
    if (propertyType === "warehouse" || propertyType === "factory") {
        return { propertyType: "industrial" };
    }
    if (propertyType === "plot") return { propertyType: "land" };
    if (propertyType === "agricultural") return { propertyType: "agricultural" };
    // Fine-grained types are API subtypes already (e.g. `cold_storage`).
    return { subtype: propertyType };
}

export function listingPhotoUrls(photos: unknown): string[] {
    if (!Array.isArray(photos)) return [];
    return photos
        .map((item) => {
            if (typeof item === "string") return item.trim();
            if (item && typeof item === "object" && "url" in item) {
                const url = (item as { url?: unknown }).url;
                return typeof url === "string" ? url.trim() : "";
            }
            return "";
        })
        .filter(Boolean);
}

export function mapPropertyListingToMyItem(listing: PropertyListing): MyListingItem {
    const propertyType = mapPropertyType(listing);
    const category =
        propertyCategorySchema.safeParse(listing.propertyType?.trim().toLowerCase()).data ??
        categoryForPropertyType(propertyType as PropertyType);
    const bhk = mapBhk(listing);
    const isOneRk = listing.bhkConfig === "one_rk";
    const { saleAmountInr, rentAmountInr } = mapPricing(listing);
    const furnishing = mapFurnishing(listing.furnishingStatus);
    const photos = listingPhotoUrls(listing.photos);
    // `address` holds the locality. Never fall back to the city: the card then
    // read "Surat, Surat", and Edit prefilled Locality (and Landmark) with the
    // city name, which a save wrote back to the listing.
    const locality = listing.address?.trim() || "";
    const city = listing.city?.trim() || "";
    const listedAt = listing.publishedAt ?? listing.createdAt;
    const title =
        listing.title?.trim() ||
        buildPropertyTitle({
            bhk,
            propertyType: propertyType as PropertyType,
            locality,
            city,
        });

    return {
        deletedAt: listing.deletedAt,
        id: listing.id,
        title,
        configLabel: configLabel(bhk, propertyType, isOneRk),
        category,
        categoryProvided: Boolean(listing.propertyType?.trim() || listing.subtype?.trim()),
        propertyType,
        subtype: listing.subtype?.trim() || null,
        isOneRk,
        propertyTypeLabel:
            PROPERTY_TYPE_LABELS[listing.subtype?.trim() as PropertyType] ??
            PROPERTY_TYPE_LABELS[propertyType as PropertyType] ??
            propertyType,
        bhk,
        locality,
        city,
        country: listing.country?.trim() || null,
        state: listing.state?.trim() || null,
        address: listing.address?.trim() || locality,
        unitNumber: (listing.flatNo ?? listing.unitNumber ?? listing.flatNumber)?.trim() || null,
        streetOrRoad: (listing.street ?? listing.streetOrRoad)?.trim() || null,
        fullAddress: listing.fullAddress?.trim() || null,
        pinCode: listing.postalCode?.trim() || "",
        landmark: listing.landmark?.trim() || "",
        society: (listing.projectOrSociety ?? listing.society)?.trim() || "",
        transactionType: mapTransactionType(listing.transactionType),
        saleAmountInr,
        rentAmountInr,
        areaSqft: listing.areaSqft ?? 0,
        carpetAreaSqft: (() => {
            const value = Number(listing.carpetAreaSqft ?? listing.carpetArea);
            return Number.isFinite(value) && value > 0 ? value : null;
        })(),
        furnishing,
        furnishingLabel: FURNISHING_LABELS[furnishing],
        bathrooms: listing.bathrooms ?? null,
        balconies: listing.balconyCount ?? null,
        floorNumber: listing.floorNumber ?? null,
        totalFloors: listing.totalFloors ?? null,
        propertyAge: listing.propertyAge ?? null,
        propertyCondition: listing.propertyCondition?.trim() || null,
        facing: mapFacing(listing.facingDirection),
        parking: mapParking(listing.parkingSpaces),
        parkingSpaces: listing.parkingSpaces ?? null,
        maintenanceInr: (() => {
            const raw = toNumber(listing.maintenanceCharges);
            return raw > 0 ? raw : null;
        })(),
        commissionPercent: (() => {
            const raw = toNumber(listing.commissionPercent);
            return raw > 0 ? raw : null;
        })(),
        // 0 means "no commission" and is kept; only a missing value maps to null.
        commissionAmount:
            listing.commissionAmount == null || listing.commissionAmount === ""
                ? null
                : Math.max(0, toNumber(listing.commissionAmount)),
        securityDeposit: (() => {
            const raw = toNumber(listing.securityDeposit);
            return raw > 0 ? raw : null;
        })(),
        securityDepositMode:
            listing.securityDepositMode === "amount" ||
            listing.securityDepositMode === "months_of_rent"
                ? listing.securityDepositMode
                : null,
        description: listing.description?.trim() || "",
        amenities: listing.amenities ?? [],
        nearbyPlaces: (listing.nearbyPlaces ?? []).filter((place) => Boolean(place?.trim())),
        suitableFor: (listing.suitableFor ?? []).filter((use) => Boolean(use?.trim())),
        cabins: listing.cabins ?? null,
        meetingRooms: listing.meetingRooms ?? null,
        workstations: listing.workstations ?? null,
        ceilingHeightFt: listing.ceilingHeightFt ?? null,
        videoUrl: listing.videoUrl?.trim() || "",
        virtualTourUrl: listing.virtualTourUrl?.trim() || "",
        availableFrom: listing.availableFrom ?? null,
        status: mapStatus(listing),
        isSold: listing.status === "sold",
        soldAt: listing.soldAt ?? null,
        soldReason: listing.soldReason?.trim() || null,
        inboundRequestCount: 0,
        listedDaysAgo: daysAgo(listedAt),
        photoCount: photos.length,
        imageSrc: photos[0] ?? "",
        imageSrcs: photos,
        publishedAt: listing.publishedAt ?? null,
        createdAt: listing.createdAt ?? new Date().toISOString(),
        updatedAt: listing.updatedAt ?? listing.createdAt ?? new Date().toISOString(),
        exclusiveOwnerId: listing.exclusiveOwnerId ?? listing.exclusiveOwner?.id ?? null,
        ownerName: listing.exclusiveOwner?.fullName ?? listing.ownerName ?? null,
        isOwnerDeleted: Boolean(listing.ownerDeleted),
        ownerAvatarUrl: listing.exclusiveOwner?.avatarUrl?.trim() || null,
        ownerPhoneDigits: (() => {
            const phone = listing.exclusiveOwner?.phone?.trim();
            if (!phone || listing.ownerDeleted) return null;
            const digits = exclusiveOwnerPhoneDigits(phone);
            return digits.length === 10 ? digits : null;
        })(),
        ownerType: listing.exclusiveOwner?.ownerType ?? null,
        ownerOrigin: listing.exclusiveOwnerId || listing.exclusiveOwner?.id ? "custom" : null,
        ownerId: listing.exclusiveOwnerId ?? listing.exclusiveOwner?.id ?? null,
        // Left undefined when the API omits it (the caller's own listing); only
        // browse responses carry bookmark state, and that gates the Save button.
        isBookmarked: listing.isBookmarked == null ? undefined : listing.isBookmarked,
        isPinned: listing.pinned ?? undefined,
        visibility:
            listing.visibility === "private"
                ? "private"
                : listing.visibility === "public"
                  ? "marketplace"
                  : undefined,
    };
}

/** The stored BHK bucket; a 1 RK keeps its own instead of reading as a 1 BHK. */
function bhkConfigFor(bhk: number, isOneRk?: boolean): string | undefined {
    if (isOneRk) return "one_rk";
    return NUMBER_TO_BHK_CONFIG[bhk] ?? (bhk >= 5 ? "five_plus_bhk" : undefined);
}

export function myListingInputToCreatePayload(input: CreateMyListingInput) {
    const subtype = input.subtype || UI_TO_SUBTYPE[input.propertyType];
    const bhkConfig =
        needsBhk(input.propertyType as PropertyType) && input.bhk > 0
            ? bhkConfigFor(input.bhk, input.isOneRk)
            : undefined;

    const title =
        input.title.trim() ||
        buildPropertyTitle({
            bhk: input.bhk,
            propertyType: input.propertyType as PropertyType,
            locality: input.locality,
            city: input.city,
        });

    return {
        visibility: "public" as const,
        publishStatus: input.publish ? ("published" as const) : ("draft" as const),
        transactionType: input.transactionType,
        city: input.city.trim(),
        state: input.state?.trim() || undefined,
        propertyType: input.category,
        ...(subtype ? { subtype } : {}),
        ...(bhkConfig ? { bhkConfig } : {}),
        title,
        bedrooms: needsBhk(input.propertyType as PropertyType) ? input.bhk : undefined,
        bathrooms: input.bathrooms ?? undefined,
        balconyCount: input.balconies ?? undefined,
        floorNumber: input.floorNumber ?? undefined,
        totalFloors: input.totalFloors ?? undefined,
        areaSqft: input.areaSqft,
        carpetAreaSqft: input.carpetAreaSqft ?? undefined,
        address: input.locality.trim(),
        postalCode: input.pinCode.trim() || undefined,
        society: input.society?.trim() || undefined,
        flatNo: input.unitNumber?.trim() || undefined,
        // Private fields: stored for the holder, stripped from other accounts.
        street: input.streetOrRoad?.trim() || undefined,
        fullAddress: input.fullAddress?.trim() || undefined,
        landmark: input.landmark?.trim() || undefined,
        propertyAge: input.propertyAge == null ? undefined : String(input.propertyAge),
        propertyCondition: input.propertyCondition?.trim() || undefined,
        // Informational: the API always files the listing under the holder's country.
        country: sessionCountryName(),
        salePrice: input.saleAmountInr ?? undefined,
        monthlyRent: input.rentAmountInr ?? undefined,
        securityDeposit: input.securityDeposit ?? undefined,
        securityDepositMode: input.securityDepositMode ?? undefined,
        maintenanceCharges: input.maintenanceInr ?? undefined,
        commissionPercent:
            input.transactionType === "sale" || input.transactionType === "both"
                ? (input.commissionPercent ?? undefined)
                : undefined,
        commissionAmount:
            input.transactionType === "rent" || input.transactionType === "both"
                ? (input.commissionAmount ?? undefined)
                : undefined,
        furnishingStatus: input.furnishing || undefined,
        facingDirection: input.facing ?? undefined,
        parkingSpaces: parkingToSpaces(input.parking),
        availableFrom: input.availableFrom || undefined,
        // Public copy must never include the separately entered private address.
        description: input.description.trim() || undefined,
        amenities: input.amenities,
        nearbyPlaces: input.nearbyPlaces?.length ? input.nearbyPlaces : undefined,
        suitableFor: input.suitableFor?.length ? input.suitableFor : undefined,
        cabins: input.cabins ?? undefined,
        meetingRooms: input.meetingRooms ?? undefined,
        workstations: input.workstations ?? undefined,
        ceilingHeightFt: input.ceilingHeightFt ?? undefined,
        videoUrl: input.videoUrl.trim() || undefined,
        virtualTourUrl: input.virtualTourUrl.trim() || undefined,
        ...(input.exclusiveOwnerId ? { exclusiveOwnerId: input.exclusiveOwnerId } : {}),
    };
}

export function myListingInputToUpdatePayload(input: UpdateMyListingInput) {
    const payload: Record<string, string | number | boolean | string[] | undefined> = {};

    if (input.transactionType != null) payload.transactionType = input.transactionType;
    if (input.category != null) payload.propertyType = input.category;
    if (input.subtype) {
        payload.subtype = input.subtype;
    } else if (input.propertyType != null) {
        const subtype = UI_TO_SUBTYPE[input.propertyType];
        if (subtype) payload.subtype = subtype;
    }
    if (input.bhk != null && input.propertyType != null) {
        if (needsBhk(input.propertyType as PropertyType)) {
            payload.bedrooms = input.bhk;
            payload.bhkConfig = bhkConfigFor(input.bhk, input.isOneRk);
        }
    }
    if (input.title != null) payload.title = input.title.trim();
    if (input.locality != null) payload.address = input.locality.trim();
    if (input.city != null) payload.city = input.city.trim();
    if (input.state !== undefined) payload.state = input.state?.trim() || undefined;
    if (input.pinCode != null) payload.postalCode = input.pinCode.trim();
    if (input.society != null) payload.society = input.society.trim() || undefined;
    if (input.landmark != null) payload.landmark = input.landmark.trim() || undefined;
    if (input.unitNumber !== undefined) payload.flatNo = input.unitNumber?.trim() || undefined;
    if (input.streetOrRoad !== undefined) payload.street = input.streetOrRoad?.trim() || undefined;
    if (input.fullAddress !== undefined)
        payload.fullAddress = input.fullAddress?.trim() || undefined;
    if (input.areaSqft != null) payload.areaSqft = input.areaSqft;
    if (input.carpetAreaSqft !== undefined) {
        payload.carpetAreaSqft = input.carpetAreaSqft ?? undefined;
    }
    if (input.propertyAge !== undefined) {
        payload.propertyAge = input.propertyAge == null ? undefined : String(input.propertyAge);
    }
    if (input.propertyCondition !== undefined) {
        payload.propertyCondition = input.propertyCondition?.trim() || undefined;
    }
    if (input.saleAmountInr !== undefined) payload.salePrice = input.saleAmountInr ?? undefined;
    if (input.rentAmountInr !== undefined) payload.monthlyRent = input.rentAmountInr ?? undefined;
    if (input.securityDeposit !== undefined) {
        payload.securityDeposit = input.securityDeposit ?? undefined;
    }
    if (input.securityDepositMode !== undefined) {
        payload.securityDepositMode = input.securityDepositMode ?? undefined;
    }
    if (input.maintenanceInr !== undefined) {
        payload.maintenanceCharges = input.maintenanceInr ?? undefined;
    }
    if (input.commissionPercent !== undefined) {
        payload.commissionPercent = input.commissionPercent ?? undefined;
    }
    if (input.commissionAmount !== undefined) {
        payload.commissionAmount = input.commissionAmount ?? undefined;
    }
    if (input.furnishing != null) payload.furnishingStatus = input.furnishing || undefined;
    if (input.bathrooms !== undefined) payload.bathrooms = input.bathrooms ?? undefined;
    if (input.balconies !== undefined) payload.balconyCount = input.balconies ?? undefined;
    if (input.floorNumber !== undefined) payload.floorNumber = input.floorNumber ?? undefined;
    if (input.totalFloors !== undefined) payload.totalFloors = input.totalFloors ?? undefined;
    if (input.facing !== undefined) payload.facingDirection = input.facing ?? undefined;
    if (input.parking != null) payload.parkingSpaces = parkingToSpaces(input.parking);
    if (input.availableFrom !== undefined) payload.availableFrom = input.availableFrom || undefined;
    if (input.amenities != null) payload.amenities = input.amenities;
    if (input.nearbyPlaces != null) payload.nearbyPlaces = input.nearbyPlaces;
    if (input.suitableFor != null) payload.suitableFor = input.suitableFor;
    if (input.cabins !== undefined) payload.cabins = input.cabins ?? undefined;
    if (input.meetingRooms !== undefined) {
        payload.meetingRooms = input.meetingRooms ?? undefined;
    }
    if (input.workstations !== undefined) {
        payload.workstations = input.workstations ?? undefined;
    }
    if (input.ceilingHeightFt !== undefined) {
        payload.ceilingHeightFt = input.ceilingHeightFt ?? undefined;
    }
    if (input.videoUrl != null) payload.videoUrl = input.videoUrl.trim();
    if (input.virtualTourUrl != null) payload.virtualTourUrl = input.virtualTourUrl.trim();
    if (input.exclusiveOwnerId !== undefined) {
        payload.exclusiveOwnerId = input.exclusiveOwnerId || undefined;
    }
    if (input.publish != null) {
        payload.publishStatus = input.publish ? "published" : "draft";
    } else if (input.status === "published" || input.status === "draft") {
        payload.publishStatus = input.status;
    } else if (input.status === "unpublished") {
        payload.publishStatus = "draft";
    }

    if (input.description != null) {
        payload.description = input.description.trim() || undefined;
    }

    return payload;
}

/**
 * The `photoOrder` an update sends so the server saves photos in the form's
 * order (cover first): kept URLs as they are, new files as `new:<n>` in upload
 * order. Undefined when the server's own order (kept photos as stored, new
 * files last) already matches, or when the new files cannot be matched up.
 */
export function photoOrderForUpdate(
    nextPhotos: string[],
    existingPhotos: string[],
    newFileCount: number,
): string[] | undefined {
    let nextNew = 0;
    const order = nextPhotos.map((src) =>
        existingPhotos.includes(src) ? src : `new:${nextNew++}`,
    );
    if (nextNew !== newFileCount) return undefined;
    const serverDefault = [
        ...existingPhotos.filter((src) => nextPhotos.includes(src)),
        ...Array.from({ length: newFileCount }, (_, index) => `new:${index}`),
    ];
    const matchesDefault =
        order.length === serverDefault.length &&
        order.every((entry, index) => entry === serverDefault[index]);
    return matchesDefault ? undefined : order;
}

/** Best-effort: turn public/static photo URLs into uploadable files. */
export async function urlsToPhotoFiles(urls: string[]): Promise<File[]> {
    const files: File[] = [];
    for (const [index, url] of urls.entries()) {
        if (!url || url.startsWith("blob:")) continue;
        try {
            const response = await fetch(url);
            if (!response.ok) continue;
            const blob = await response.blob();
            const extension = blob.type.includes("png") ? "png" : "jpg";
            files.push(
                new File([blob], `photo-${index + 1}.${extension}`, {
                    type: blob.type || "image/jpeg",
                }),
            );
        } catch {
            // Skip unreadable assets; listing can still save without them.
        }
    }
    return files;
}
