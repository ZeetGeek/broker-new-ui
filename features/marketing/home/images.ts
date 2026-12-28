/**
 * Landing artwork slots. Each slot starts with `src: null` and renders a
 * fallback until the artwork is added under `public/landing/art/`.
 *
 * Photos: WebP, about 2400px wide, under 250 KB.
 * Illustrations: flat, built from the design system, 4:3, SVG or WebP.
 */
export type ArtSlot = {
    src: string | null;
    alt: string;
    /** What the slot is waiting for: a still image or a motion video. */
    kind: "image" | "video";
    /** Short name shown on the placeholder badge, so the asset list is easy to follow. */
    label: string;
};

export const LANDING_ART = {
    hero: {
        src: null,
        alt: "A broker checks her phone outside a home at golden hour",
        kind: "video",
        label: "Hero background",
    },
    closing: {
        src: null,
        alt: "House keys handed over at a front door",
        kind: "image",
        label: "Closing photo",
    },
    tryCta: {
        src: null,
        alt: "",
        kind: "image",
        label: "Try CTA photo",
    },
    slipChats: { src: null, alt: "", kind: "image", label: "Slip 1 · Number lost in chats" },
    slipDoubleBooked: { src: null, alt: "", kind: "image", label: "Slip 2 · Double-booked visits" },
    slipShared: { src: null, alt: "", kind: "image", label: "Slip 3 · Client goes to owner" },
    slipOwnerCalls: { src: null, alt: "", kind: "image", label: "Slip 4 · Owner asks for news" },
    slipFollowUp: { src: null, alt: "", kind: "image", label: "Slip 5 · Forgotten call back" },
    slipEarnings: { src: null, alt: "", kind: "image", label: "Slip 6 · Unsure what you earned" },
    dayListings: { src: null, alt: "", kind: "video", label: "01 · Listings" },
    dayClients: { src: null, alt: "", kind: "video", label: "02 · Clients and owners" },
    dayVisits: { src: null, alt: "", kind: "video", label: "03 · Site visits" },
    dayDeals: { src: null, alt: "", kind: "video", label: "04 · Deals" },
    dayTasks: { src: null, alt: "", kind: "video", label: "05 · Tasks" },
    dayEarnings: { src: null, alt: "", kind: "video", label: "06 · Earnings" },
} satisfies Record<string, ArtSlot>;

/** Shown until the generated photos arrive. */
export const PHOTO_FALLBACK = {
    closing: "/properties/1.jpg",
    tryCta: "/properties/2.jpg",
};
