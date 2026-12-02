import type { NotificationTab } from "./classify";

export const NOTIFICATION_CATEGORY_STYLE = {
    requests: {
        label: "Requests",
        dotClassName: "bg-violet-400",
        iconClassName: "bg-violet-100! text-violet-700! dark:bg-violet-950! dark:text-violet-300!",
    },
    visits: {
        label: "Visits",
        dotClassName: "bg-sky-400",
        iconClassName: "bg-sky-100! text-sky-700! dark:bg-sky-950! dark:text-sky-300!",
    },
    tasks: {
        label: "Tasks",
        dotClassName: "bg-amber-400",
        iconClassName: "bg-amber-100! text-amber-800! dark:bg-amber-950! dark:text-amber-300!",
    },
    updates: {
        label: "Other updates",
        dotClassName: "bg-stone-400",
        iconClassName: "bg-stone-100! text-stone-600! dark:bg-stone-800! dark:text-stone-300!",
    },
} satisfies Record<
    Exclude<NotificationTab, "all">,
    { label: string; dotClassName: string; iconClassName: string }
>;
