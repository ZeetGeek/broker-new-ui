import { cache } from "react";

import type { PublicPropertyListing } from "@/lib/api/properties";

import { API_URL } from "@/config";
import { mapPropertyListingToMyItem } from "@/features/properties/your-listings/map-my-listing";

const UNAVAILABLE_STATUSES = [400, 401, 403, 404, 410];

export const getSharedProperty = cache(async (id: string) => {
    if (!/^[a-zA-Z0-9_-]{1,200}$/.test(id)) return null;

    // Fetch exclusively from the anonymous sharing endpoint. No viewer credentials
    // or persistent cache, so revoking access takes effect on the next request.
    const response = await fetch(`${API_URL}/properties/public/${encodeURIComponent(id)}`, {
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(8000),
    });
    if (UNAVAILABLE_STATUSES.includes(response.status)) return null;
    if (!response.ok) throw new Error(`Shared property API returned ${response.status}`);

    const listing: PublicPropertyListing = await response.json();
    if (
        !listing?.id ||
        listing.deletedAt ||
        listing.isDraft ||
        listing.status === "unavailable" ||
        (listing.publishStatus && listing.publishStatus !== "published")
    ) {
        return null;
    }

    // The API's address field stores the locality. If a payload duplicates
    // exact address data there, fall back to its city.
    const locality = listing.address?.trim();
    const exactAddress = [
        listing.fullAddress,
        listing.street,
        listing.streetOrRoad,
        listing.society,
        listing.projectOrSociety,
        listing.unitNumber,
    ];
    const item = mapPropertyListingToMyItem({
        ...listing,
        address: exactAddress.some((part) => part && part.trim() === locality) ? null : locality,
    });
    return {
        listingTitle: listing.title?.trim(),
        item: {
            ...item,
            address: "",
            fullAddress: null,
            streetOrRoad: null,
            unitNumber: null,
            pinCode: "",
            landmark: "",
            society: "",
            commissionPercent: null,
            commissionAmount: null,
            soldReason: null,
            exclusiveOwnerId: null,
            ownerName: null,
            ownerAvatarUrl: null,
            ownerPhoneDigits: null,
            ownerType: null,
            ownerOrigin: null,
            ownerId: null,
            isBookmarked: undefined,
            isPinned: undefined,
        },
        currency: listing.currency,
        sold: Boolean(listing.isSold || item.isSold),
        listedBy: listing.listedBy && {
            type: listing.listedBy.type,
            name: listing.listedBy.name,
            avatarUrl: listing.listedBy.avatarUrl,
        },
    };
});

export type SharedProperty = NonNullable<Awaited<ReturnType<typeof getSharedProperty>>>;

export function sharedPropertyLocation({
    locality,
    city,
    country,
}: SharedProperty["item"]): string {
    return [...new Set([locality, city, country].filter(Boolean))].join(", ");
}
