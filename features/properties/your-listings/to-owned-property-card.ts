import { formatPlaceName } from "@/lib/format/owner-listings-labels";
import { PROPERTY_TYPE_LABELS } from "@/lib/validation/property";

import type { OwnedPropertyCardListing } from "@/components/shared/property-card";

import type { MyListingItem } from "@/features/properties/your-listings/types";

export function toOwnedPropertyCardListing(
    item: MyListingItem,
    /** Lead with the rent on sale + rent listings when the list is about rent. */
    options: { leadPrice?: "sale" | "rent" } = {},
): OwnedPropertyCardListing {
    const isRent =
        item.transactionType === "rent" ||
        (item.transactionType === "both" && item.saleAmountInr == null);
    const amountInr = isRent
        ? (item.rentAmountInr ?? item.saleAmountInr ?? 0)
        : (item.saleAmountInr ?? item.rentAmountInr ?? 0);
    const locality = formatPlaceName(item.locality);
    const city = formatPlaceName(item.city);
    const place = [locality, city].filter(Boolean).join(", ");
    const propertyType = item.subtype?.trim() || item.propertyType;
    const typeLabel =
        item.propertyTypeLabel || PROPERTY_TYPE_LABELS[item.propertyType] || "Property";
    // Saved titles already name the place ("Shop in Baner, Pune"); never append it again.
    const title = item.title?.trim() || (place ? `${typeLabel} in ${place}` : typeLabel);

    return {
        id: item.id,
        title,
        configLabel: item.configLabel,
        propertyTypeLabel: propertyType,
        areaSqft: item.areaSqft,
        amountInr,
        isRent,
        imageSrc: item.imageSrc,
        imageSrcs: item.imageSrcs,
        photoCount: item.photoCount,
        isNew: false,
        locality,
        city,
        bhk: item.bhk,
        bathrooms: item.bathrooms ?? null,
        status: item.status,
        isSold: Boolean(item.isSold),
        inboundRequestCount: item.inboundRequestCount,
        listedDaysAgo: item.listedDaysAgo,
        saleAmountInr: item.saleAmountInr,
        rentAmountInr: item.rentAmountInr,
        leadPrice: options.leadPrice,
        commissionPercent: item.commissionPercent,
        commissionAmount: item.commissionAmount,
        ownerId: item.ownerId,
        ownerName: item.ownerName,
        isOwnerDeleted: item.isOwnerDeleted,
        ownerAvatarUrl: item.ownerAvatarUrl,
        ownerPhoneDigits: item.ownerPhoneDigits,
        visibility: item.visibility,
        attachedClients: item.attachedClients ?? [],
        soldToClients: item.soldToClients ?? [],
    };
}
