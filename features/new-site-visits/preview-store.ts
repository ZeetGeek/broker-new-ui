import type { PropertyFilterRecord } from "@/lib/properties/list-criteria";
import { DEMO_LISTINGS, demoConfigLabel, type DemoListing } from "@/lib/testing/demo/listings";
import { DEMO_CLIENTS, type DemoClient, demoOwner } from "@/lib/testing/demo/people";
import { categoryForPropertyType } from "@/lib/validation/property";

// Sample clients and properties for the Tasks design preview only. Visits now
// read real data from the slots API and no longer use these records. Both
// lists come from the demo account in `lib/testing/demo/`, so a task links to
// the same client and listing the rest of the sample data shows.

const KIND_LABELS: Record<DemoClient["propertyKind"], string> = {
    apartment: "flat",
    villa: "villa",
    plot: "Plot",
    shop: "Shop",
    office: "Office",
    any: "home",
};

function requirement(client: DemoClient): string {
    const kind = KIND_LABELS[client.propertyKind];
    const what = client.bhk ? `${client.bhk} BHK ${kind}` : kind;
    const where = client.preferredLocalities[0];
    return where ? `${what} in ${where}` : what;
}

export const PREVIEW_CLIENTS = DEMO_CLIENTS.map((client) => ({
    id: client.id,
    name: client.name,
    type: client.lookingFor === "rent" ? "Tenant" : "Buyer",
    requirement: requirement(client),
    phoneDigits: client.phoneDigits,
}));

export type PreviewProperty = PropertyFilterRecord & {
    id: string;
    title: string;
    configLabel: string;
    locality: string;
    city: string;
    address: string;
    imageUrl?: string;
    imageUrls?: string[];
    owner?: { name: string; imageUrl?: string };
};

function previewProperty(listing: DemoListing): PreviewProperty {
    const owner = demoOwner(listing.ownerId);
    return {
        id: listing.id,
        imageUrl: listing.photos[0],
        imageUrls: listing.photos.slice(0, 3),
        title: listing.title,
        configLabel: demoConfigLabel(listing),
        category: categoryForPropertyType(listing.propertyType),
        subtype: listing.subtype ?? listing.propertyType,
        ...(listing.bhk > 0 ? { bhk: listing.bhk } : {}),
        locality: listing.locality,
        city: listing.city,
        address: listing.address,
        owner: { name: owner.name, imageUrl: owner.avatarUrl },
    };
}

/** Listings a task can point at: the ones still in the inventory, not sold or deleted. */
export const PREVIEW_PROPERTIES: PreviewProperty[] = DEMO_LISTINGS.filter(
    (listing) => listing.soldDaysAgo == null && listing.deletedDaysAgo == null,
).map(previewProperty);
