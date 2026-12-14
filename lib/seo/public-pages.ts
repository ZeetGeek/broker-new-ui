/** Only pages explicitly approved for search belong in this catalog. */
export const PUBLIC_PAGES = {
    home: {
        path: "/",
        title: "Real Estate CRM for Brokers",
        description:
            "Manage property listings, client records, site visits and deals from your phone with a real estate CRM built for brokers.",
    },
} as const satisfies Record<string, { path: `/${string}`; title: string; description: string }>;

export const SITE_LANGUAGE = "en";
export const SOCIAL_IMAGE_PATH = "/social-card";
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const SITEMAP_PATH = "/sitemap.xml";
