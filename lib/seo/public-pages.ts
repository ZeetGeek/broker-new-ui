/** Only pages explicitly approved for search belong in this catalog. */
export const PUBLIC_PAGES = {
    home: {
        path: "/",
        title: "Real Estate CRM for Agents and Brokers",
        description:
            "A free CRM for real estate agents and brokers. Add listings, keep each client on one card, book viewings and follow every deal to closing, right from your phone.",
    },
} as const satisfies Record<string, { path: `/${string}`; title: string; description: string }>;

export const SITE_LANGUAGE = "en";
export const SOCIAL_IMAGE_PATH = "/social-card";
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const SITEMAP_PATH = "/sitemap.xml";
