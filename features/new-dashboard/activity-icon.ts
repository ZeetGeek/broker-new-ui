import { NOTIFICATION_CATEGORY_STYLE } from "@/lib/notifications/category-style";

import {
    Activity,
    type AppIcon,
    Building2,
    CalendarCheck,
    Handshake,
    UserRound,
    UserRoundPlus,
    Users,
} from "@/components/shared/icons";

/** Icons for the activity categories the backend writes. */
const ICONS: Record<string, AppIcon> = {
    calendar: CalendarCheck,
    clients: UserRoundPlus,
    properties: Building2,
    representation: Handshake,
    team: Users,
    profile: UserRound,
};

export function activityIcon(category: string | undefined): AppIcon {
    return (category && ICONS[category]) || Activity;
}

const CATEGORY_STYLE: Record<string, (typeof NOTIFICATION_CATEGORY_STYLE)["visits"]> = {
    calendar: NOTIFICATION_CATEGORY_STYLE.visits,
    clients: {
        label: "Clients",
        dotClassName: "bg-rose-400",
        iconClassName: "bg-rose-100! text-rose-700! dark:bg-rose-950! dark:text-rose-300!",
    },
    properties: {
        label: "Listings",
        dotClassName: "bg-orange-400",
        iconClassName: "bg-orange-100! text-orange-800! dark:bg-orange-950! dark:text-orange-300!",
    },
    tasks: NOTIFICATION_CATEGORY_STYLE.tasks,
    representation: NOTIFICATION_CATEGORY_STYLE.requests,
    profile: {
        label: "Profile",
        dotClassName: "bg-teal-400",
        iconClassName: "bg-teal-100! text-teal-700! dark:bg-teal-950! dark:text-teal-300!",
    },
};

export function activityCategoryStyle(category: string | undefined) {
    return (category && CATEGORY_STYLE[category]) || NOTIFICATION_CATEGORY_STYLE.updates;
}
