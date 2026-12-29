/**
 * Sample listings for the landing scenes. Each scene shows a different property,
 * named after its photo, so nothing repeats down the page. Demo data only.
 * Photos are small WebP cut from the originals in /public/property.
 */
export const SAMPLE_PROPERTIES = {
    /** Listings scene: the cover of a new listing. A bright city flat. */
    listing: {
        name: "Palm Grove flat",
        detail: "2 bed · 1,150 sq ft",
        photo: "/property/web/01-modern-apartment-living-room.webp",
    },
    /** Clients scene: the listing linked to the owner, who is a builder. */
    ownerListing: {
        name: "Maple Row townhouse",
        photo: "/property/web/11-row-house-townhouse.webp",
    },
    /** Viewings scene: the property being booked. */
    viewing: {
        name: "Coral Bay villa",
        photo: "/property/web/02-villa-front-exterior.webp",
    },
    /** Deals scene: the deal that moves through the stages. */
    deal: {
        name: "Skyline Tower flat",
        photo: "/property/web/06-high-rise-apartment-building.webp",
    },
} as const;

/** The other deals resting on the board in the Deals scene. */
export const OTHER_DEAL_NAMES = ["Riverside farmhouse", "Park Street shop"] as const;
