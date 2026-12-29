import { DEFAULT_CURRENCY } from "@/lib/format/currency";
import { formatPrice } from "@/lib/format/price";

import { daysAgo, hoursAgo } from "./time";

/**
 * The demo broker's bell: reminders for today's diary and task list, then a
 * few older notices that were already read. Each one points at a record in the
 * demo account (a visit, a task, a deal).
 */
export type DemoNotification = {
    id: string;
    type: "visit_reminder" | "task_reminder" | "offer_accepted" | "deal_closed" | "visit_cancelled";
    referenceType: "visit" | "task" | "lead";
    title: string;
    body: string;
    href: string;
    createdAt: string;
    isRead: boolean;
};

const price = (amountInr: number) => formatPrice(amountInr, DEFAULT_CURRENCY);

export const DEMO_NOTIFICATIONS: DemoNotification[] = [
    {
        id: "nt_001",
        type: "visit_reminder",
        referenceType: "visit",
        title: "Visit today at 6:00 PM",
        body: "Daniel Rodrigues · Coral Bay 4 BHK villa, Juhu",
        href: "/broker/visits",
        createdAt: hoursAgo(0.5),
        isRead: false,
    },
    {
        id: "nt_002",
        type: "task_reminder",
        referenceType: "task",
        title: "Task due today",
        body: "Call Emma about the counter offer · Skyline Tower 3 BHK flat",
        href: "/broker/tasks",
        createdAt: hoursAgo(1.25),
        isRead: false,
    },
    {
        id: "nt_003",
        type: "visit_reminder",
        referenceType: "visit",
        title: "Add how the visit went",
        body: "Priya Sharma · Maple Row 3 BHK row house · yesterday at 6:30 PM",
        href: "/broker/visits",
        createdAt: hoursAgo(3),
        isRead: false,
    },
    {
        id: "nt_004",
        type: "task_reminder",
        referenceType: "task",
        title: "Task overdue",
        body: "Send the share certificate to Daniel · due yesterday",
        href: "/broker/tasks",
        createdAt: hoursAgo(15),
        isRead: false,
    },
    {
        id: "nt_005",
        type: "offer_accepted",
        referenceType: "lead",
        title: "Offer accepted",
        body: `Sofia Pereira · Park Street shop · ${price(2_28_00_000)}`,
        href: "/broker/pipeline",
        createdAt: hoursAgo(20),
        isRead: true,
    },
    {
        id: "nt_006",
        type: "visit_cancelled",
        referenceType: "visit",
        title: "Visit cancelled",
        body: "Maria Fernandes · Palm Grove 2 BHK flat · book a new slot",
        href: "/broker/visits",
        createdAt: daysAgo(1, 3),
        isRead: true,
    },
    {
        id: "nt_007",
        type: "task_reminder",
        referenceType: "task",
        title: "Task due today",
        body: "Share the Lake Homes inventory list with Chen",
        href: "/broker/tasks",
        createdAt: daysAgo(1, 6),
        isRead: true,
    },
    {
        id: "nt_008",
        type: "deal_closed",
        referenceType: "lead",
        title: "Deal closed",
        body: `Sunil Rao · Garden Court 2 BHK flat · ${price(1_82_00_000)}`,
        href: "/broker/pipeline",
        createdAt: daysAgo(9),
        isRead: true,
    },
];
