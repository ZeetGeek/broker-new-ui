/**
 * Where the landing page's account actions go. One place, so every "create
 * account" button lands on the same sign-up. Phase 1: brokers only.
 */
export const BROKER_SIGNUP_HREF = "/register?portal=broker";
export const LOGIN_HREF = "/login";

/**
 * The sections the header bar and the footer link to, in page order. `wideOnly`
 * links show in the bar from `lg` up, where there is room; the footer lists all.
 */
export const SECTION_LINKS: { label: string; id: string; wideOnly?: boolean }[] = [
    { label: "Features", id: "features" },
    { label: "Private sharing", id: "privacy", wideOnly: true },
    { label: "Why switch", id: "compare", wideOnly: true },
    { label: "How to start", id: "how" },
    { label: "Pricing", id: "pricing" },
    { label: "Questions", id: "faq" },
];
