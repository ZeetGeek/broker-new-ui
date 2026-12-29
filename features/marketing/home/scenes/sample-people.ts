/**
 * Photos for the made-up people in the landing scenes. Demo faces only: never use
 * them as customers, reviews or testimonials. Files are 128px WebP in /public.
 */
// One person per scene, so no face or name repeats down the page.
const PHOTOS: Record<string, string> = {
    // Listings
    "Aisha K.": "/avatars/people/aisha.webp",
    // Clients and owners
    "Priya S.": "/avatars/people/priya.webp",
    "Sam Carter": "/avatars/people/sam.webp",
    // Viewings
    "Daniel R.": "/avatars/people/daniel.webp",
    // Deals
    "Rohan M.": "/avatars/people/rohan.webp",
    "Emma Clarke": "/avatars/people/emma.webp",
    // Older scenes, not on the page
    Daniel: "/avatars/people/daniel.webp",
    "Rohan (buyer)": "/avatars/people/rohan.webp",
    Maria: "/avatars/people/maria.webp",
};

/** The photo for a sample person, or nothing (the generated avatar shows instead). */
export function samplePhoto(name: string): string | undefined {
    return PHOTOS[name];
}
