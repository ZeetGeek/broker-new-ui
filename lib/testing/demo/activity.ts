import { DEFAULT_CURRENCY } from "@/lib/format/currency";
import { formatPrice, formatRent } from "@/lib/format/price";

import { daysAgo, hoursAgo } from "./time";

/**
 * What the demo broker did lately, newest first: the "Recent updates" feed on
 * the dashboard and its full page. Every line matches a record in the demo
 * account (a visit in the diary, an offer on a deal, a task that was ticked).
 */
export type DemoActivity = {
    id: string;
    /** Picks the icon and colour, as the API's activity categories do. */
    category: "calendar" | "clients" | "properties" | "tasks";
    action: string;
    entityType: "visit" | "client" | "lead" | "property" | "task";
    title: string;
    detail: string;
    occurredAt: string;
    href: string;
};

/** The demo account is billed in India, whatever the viewer's own currency is. */
const price = (amountInr: number) => formatPrice(amountInr, DEFAULT_CURRENCY);
const rent = (amountInr: number) => formatRent(amountInr, DEFAULT_CURRENCY);

const VISITS = "/broker/visits";
const PIPELINE = "/broker/pipeline";
const CONTACTS = "/broker/contacts";
const LISTINGS = "/broker/my-listings";
const TASKS = "/broker/tasks";

export const DEMO_ACTIVITY: DemoActivity[] = [
    {
        id: "act_001",
        category: "tasks",
        action: "completed",
        entityType: "task",
        title: "Task completed",
        detail: "Send Palm Grove directions to Aisha",
        occurredAt: hoursAgo(1.5),
        href: TASKS,
    },
    {
        id: "act_002",
        category: "tasks",
        action: "completed",
        entityType: "task",
        title: "Task completed",
        detail: "Confirm the visit with Mei",
        occurredAt: hoursAgo(2.5),
        href: TASKS,
    },
    {
        id: "act_003",
        category: "clients",
        action: "lead_added",
        entityType: "lead",
        title: "Client linked to a listing",
        detail: "Imran Sayed · Orchid Heights 4 BHK duplex",
        occurredAt: hoursAgo(3),
        href: PIPELINE,
    },
    {
        id: "act_004",
        category: "clients",
        action: "created",
        entityType: "client",
        title: "Client added",
        detail: "Neha Kapoor · Tenant · Powai",
        occurredAt: hoursAgo(5),
        href: CONTACTS,
    },
    {
        id: "act_005",
        category: "properties",
        action: "updated",
        entityType: "property",
        title: "Listing updated",
        detail: "Orchid Heights 4 BHK duplex · new photos saved",
        occurredAt: hoursAgo(9),
        href: LISTINGS,
    },
    {
        id: "act_006",
        category: "clients",
        action: "offer_accepted",
        entityType: "lead",
        title: "Offer accepted",
        detail: `Sofia Pereira · Park Street shop · ${price(2_28_00_000)}`,
        occurredAt: hoursAgo(20),
        href: PIPELINE,
    },
    {
        id: "act_007",
        category: "calendar",
        action: "booked",
        entityType: "visit",
        title: "Visit booked",
        detail: "Rohan Malhotra · Skyline Tower 3 BHK flat",
        occurredAt: daysAgo(1, 1),
        href: VISITS,
    },
    {
        id: "act_008",
        category: "calendar",
        action: "cancelled",
        entityType: "visit",
        title: "Visit cancelled",
        detail: "Maria Fernandes · Palm Grove 2 BHK flat",
        occurredAt: daysAgo(1, 3),
        href: VISITS,
    },
    {
        id: "act_009",
        category: "properties",
        action: "draft_saved",
        entityType: "property",
        title: "Draft saved",
        detail: "Harbour View 2 BHK flat · Versova",
        occurredAt: daysAgo(1, 5),
        href: LISTINGS,
    },
    {
        id: "act_010",
        category: "clients",
        action: "offer_made",
        entityType: "lead",
        title: "Offer made",
        detail: `Chen Wei · Lake Homes 3 BHK flat · ${rent(1_30_000)}`,
        occurredAt: daysAgo(2),
        href: PIPELINE,
    },
    {
        id: "act_011",
        category: "calendar",
        action: "not_attended",
        entityType: "visit",
        title: "Visit marked as not attended",
        detail: "Karan Bhatia · Sunset Heights 4 BHK penthouse",
        occurredAt: daysAgo(2, 2),
        href: VISITS,
    },
    {
        id: "act_012",
        category: "calendar",
        action: "attended",
        entityType: "visit",
        title: "Visit marked as attended",
        detail: "Chen Wei · Lake Homes 3 BHK flat",
        occurredAt: daysAgo(3),
        href: VISITS,
    },
    {
        id: "act_013",
        category: "clients",
        action: "offer_made",
        entityType: "lead",
        title: "Offer made",
        detail: `Rohan Malhotra · Skyline Tower 3 BHK flat · ${price(4_62_00_000)}`,
        occurredAt: daysAgo(3, 4),
        href: PIPELINE,
    },
    {
        id: "act_014",
        category: "properties",
        action: "published",
        entityType: "property",
        title: "Listing published",
        detail: "Orchid Heights 4 BHK duplex · Andheri West",
        occurredAt: daysAgo(6),
        href: LISTINGS,
    },
    {
        id: "act_015",
        category: "clients",
        action: "lost",
        entityType: "lead",
        title: "Deal lost",
        detail: "Tanvi Joshi · Lakeview Residency 2 BHK flat · rent above budget",
        occurredAt: daysAgo(6, 3),
        href: PIPELINE,
    },
    {
        id: "act_016",
        category: "clients",
        action: "closed",
        entityType: "lead",
        title: "Deal closed",
        detail: `Sunil Rao · Garden Court 2 BHK flat · ${price(1_82_00_000)}`,
        occurredAt: daysAgo(9),
        href: PIPELINE,
    },
    {
        id: "act_017",
        category: "properties",
        action: "sold",
        entityType: "property",
        title: "Listing marked as sold",
        detail: "Garden Court 2 BHK flat · Andheri West",
        occurredAt: daysAgo(9, 1),
        href: LISTINGS,
    },
    {
        id: "act_018",
        category: "clients",
        action: "contact_added",
        entityType: "client",
        title: "Owner added",
        detail: "Rahul Khanna · Khar West",
        occurredAt: daysAgo(12),
        href: CONTACTS,
    },
];
