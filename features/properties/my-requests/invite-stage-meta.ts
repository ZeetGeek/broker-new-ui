import {
    type AppIcon,
    Ban,
    CircleCheck,
    CircleX,
    Clock,
    Hourglass,
} from "@/components/shared/icons";

import type { InviteStage } from "@/features/properties/my-requests/invite-types";

export type InviteStageMeta = {
    label: string;
    hint: string;
    icon: AppIcon;
    badgeVariant: "brand" | "urgent" | "danger" | "neutral" | "outline";
};

export const INVITE_STAGE_META: Record<InviteStage, InviteStageMeta> = {
    pending: {
        label: "Waiting for you",
        hint: "An owner invited you to sell this property. Accept or decline.",
        icon: Hourglass,
        badgeVariant: "urgent",
    },
    accepted: {
        label: "Representing",
        hint: "You represent this property. You can now show it to clients.",
        icon: CircleCheck,
        badgeVariant: "brand",
    },
    declined: {
        label: "Declined",
        hint: "You declined this invitation. The owner may invite another broker.",
        icon: CircleX,
        badgeVariant: "neutral",
    },
    expired: {
        label: "Expired",
        hint: "You didn't reply in time, so the invitation expired.",
        icon: Clock,
        badgeVariant: "outline",
    },
    ended: {
        label: "Representation cancelled",
        hint: "You no longer represent this property. Its open deals were closed as lost.",
        icon: Ban,
        badgeVariant: "neutral",
    },
};

export const INVITE_STAGE_ORDER: InviteStage[] = [
    "pending",
    "accepted",
    "declined",
    "expired",
    "ended",
];
