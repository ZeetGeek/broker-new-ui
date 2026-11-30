import type { AppIcon } from "@/components/shared/icons";
import { Ban, CircleCheck, CircleX, Hourglass, Lock } from "@/components/shared/icons";

import type { RequestStage } from "@/features/properties/my-requests/types";

export type RequestStageMeta = {
    /** Owner-facing plain language — never the internal term. */
    label: string;
    /** One line explaining what the broker should expect next. */
    hint: string;
    icon: AppIcon;
    badgeVariant: "brand" | "urgent" | "danger" | "neutral" | "outline";
    /** Text tone class for icons rendered outside a badge. */
    toneClass: string;
};

export const REQUEST_STAGE_META: Record<RequestStage, RequestStageMeta> = {
    pending: {
        label: "Waiting for reply",
        hint: "You sent a request for this property. The owner hasn't replied yet.",
        icon: Hourglass,
        badgeVariant: "outline",
        toneClass: "text-ink-muted",
    },
    approved: {
        label: "Representing",
        hint: "The owner approved your request. You represent this property and can show it to clients.",
        icon: CircleCheck,
        badgeVariant: "brand",
        toneClass: "text-success",
    },
    declined: {
        label: "Request rejected",
        hint: "The owner rejected your request. You can ask again if you have attempts left.",
        icon: CircleX,
        badgeVariant: "danger",
        toneClass: "text-danger",
    },
    locked: {
        label: "No more attempts",
        hint: "You've used all your attempts for this property. The owner can still invite you.",
        icon: Lock,
        badgeVariant: "neutral",
        toneClass: "text-ink-muted",
    },
    cancelled: {
        label: "Withdrawn",
        hint: "You withdrew this request. You can ask again if you have attempts left.",
        icon: Ban,
        badgeVariant: "outline",
        toneClass: "text-ink-muted",
    },
    ended: {
        label: "Representation cancelled",
        hint: "You no longer represent this property. Its open deals were closed as lost.",
        icon: Ban,
        badgeVariant: "neutral",
        toneClass: "text-ink-muted",
    },
};

export const REQUEST_STAGE_ORDER: RequestStage[] = [
    "pending",
    "approved",
    "declined",
    "cancelled",
    "locked",
    "ended",
];

/** Status chip on a cancelled card — who ended it. */
export function endedStageLabel(endedBy: "owner" | "broker" | undefined): string {
    if (endedBy === "owner") return "Cancelled by owner";
    if (endedBy === "broker") return "You stopped selling";
    return "Representation cancelled";
}
