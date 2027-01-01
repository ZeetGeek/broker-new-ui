// Relative on purpose: next.config.ts loads this file (through ./policy), and the
// config loader does not resolve the "@/" alias. An "@/" import here breaks every build.
import { TRIAL_DAYS } from "../../config/pricing";

/**
 * Only pages explicitly approved for search belong in this catalog.
 *
 * Copy here must stay true: there is no free plan, only a free trial of
 * `TRIAL_DAYS` followed by a paid plan (`config/pricing.ts`).
 */
export const PUBLIC_PAGES = {
    home: {
        path: "/",
        title: "Real Estate CRM for Brokers, Built for Your Phone",
        description: `The CRM for independent property brokers. Listings, clients, site visits, deals and commission in one app on your phone. ${TRIAL_DAYS} days free, no card.`,
    },
    terms: {
        path: "/terms",
        title: "Terms of Service",
        description:
            "The terms for using the real estate CRM: your plan, your account, the data you add, shared listing links and closing your account.",
    },
    privacy: {
        path: "/privacy",
        title: "Privacy Policy",
        description:
            "What the real estate CRM collects, how it is used and shared, how long it is kept, and the choices you have.",
    },
} as const satisfies Record<string, { path: `/${string}`; title: string; description: string }>;

export const SITE_LANGUAGE = "en";
export const SOCIAL_IMAGE_PATH = "/social-card";
export const SOCIAL_IMAGE_HEADLINE = ["Real estate CRM", "for brokers"] as const;
export const SOCIAL_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const SITEMAP_PATH = "/sitemap.xml";
/** Square logo for structured data. Search engines need at least 112 × 112. */
export const LOGO_IMAGE_PATH = "/logo/ogently-apple-touch.png";
