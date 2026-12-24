/**
 * Landing artwork slots. Each slot starts with `src: null` and renders a
 * fallback until the generated image is added under `public/landing/art/`.
 * Prompts for every slot live in `docs/landing-image-prompts.md`.
 *
 * Photos: WebP, about 2400px wide, under 250 KB.
 * 3D objects: WebP with transparency, 1200×1200, under 120 KB.
 */
export type ArtSlot = { src: string | null; alt: string };

export const LANDING_ART = {
    hero: { src: null, alt: "A broker checks her phone outside a home at golden hour" },
    closing: { src: null, alt: "House keys handed over at a front door" },
    slipChats: { src: null, alt: "" },
    slipDoubleBooked: { src: null, alt: "" },
    slipShared: { src: null, alt: "" },
    slipOwnerCalls: { src: null, alt: "" },
    dayListings: { src: null, alt: "" },
    dayClients: { src: null, alt: "" },
    dayVisits: { src: null, alt: "" },
    dayDeals: { src: null, alt: "" },
    dayTasks: { src: null, alt: "" },
    dayEarnings: { src: null, alt: "" },
} satisfies Record<string, ArtSlot>;

/** Shown until the generated photos arrive. */
export const PHOTO_FALLBACK = {
    closing: "/properties/1.jpg",
};
