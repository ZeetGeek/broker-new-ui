import {
    BROKER_CONTACTS_HREF,
    BROKER_EARNINGS_HREF,
    BROKER_MY_DEALS_HREF,
    BROKER_OWNER_LISTINGS_HREF,
    BROKER_PIPELINE_HREF,
    BROKER_YOUR_LISTINGS_HREF,
} from "@/lib/routes/broker";
import {
    OWNER_BROKERS_HREF,
    OWNER_LEADS_HREF,
    OWNER_OVERVIEW_HREF,
    OWNER_PROPERTIES_HREF,
    OWNER_REQUESTS_HREF,
    OWNER_VISITS_HREF,
} from "@/lib/routes/owner";
import type { ShortcutId } from "@/lib/shortcuts";

import { FEATURE_PLATFORM_OWNER } from "@/config/index";

export type NavItem = {
    label: string;
    href: string;
    /** Shorter label for the mobile bottom nav. Falls back to `label`. */
    mobileLabel?: string;
    /** When set, the nav link shows a tooltip naming this shortcut. */
    shortcutId?: ShortcutId;
    /** Additional path prefixes that should mark this nav item active. */
    activePrefixes?: string[];
};

export const OWNER_NAV_ITEMS: NavItem[] = [
    { label: "Overview", href: OWNER_OVERVIEW_HREF, mobileLabel: "Home" },
    {
        label: "My properties",
        href: OWNER_PROPERTIES_HREF,
        mobileLabel: "Properties",
        activePrefixes: ["/owner/properties"],
    },
    {
        label: "Browse brokers",
        href: OWNER_BROKERS_HREF,
        mobileLabel: "Brokers",
        activePrefixes: ["/owner/brokers"],
    },
    {
        label: "Requests",
        href: OWNER_REQUESTS_HREF,
        activePrefixes: ["/owner/requests"],
    },
    { label: "Visits", href: OWNER_VISITS_HREF },
    { label: "Leads", href: OWNER_LEADS_HREF, mobileLabel: "Offers" },
];

const BROKER_MARKETPLACE_NAV_ITEMS: NavItem[] = [
    {
        label: "Marketplace",
        mobileLabel: "Marketplace",
        href: BROKER_OWNER_LISTINGS_HREF,
        shortcutId: "owner_listings",
        activePrefixes: ["/broker/browse-properties", "/broker/owner-listings", "/broker/owners"],
    },
    {
        // Covers both directions — requests the broker sent and invites owners
        // sent them. "Requests" only named half the page.
        label: "Requests & invitations",
        mobileLabel: "Requests",
        href: BROKER_MY_DEALS_HREF,
        shortcutId: "my_deals",
        activePrefixes: ["/broker/requests"],
    },
];

/**
 * Ordered by how often a broker opens each page in a working day.
 * Phone primary tabs use `BROKER_MOBILE_PRIMARY_HREFS` (around the center +).
 * Compact desktop nav shows the first 3 — everything after goes under "More".
 */
export const BROKER_NAV_ITEMS: NavItem[] = [
    { label: "Dashboard", mobileLabel: "Home", href: "/broker/dashboard", shortcutId: "dashboard" },
    { label: "Contacts", href: BROKER_CONTACTS_HREF, shortcutId: "contacts" },
    {
        label: "My listings",
        mobileLabel: "My listings",
        href: BROKER_YOUR_LISTINGS_HREF,
        shortcutId: "your_listings",
        activePrefixes: ["/broker/my-properties", "/broker/properties"],
    },
    { label: "Pipeline", href: BROKER_PIPELINE_HREF, shortcutId: "pipeline" },
    { label: "Visits", href: "/broker/visits", shortcutId: "visits" },
    ...(FEATURE_PLATFORM_OWNER ? BROKER_MARKETPLACE_NAV_ITEMS : []),
    { label: "Tasks", href: "/broker/tasks", shortcutId: "tasks" },
    { label: "Earnings", href: BROKER_EARNINGS_HREF, shortcutId: "earnings" },
];

/**
 * Phone bottom tabs around the center + FAB: two left, one right.
 * Remaining `BROKER_NAV_ITEMS` land under More.
 */
export const BROKER_MOBILE_PRIMARY_HREFS = [
    "/broker/dashboard",
    BROKER_CONTACTS_HREF,
    BROKER_PIPELINE_HREF,
] as const;

/**
 * Owner phone tabs around the center + FAB: Home · Properties · Requests.
 * Remaining `OWNER_NAV_ITEMS` land under More.
 */
export const OWNER_MOBILE_PRIMARY_HREFS = [
    OWNER_OVERVIEW_HREF,
    OWNER_PROPERTIES_HREF,
    OWNER_REQUESTS_HREF,
] as const;
