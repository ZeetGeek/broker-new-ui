import { propertiesApi, type PropertyListing } from "@/lib/api/properties";
import { type RepresentationItem, representativeApi } from "@/lib/api/representative";
import { collectPropertyPages } from "@/lib/properties/list-criteria";

import { FEATURE_PLATFORM_OWNER } from "@/config";

export type AttachableProperty = {
    id: string;
    title: string;
    city: string;
    isRent: boolean;
    amountInr: number;
    commissionPercent: number | null;
    commissionAmount: number | null;
    isDraft?: boolean;
    /** Cover photo (first listing photo), when the property has one. */
    imageUrl?: string;
    /** Listing type (`PROPERTY_TYPES` value), for placeholder art. */
    propertyType?: string | null;
};

function toNumber(value: string | number | null | undefined): number {
    const number = Number(value);
    return Number.isFinite(number) ? number : 0;
}

function mapListing(item: PropertyListing): AttachableProperty {
    const rent = toNumber(item.monthlyRent);
    const sale = toNumber(item.salePrice);
    const isRent =
        item.transactionType === "rent" ||
        (item.transactionType !== "sale" && rent > 0 && sale <= 0);
    return {
        id: item.id,
        title:
            item.title?.trim() ||
            [item.address, item.city].filter(Boolean).join(", ") ||
            "Property",
        city: item.city?.trim() || "",
        isRent,
        amountInr: isRent ? rent : sale,
        commissionPercent: toNumber(item.commissionPercent) || null,
        commissionAmount: toNumber(item.commissionAmount) || null,
        isDraft: item.isDraft === true || item.publishStatus === "draft",
        imageUrl: item.photos?.find((photo) => photo?.trim()) || undefined,
        propertyType: item.subtype || item.propertyType || null,
    };
}

function mapRepresentation(item: RepresentationItem): AttachableProperty {
    return mapListing({
        id: item.propertyId,
        title: item.propertyTitle,
        city: item.propertyCity,
        address: item.propertyAddress,
        transactionType: item.propertyTransactionType,
        salePrice: item.propertySalePrice,
        monthlyRent: item.propertyMonthlyRent,
        commissionPercent: item.propertyCommissionPercent,
        commissionAmount: item.propertyCommissionAmount,
        photos: item.propertyPhotos,
        propertyType: item.propertyType,
        subtype: item.propertySubtype,
    });
}

/** The listing has an owner the broker can call (not removed, not in Deleted). */
function hasOwner(item: PropertyListing): boolean {
    if (item.ownerDeleted) return false;
    return Boolean(item.exclusiveOwnerId ?? item.exclusiveOwner?.id);
}

/**
 * Properties a client can be linked to from the client side: published,
 * not sold, not unavailable, and with an owner to call. A listing whose owner
 * was removed (or is in Deleted) has no owner until one is attached again, so
 * it is left out. Drafts are linked from the property form (attach clients
 * before publishing), not from here.
 */
export async function listAttachableProperties(
    signal?: AbortSignal,
    ownerEnabled = FEATURE_PLATFORM_OWNER,
): Promise<AttachableProperty[]> {
    const [inventory, representations] = await Promise.all([
        collectPropertyPages((page) =>
            propertiesApi.list(
                { page, limit: 100, excludeSold: true, publishStatus: "published" },
                signal,
            ),
        ),
        ownerEnabled ? representativeApi.brokerList("accepted") : Promise.resolve([]),
    ]);
    const own = inventory
        .filter(
            (item) =>
                item.id &&
                item.status !== "sold" &&
                item.status !== "unavailable" &&
                hasOwner(item),
        )
        .map(mapListing)
        .filter((item) => !item.isDraft);
    const represented = representations.filter((item) => item.propertyId).map(mapRepresentation);
    // Inventory wins if an API response happens to contain the same property twice.
    return [...new Map([...represented, ...own].map((item) => [item.id, item])).values()];
}
