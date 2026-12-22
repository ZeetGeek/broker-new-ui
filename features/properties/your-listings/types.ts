import type { PropertyType } from "@/lib/validation/property";

export type MyListingStatus = "draft" | "published" | "unpublished";

/** Inventory lifecycle is independent of deal outcomes. */
export type MyListingsStatusTab = "published" | "draft" | "sold" | "deleted";

/** Empty means the listing has no furnishing information yet. */
export type MyListingFurnishing = "" | "furnished" | "semi" | "unfurnished";

export type MyListingSecurityDepositMode = "amount" | "months_of_rent";

export type MyListingSort = "newest" | "price_asc" | "price_desc";

export type MyListingTransactionType = "sale" | "rent" | "both";

export type MyListingCategory =
    "residential" | "commercial" | "industrial" | "land" | "agricultural";

export type MyListingPropertyType =
    | "apartment"
    | "villa"
    | "independent_house"
    | "builder_floor"
    | "penthouse"
    | "farmhouse"
    | "flat"
    | "shop"
    | "office"
    | "showroom"
    | "warehouse"
    | "factory"
    | "plot"
    | "agricultural";

export type MyListingFacing =
    "north" | "east" | "south" | "west" | "north_east" | "north_west" | "south_east" | "south_west";

export type MyListingParking = "none" | "1" | "2" | "3plus";

/** Known amenity keys plus free-form custom labels. */
export type MyListingAmenity = string;

export type MyListingItem = {
    deletedAt?: string | null;
    id: string;
    title: string;
    configLabel: string;
    category: MyListingCategory;
    /** False only when the API omitted both category and subtype. */
    categoryProvided?: boolean;
    propertyType: MyListingPropertyType;
    /** API subtype as stored (e.g. `cold_storage`); null on older listings. */
    subtype?: string | null;
    propertyTypeLabel: string;
    bhk: number;
    /** Stored as a 1 RK (one room and kitchen), not a 1 BHK. */
    isOneRk?: boolean;
    locality: string;
    city: string;
    country?: string | null;
    state?: string | null;
    address: string;
    unitNumber?: string | null;
    streetOrRoad?: string | null;
    fullAddress?: string | null;
    pinCode: string;
    landmark: string;
    society: string;
    transactionType: MyListingTransactionType;
    saleAmountInr: number | null;
    rentAmountInr: number | null;
    areaSqft: number;
    carpetAreaSqft?: number | null;
    furnishing: MyListingFurnishing;
    furnishingLabel: string;
    bathrooms: number | null;
    balconies: number | null;
    floorNumber: number | null;
    totalFloors: number | null;
    propertyAge?: string | number | null;
    propertyCondition?: string | null;
    facing: MyListingFacing | null;
    parking: MyListingParking;
    /** Exact API count; null means it wasn't supplied. Legacy fixtures use parking. */
    parkingSpaces?: number | null;
    maintenanceInr: number | null;
    /** Sale commission percent (null when unset / rent-only). */
    commissionPercent: number | null;
    /** Rent commission fixed INR amount (null when unset / sale-only). */
    commissionAmount: number | null;
    /** Deposit value: INR when mode is amount, months when months_of_rent. */
    securityDeposit: number | null;
    securityDepositMode: MyListingSecurityDepositMode | null;
    description: string;
    amenities: MyListingAmenity[];
    nearbyPlaces: string[];
    suitableFor: string[];
    cabins: number | null;
    meetingRooms: number | null;
    workstations: number | null;
    ceilingHeightFt: number | null;
    videoUrl: string;
    virtualTourUrl: string;
    availableFrom: string | null;
    status: MyListingStatus;
    /** Owner marked it sold. Its deals are closed and it left the broker feed. */
    isSold?: boolean;
    soldAt?: string | null;
    soldReason?: string | null;
    inboundRequestCount: number;
    listedDaysAgo: number;
    photoCount: number;
    imageSrc: string;
    imageSrcs: string[];
    publishedAt?: string | null;
    createdAt: string;
    updatedAt: string;
    /** Contact linkage for broker-owned inventory. Legacy listings may not have it yet. */
    ownerId?: string | null;
    ownerOrigin?: "platform" | "custom" | null;
    ownerName?: string | null;
    /** The owner contact was deleted. Unsold listings then have no `ownerName`. */
    isOwnerDeleted?: boolean;
    /** Exclusive owner's contact photo. */
    ownerAvatarUrl?: string | null;
    /** Exclusive owner mobile digits for Call / WhatsApp on inventory cards. */
    ownerPhoneDigits?: string | null;
    /** Exclusive owner kind from the API (`individual` / `builder` / `company`). */
    ownerType?: string | null;
    exclusiveOwnerId?: string | null;
    visibility?: "private" | "marketplace";
    interestedBuyerIds?: string[];
    /** Buyers linked to this listing (for the avatar stack on the card). */
    attachedClients?: Array<{
        id: string;
        name: string;
        avatarUrl?: string;
        stage?: string | null;
    }>;
    /** Sold listings: the client(s) of the won deal. Read-only history. */
    soldToClients?: Array<{
        id: string;
        name: string;
        avatarUrl?: string;
    }>;
    /**
     * Set only on browse (owner listing) responses. Undefined on the caller's
     * own listing, which cannot be bookmarked — the detail page hides Save then.
     */
    isBookmarked?: boolean;
    /** The caller pinned this listing to the top of My listings (stored on the server). */
    isPinned?: boolean;
};

export type MyListingsFilters = {
    ownerId?: string;
    clientId?: string;
    propertyFilters?: import("@/lib/properties/list-criteria").PropertyListCriteria;
    q: string;
    type: "" | "sale" | "rent";
    /** Broad UI type (`office`) or exact subtype (`cold_storage`). */
    propertyType: PropertyType | "";
    bhk: string[];
    status: MyListingsStatusTab | "";
    sort: MyListingSort;
    page: number;
};

export type MyListingsResult = {
    clientsUnavailable?: boolean;
    items: MyListingItem[];
    total: number;
    page: number;
    totalPages: number;
};

export const DEFAULT_MY_LISTINGS_FILTERS: MyListingsFilters = {
    q: "",
    type: "",
    propertyType: "",
    bhk: [],
    status: "published",
    sort: "newest",
    page: 1,
};

export type BrokerRequestStatusFilter = "all" | "pending" | "approved" | "declined";

export type BrokerRequestRowType =
    "approved_untouched" | "approved" | "pending_stale" | "pending" | "declined";

export type BrokerRequestItem = {
    id: string;
    type: BrokerRequestRowType;
    propertyId: string;
    title: string;
    amountInr: number;
    isRent: boolean;
    /** Sale commission percent when the owner set one. */
    commissionPercent?: number | null;
    /** Fixed rent brokerage in INR when the owner set one. */
    commissionAmount?: number | null;
    note: string;
    action: { label: string; href: string; kind?: "remind" | "open" | "view" };
    /** Pending only — reminders already sent on this attempt. */
    reminderCount?: number;
    remindersRemaining?: number;
    canRemind?: boolean;
    approvedAt?: string;
    daysSince?: number;
    requestedAt?: string;
    daysWaiting?: number;
    ownerSeen?: boolean;
};

export type BrokerRequestsResult = {
    counts: { approved: number; pending: number; declined: number };
    quota: { limit: number; used: number; remaining: number; resetsOn: string };
    items: BrokerRequestItem[];
};

export type CreateMyListingInput = {
    transactionType: MyListingTransactionType;
    category: MyListingCategory;
    propertyType: MyListingPropertyType;
    /** Exact API subtype; wins over the one derived from `propertyType`. */
    subtype?: string;
    bhk: number;
    /** A 1 RK: saved as such instead of as a 1 BHK. */
    isOneRk?: boolean;
    title: string;
    locality: string;
    city: string;
    /** State / province name, as picked in the location step. */
    state?: string | null;
    address: string;
    pinCode: string;
    landmark: string;
    society: string;
    unitNumber?: string | null;
    /** Private to the holder; never part of the public `address`. */
    streetOrRoad?: string | null;
    /** Private to the holder; never part of the public `address`. */
    fullAddress?: string | null;
    saleAmountInr: number | null;
    rentAmountInr: number | null;
    areaSqft: number;
    carpetAreaSqft?: number | null;
    /** Whole years from the form; a saved listing may carry the API's text label. */
    propertyAge?: number | string | null;
    propertyCondition?: string | null;
    furnishing: MyListingFurnishing;
    imageSrcs: string[];
    /** Newly picked files (blob previews in imageSrcs). */
    photoFiles?: File[];
    bathrooms: number | null;
    balconies: number | null;
    floorNumber: number | null;
    totalFloors: number | null;
    facing: MyListingFacing | null;
    /** Null when the parking field was left empty: nothing is saved for it. */
    parking: MyListingParking | null;
    maintenanceInr: number | null;
    commissionPercent: number | null;
    commissionAmount: number | null;
    securityDeposit: number | null;
    securityDepositMode: MyListingSecurityDepositMode | null;
    availableFrom: string | null;
    description: string;
    amenities: MyListingAmenity[];
    nearbyPlaces: string[];
    suitableFor: string[];
    cabins: number | null;
    meetingRooms: number | null;
    workstations: number | null;
    ceilingHeightFt: number | null;
    videoUrl: string;
    virtualTourUrl: string;
    publish: boolean;
    /** Broker exclusive owner CRM contact attached to this listing. */
    exclusiveOwnerId?: string | null;
};

export type UpdateMyListingInput = Partial<CreateMyListingInput> & {
    status?: MyListingStatus;
};
