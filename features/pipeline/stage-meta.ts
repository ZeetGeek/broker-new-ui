import type { AppIcon } from "@/components/shared/icons";
import {
    CalendarCheck,
    CircleCheck,
    Handshake,
    LostIcon,
    PhoneCall,
    Sparkles,
} from "@/components/shared/icons";

import type {
    DealItem,
    DealLostReason,
    DealOutcome,
    DealStage,
    DealStatus,
} from "@/features/pipeline/types";

export type StageMeta = {
    /** Plain language, sentence case. Never the internal key. */
    label: string;
    /** One line saying what this stage means and what comes next. */
    hint: string;
    /** Empty column / tab copy: how a deal arrives here. No full stop. */
    emptyHint: string;
    icon: AppIcon;
    /**
     * The stage token that fills the column dot and progress bar. One
     * Tailwind hue per stage, pipeline-only — see docs/DESIGN.md §1.3.
     */
    dotClass: string;
    /** Verb for the button that advances a deal into this stage. */
    advanceLabel: string;
    /**
     * Column-header pill: the stage's soft fill carrying its solid tone as
     * text. One hue per stage so the four columns are told apart at a
     * glance — see docs/DESIGN.md §1.3.
     */
    pillClass: string;
    /**
     * The whole board column: a wash of the stage's soft token plus a solid
     * border in that same token. The border carries the separation, which
     * lets the fill stay light enough that the white cards on top of it are
     * still the thing the eye lands on.
     */
    columnClass: string;
    /**
     * The stage name above a column's total, as an eyebrow in the stage's own
     * solid tone. `pillClass` still backs the compact pill used in menus and
     * on the mobile stage tabs.
     */
    labelClass: string;
    /** Ink class for the pinned dashed SVG border (`text-stage-N`). */
    pinnedBorderClass: string;
    /** Pin badge fill/ink when the deal is pinned in this stage. */
    pinnedBadgeClass: string;
    /**
     * Empty-column icon tile in the stage tone. `!` because the shared
     * EmptyState CSS Module is unlayered and beats Tailwind utilities.
     */
    emptyIconClass: string;
};

export const DEAL_STAGE_META: Record<DealStage, StageMeta> = {
    new: {
        label: "New",
        hint: "You've matched this client to this property but haven't spoken to them about it yet.",
        emptyHint: "Deals start here when you attach a client to a property",
        icon: Sparkles,
        dotClass: "bg-stage-1",
        advanceLabel: "Move to new",
        pillClass: "bg-stage-1-soft text-stage-1",
        columnClass: "border-stage-1/30 bg-stage-1-soft/25",
        labelClass: "text-stage-1",
        pinnedBorderClass: "text-stage-1",
        pinnedBadgeClass: "border-stage-1/35 bg-surface text-stage-1",
        emptyIconClass:
            "size-10! rounded-full! border-stage-1/30! bg-stage-1-soft! text-stage-1! [&>svg]:size-5!",
    },
    contacted: {
        label: "Contacted",
        hint: "You've spoken to the client about this property. Next step: book a visit.",
        emptyHint: "Deals move here after you speak to the client",
        icon: PhoneCall,
        dotClass: "bg-stage-2",
        advanceLabel: "Mark contacted",
        pillClass: "bg-stage-2-soft text-stage-2",
        columnClass: "border-stage-2/30 bg-stage-2-soft/25",
        labelClass: "text-stage-2",
        pinnedBorderClass: "text-stage-2",
        pinnedBadgeClass: "border-stage-2/35 bg-surface text-stage-2",
        emptyIconClass:
            "size-10! rounded-full! border-stage-2/30! bg-stage-2-soft! text-stage-2! [&>svg]:size-5!",
    },
    visit: {
        label: "Site visit",
        hint: "A visit is booked or done. Next step: an offer from the client.",
        emptyHint: "Deals move here once a site visit is booked",
        icon: CalendarCheck,
        dotClass: "bg-stage-3",
        advanceLabel: "Book a visit",
        pillClass: "bg-stage-3-soft text-stage-3",
        columnClass: "border-stage-3/30 bg-stage-3-soft/25",
        labelClass: "text-stage-3",
        pinnedBorderClass: "text-stage-3",
        pinnedBadgeClass: "border-stage-3/35 bg-surface text-stage-3",
        emptyIconClass:
            "size-10! rounded-full! border-stage-3/30! bg-stage-3-soft! text-stage-3! [&>svg]:size-5!",
    },
    negotiation: {
        label: "Negotiation",
        hint: "The client has made an offer and you're agreeing on a price with the owner.",
        emptyHint: "Deals move here when the client makes an offer",
        icon: Handshake,
        dotClass: "bg-stage-4",
        advanceLabel: "Start negotiating",
        pillClass: "bg-stage-4-soft text-stage-4",
        columnClass: "border-stage-4/30 bg-stage-4-soft/25",
        labelClass: "text-stage-4",
        pinnedBorderClass: "text-stage-4",
        pinnedBadgeClass: "border-stage-4/35 bg-surface text-stage-4",
        emptyIconClass:
            "size-10! rounded-full! border-stage-4/30! bg-stage-4-soft! text-stage-4! [&>svg]:size-5!",
    },
};

export type OutcomeMeta = {
    label: string;
    hint: string;
    icon: AppIcon;
    badgeVariant: "brand" | "neutral";
    toneClass: string;
};

export const DEAL_OUTCOME_META: Record<DealOutcome, OutcomeMeta> = {
    closed: {
        label: "Closed",
        hint: "The client bought or rented this property. The deal is done.",
        icon: CircleCheck,
        badgeVariant: "brand",
        toneClass: "text-success",
    },
    lost: {
        label: "Lost",
        hint: "This client won't take this property.",
        icon: LostIcon,
        badgeVariant: "neutral",
        toneClass: "text-ink-muted",
    },
};

/** Why a deal was lost, in the words a broker would use out loud. */
export const DEAL_LOST_REASON_LABEL: Record<DealLostReason, string> = {
    price: "Couldn't agree on price",
    bought_elsewhere: "Bought somewhere else",
    not_responding: "Client stopped replying",
    changed_mind: "Client changed their mind",
};

/** Short line under each reason so the four never blur together. */
export const DEAL_LOST_REASON_DETAIL: Record<DealLostReason, string> = {
    price: "Client and owner couldn't agree on the amount",
    bought_elsewhere: "Client took another property",
    not_responding: "No reply to calls or messages",
    changed_mind: "Client is no longer looking",
};

/** Known API codes use plain-language labels; saved free text stays as supplied. */
export function lostReasonLabel(reason: string): string {
    // hasOwnProperty, not Object.hasOwn: the latter is missing on Android
    // WebView before Chrome 93, which our users still run.
    return Object.prototype.hasOwnProperty.call(DEAL_LOST_REASON_LABEL, reason)
        ? DEAL_LOST_REASON_LABEL[reason as DealLostReason]
        : reason;
}

export function isOutcome(status: DealStatus): status is DealOutcome {
    return status === "closed" || status === "lost";
}

type OfferStatus = NonNullable<DealItem["offerStatus"]>;

/** Offer status in plain words — never the raw API value. */
export const OFFER_STATUS_LABEL: Record<OfferStatus, string> = {
    pending: "Awaiting owner",
    accepted: "Accepted",
    rejected: "Declined",
};

/**
 * An offer already exists that a new amount would replace. The card menu and
 * the offer modal both read this, so they never disagree on the wording.
 */
export function isRevisingOffer(status: DealItem["offerStatus"]): boolean {
    return status === "pending" || status === "rejected";
}

/**
 * The owner has an offer to answer. The API only stores "pending" when the
 * owner must reply, and refuses a new offer until they do — so no offer
 * action is offered meanwhile.
 */
export function offerAwaitingOwner(deal: Pick<DealItem, "offerStatus">): boolean {
    return deal.offerStatus === "pending";
}
