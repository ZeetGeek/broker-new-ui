"use client";

import type { CSSProperties } from "react";

import { addCollection, Icon } from "@iconify/react/offline";

import { formatAreaSqft } from "@/lib/format/area";
import { offersRent, offersSale } from "@/lib/format/listing-availability";
import { formatPersonName } from "@/lib/format/person-name";
import { formatWhatsAppUrl, hasDialablePhone } from "@/lib/format/phone";
import { formatPrice, formatRent } from "@/lib/format/price";
import type { PropertyBrokersSummary } from "@/lib/format/property-brokers";
import { formatPropertyCardName } from "@/lib/format/property-card-name";
import { formatRepresentationExpiry, formatRepresentedSince } from "@/lib/format/representation";
import { getPropertyPlaceholderSrc } from "@/lib/media/property-placeholder";
import { ATTACH_OWNER_FIRST_MESSAGE } from "@/lib/properties/attach-rules";
import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { AttachedClientsSummary } from "@/components/shared/attached-clients-summary";
import {
    AttachedBrokersRow,
    AttachedBuyersRow,
    InvitedBrokersRow,
} from "@/components/shared/attached-people-row";
import { CardLink } from "@/components/shared/card-link";
import { ClientPipelineInfo } from "@/components/shared/client-pipeline-info";
import { ContactName } from "@/components/shared/contact-name";
import { DeletedTag } from "@/components/shared/deleted-tag";
import { HoverScaleLayer, HoverScaleRoot } from "@/components/shared/hover-scale-media";
import { IconButton } from "@/components/shared/icon-button";
import {
    Calendar,
    Camera,
    Check,
    CircleCheck,
    Clock,
    MapPin,
    Pin,
    PinOff,
    RotateCcw,
    Send,
    Trash2,
    UserPlus,
    Users,
    WhatsAppIcon,
    X,
} from "@/components/shared/icons";
import {
    OVERLAY_GLASS_BUTTON_CLASS,
    OVERLAY_ICON_BUTTON_CLASS,
    OVERLAY_ICON_BUTTON_COLORS,
    OverlayCard,
    OverlayCardActions,
    OverlayCardSummary,
    OverlayPersonAttachLine,
    OverlayPersonLine,
} from "@/components/shared/overlay-card";
import { PhoneNumber } from "@/components/shared/phone-number";
import {
    type CommissionAudience,
    ListingAskPrices,
    PriceWithCommission,
} from "@/components/shared/price-with-commission";
import { PropertyCardMenu } from "@/components/shared/property-card-menu";
import { PropertyOwnerContactActions } from "@/components/shared/property-owner-contact-actions";
import { PropertyPlaceholderImage } from "@/components/shared/property-placeholder-image";
import { PropertyTitleLink } from "@/components/shared/property-title-link";
import tablerMenuIcons from "@/components/shared/tabler-menu.json";
import { UserAvatar } from "@/components/shared/user-avatar";
import { WorkflowLink as Link } from "@/components/shared/workflow-link";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

import { REPRESENTATION_REMINDER_LIMIT } from "@/config/constants";

import styles from "./property-card.module.css";

addCollection(tablerMenuIcons as Parameters<typeof addCollection>[0]);

const PROPERTY_CARD_PHOTO_CLASS = "relative shrink-0 overflow-hidden bg-surface-muted h-40 w-full";

const BROWSE_ASK_LABEL = "Ask to sell";
const BROWSE_ASK_PENDING_LABEL = "Sending…";
const BROWSE_REPRESENTING_LABEL = "You're representing";
const BROWSE_INVITE_ACCEPT_LABEL = "Accept";
const BROWSE_INVITE_ACCEPTING_LABEL = "Accepting…";
const BROWSE_INVITE_DECLINE_LABEL = "Decline";
const BROWSE_INVITE_DECLINING_LABEL = "Declining…";

const BROWSE_STATUS = {
    waiting: "Waiting for the owner",
    invited: "Owner invited you",
    representing: "You can work this listing",
} as const;

const BROWSE_REQUEST_TOOLTIP = {
    idle: "Ask the owner for permission to sell this property",
    pending: "Sending your request…",
    remind: "Send the owner a reminder about your request",
    remindersUsed: "You already used both reminders for this request",
    withdraw: "Cancel this request. You can ask again later.",
    representing: "The owner already approved you for this listing",
    inviteAccept: "Accept the invite to get the owner's number",
    inviteDecline: "Decline this invite. The owner can invite another broker.",
} as const;

const BROWSE_WITHDRAW_LABEL = "Cancel request";
const BROWSE_WITHDRAWING_LABEL = "Cancelling…";
function BrowseActionHint({ children }: { children: string }) {
    return (
        <p className="body-xs text-center font-medium tracking-wide text-ink-muted">{children}</p>
    );
}

function BrowseRequestAction({
    hasRequested,
    isRepresenting,
    isInvitePending,
    isRequestPending,
    isCancelPending = false,
    isRemindPending = false,
    inviteActionPending,
    onRequest,
    onCancelRequest,
    onAcceptInvite,
    onCancelInvite,
    tone = "light",
}: {
    hasRequested: boolean;
    isRepresenting?: boolean;
    isInvitePending?: boolean;
    isRequestPending: boolean;
    isCancelPending?: boolean;
    isRemindPending?: boolean;
    inviteActionPending?: "accept" | "cancel";
    onRequest?: () => void;
    onCancelRequest?: () => void;
    onAcceptInvite?: () => void;
    onCancelInvite?: () => void;
    /** `overlay` = white listing-card panel; `light` = list-row chrome. */
    tone?: "light" | "overlay";
}) {
    const canWithdraw = Boolean(hasRequested && onCancelRequest);
    const waitingBusy = isCancelPending || isRemindPending;
    const canRespondToInvite = Boolean(isInvitePending && onAcceptInvite && onCancelInvite);
    const inviteBusy = Boolean(inviteActionPending);
    const outlineClass =
        tone === "overlay"
            ? OVERLAY_GLASS_BUTTON_CLASS
            : "border-2 border-border-warm bg-surface text-ink hover:border-ink/25 hover:bg-surface-muted";
    const representingClass = cn(
        `
          body-sm flex items-center justify-center gap-2 rounded-control px-4 font-semibold
          block-control-lg inline-full
        `,
        tone === "overlay"
            ? "border-2 border-brand/25 bg-brand-soft text-brand-text"
            : "border-2 border-brand bg-brand-soft text-brand-text",
    );

    if (isRepresenting) {
        return (
            <div className="flex flex-col gap-1.5 inline-full">
                <BrowseActionHint>{BROWSE_STATUS.representing}</BrowseActionHint>
                <div role="status" className={representingClass}>
                    <CircleCheck
                        aria-hidden
                        className="shrink-0 block-4 inline-4"
                        strokeWidth={2}
                    />
                    {BROWSE_REPRESENTING_LABEL}
                </div>
            </div>
        );
    }

    if (canRespondToInvite) {
        return (
            <TooltipProvider>
                <div className="flex flex-col gap-1.5 inline-full">
                    <BrowseActionHint>{BROWSE_STATUS.invited}</BrowseActionHint>
                    <div className="flex gap-2">
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <span className="inline-flex flex-1 min-inline-0">
                                        <Button
                                            type="button"
                                            size="md"
                                            variant="outline"
                                            className={cn("inline-full", outlineClass)}
                                            disabled={inviteBusy}
                                            loading={inviteActionPending === "cancel"}
                                            onClick={onCancelInvite}
                                        >
                                            {inviteActionPending === "cancel" ? (
                                                BROWSE_INVITE_DECLINING_LABEL
                                            ) : (
                                                <>
                                                    <X
                                                        aria-hidden
                                                        className="block-4 inline-4"
                                                        strokeWidth={2}
                                                    />
                                                    {BROWSE_INVITE_DECLINE_LABEL}
                                                </>
                                            )}
                                        </Button>
                                    </span>
                                }
                            />
                            <TooltipContent side="top" className="text-center max-inline-xs">
                                {BROWSE_REQUEST_TOOLTIP.inviteDecline}
                            </TooltipContent>
                        </Tooltip>
                        <Tooltip>
                            <TooltipTrigger
                                render={
                                    <span className="inline-flex flex-1 min-inline-0">
                                        <Button
                                            type="button"
                                            size="md"
                                            variant="accent"
                                            className="inline-full"
                                            disabled={inviteBusy}
                                            loading={inviteActionPending === "accept"}
                                            onClick={onAcceptInvite}
                                        >
                                            {inviteActionPending === "accept" ? (
                                                BROWSE_INVITE_ACCEPTING_LABEL
                                            ) : (
                                                <>
                                                    <Check
                                                        aria-hidden
                                                        className="block-4 inline-4"
                                                        strokeWidth={2}
                                                    />
                                                    {BROWSE_INVITE_ACCEPT_LABEL}
                                                </>
                                            )}
                                        </Button>
                                    </span>
                                }
                            />
                            <TooltipContent side="top" className="text-center max-inline-xs">
                                {BROWSE_REQUEST_TOOLTIP.inviteAccept}
                            </TooltipContent>
                        </Tooltip>
                    </div>
                </div>
            </TooltipProvider>
        );
    }

    if (canWithdraw) {
        // Remind lives in the photo ⋯ menu under Chat here.
        return (
            <TooltipProvider>
                <div className="flex flex-col gap-1.5 inline-full">
                    <BrowseActionHint>{BROWSE_STATUS.waiting}</BrowseActionHint>
                    <Tooltip>
                        <TooltipTrigger
                            render={
                                <span className="inline-flex inline-full">
                                    <Button
                                        type="button"
                                        size="md"
                                        variant="outline"
                                        className={cn("inline-full", outlineClass)}
                                        disabled={waitingBusy}
                                        loading={isCancelPending}
                                        onClick={onCancelRequest}
                                    >
                                        {isCancelPending ? (
                                            BROWSE_WITHDRAWING_LABEL
                                        ) : (
                                            <>
                                                <Icon
                                                    icon="tabler:x"
                                                    width={16}
                                                    height={16}
                                                    className="shrink-0 block-4 inline-4"
                                                    aria-hidden
                                                />
                                                {BROWSE_WITHDRAW_LABEL}
                                            </>
                                        )}
                                    </Button>
                                </span>
                            }
                        />
                        <TooltipContent side="top" className="text-center max-inline-xs">
                            {BROWSE_REQUEST_TOOLTIP.withdraw}
                        </TooltipContent>
                    </Tooltip>
                </div>
            </TooltipProvider>
        );
    }

    if (!onRequest) return null;

    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger
                    render={
                        <span className="inline-flex inline-full">
                            <Button
                                type="button"
                                size="md"
                                variant="accent"
                                className="inline-full"
                                disabled={isRequestPending}
                                loading={isRequestPending}
                                onClick={onRequest}
                            >
                                {isRequestPending ? (
                                    BROWSE_ASK_PENDING_LABEL
                                ) : (
                                    <>
                                        <Send
                                            aria-hidden
                                            className="block-4 inline-4"
                                            strokeWidth={1.75}
                                        />
                                        {BROWSE_ASK_LABEL}
                                    </>
                                )}
                            </Button>
                        </span>
                    }
                />
                <TooltipContent side="top" className="text-center max-inline-xs">
                    {isRequestPending
                        ? BROWSE_REQUEST_TOOLTIP.pending
                        : BROWSE_REQUEST_TOOLTIP.idle}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
}

export type PropertyCardOwner = {
    id?: string;
    name: string;
    avatarUrl?: string;
    phoneDigits?: string;
    /** Where the owner is based, e.g. "Andheri West, Mumbai". Hidden when absent. */
    locationLabel?: string;
    /** Broker-facing owner profile. Name becomes a link when set. */
    profileHref?: string;
};

type PropertyCardBase = {
    id: string;
    configLabel: string;
    propertyTypeLabel: string;
    areaSqft: number;
    /** Bedrooms / BHK. 0 when not applicable (e.g. shop, office). */
    bhk?: number;
    /** Bathrooms. Null/0 when unset or not applicable. */
    bathrooms?: number | null;
    amountInr: number;
    isRent: boolean;
    imageSrc?: string | null;
    /** Gallery for browse card carousel. Falls back to `[imageSrc]` when absent. */
    imageSrcs?: string[];
    photoCount: number;
    isNew?: boolean;
    owner: PropertyCardOwner;
};

export type BrowsePropertyCardListing = PropertyCardBase & {
    title: string;
    locality: string;
    city: string;
    bhk: number;
    brokerSlotsOpen: number;
    brokerSlotsTotal: number;
    commissionPercent: number;
    /** Fixed rent brokerage in INR. 0 when unset. */
    commissionAmount: number;
    hasRequested: boolean;
    isRepresenting?: boolean;
    isInvitePending?: boolean;
    pendingRepresentationId?: string;
    pendingInvitationId?: string;
    saleAmountInr: number | null;
    rentAmountInr: number | null;
};

export type RepresentedPropertyCardListing = PropertyCardBase & {
    fullAddress: string;
    representedSince: Date;
    representationEndsAt: Date;
    sharedBrokerCount: number;
    visitsBookedCount: number;
    clientsMatchedCount: number;
    commissionPercent?: number | null;
    commissionAmount?: number | null;
};

export type OwnedPropertyCardStatus = "draft" | "published" | "unpublished";

export type OwnedPropertyCardListing = Omit<PropertyCardBase, "owner"> & {
    title: string;
    locality: string;
    city: string;
    bhk: number;
    bathrooms?: number | null;
    status: OwnedPropertyCardStatus;
    /** Owner marked it sold — shows a Sold chip and hides selling actions. */
    isSold?: boolean;
    inboundRequestCount: number;
    listedDaysAgo: number;
    saleAmountInr: number | null;
    rentAmountInr: number | null;
    /** For a sale + rent listing, which ask leads the card. Defaults to sale. */
    leadPrice?: "sale" | "rent";
    /** Sale commission percent. Null or 0 when the owner left it blank. */
    commissionPercent?: number | null;
    /** Fixed rent brokerage in INR. Null or 0 when unset. */
    commissionAmount?: number | null;
    ownerId?: string | null;
    ownerName?: string | null;
    /** The owner contact was deleted. Unsold listings then have no `ownerName`. */
    isOwnerDeleted?: boolean;
    /** Owner's contact photo, when one was added. */
    ownerAvatarUrl?: string | null;
    /** Exclusive owner mobile — enables WhatsApp / Call on the card footer. */
    ownerPhoneDigits?: string | null;
    visibility?: "private" | "marketplace";
    /** Buyers linked to this listing — shown as the Requests & Invitations avatar stack. */
    attachedClients?: Array<{
        id: string;
        name: string;
        avatarUrl?: string;
        stage?: string | null;
    }>;
    /** Sold listings: who it was sold to. Shown view-only, never managed here. */
    soldToClients?: Array<{
        id: string;
        name: string;
        avatarUrl?: string;
    }>;
};

export type PropertyCardProps = {
    className?: string;
    detailsHref: string;
    priority?: boolean;
    imageSizes?: string;
    onRequest?: () => void;
    /** Withdraw a pending broker request — ⋯ menu while waiting. */
    onCancelRequest?: () => void;
    /** Remind the owner on a pending request. */
    onRemind?: () => void;
    /** When false, reminder stays visible but disabled. */
    canRemind?: boolean;
    /** Reminders already sent on this pending request. */
    remindersUsed?: number;
    /** Max reminders for this request. Defaults to REPRESENTATION_REMINDER_LIMIT. */
    remindersLimit?: number;
    /** Open chat with the owner — ⋯ menu once a request is sent. */
    onChat?: () => void;
    /** Open request timeline — ⋯ menu once a request is sent. */
    onOpenTimeline?: () => void;
    isRequestPending?: boolean;
    /** Cancel button loading — do not share with remind. */
    isCancelPending?: boolean;
    /** Remind button loading — do not share with cancel. */
    isRemindPending?: boolean;
    onAcceptInvite?: () => void;
    onCancelInvite?: () => void;
    inviteActionPending?: "accept" | "cancel";
    onShare?: () => void;
    onOpenCrm?: () => void;
    crmHref?: string;
    editHref?: string;
    /** Owned cards: open the edit form in a modal instead of following editHref. */
    onEdit?: () => void;
    /** Owned cards: open the buyer picker for this listing. */
    onAddBuyer?: () => void;
    /** Owned cards: attach an exclusive owner CRM contact. */
    onAttachOwner?: () => void;
    /** Owner cards: invite a broker to this specific property. */
    onInviteBroker?: () => void;
    /** Hide redundant status when the inventory tab already identifies it. */
    showStatus?: boolean;
    /** Inventory owner attachment styled like the contact property link row. */
    ownerRowStyle?: "inline" | "linked";
    brokerSummary?: PropertyBrokersSummary;
    brokerSummaryState?: "loading" | "error" | "ready";
    /** Owned cards: open lead analytics for this listing. */
    onAnalytics?: () => void;
    /** Owned cards: ask to delete this listing (caller shows confirm). */
    onDelete?: () => void;
    /**
     * Owned cards in the Deleted tab. Shows a Deleted status, no menu or attach
     * actions, and a Restore / Delete permanently footer instead of contact buttons.
     */
    deleted?: {
        onRestore: () => void;
        onDeletePermanently: () => void;
        /** Restore request in flight for this card. */
        isRestoring?: boolean;
        /** Another restore / delete is running: keep both buttons disabled. */
        disabled?: boolean;
    };
    /** Saved (bookmarked) state. The Save button shows only when `onToggleSave` is set. */
    isSaved?: boolean;
    onToggleSave?: () => void;
    /** Owned inventory: keep this property ahead of unpinned listings. */
    isPinned?: boolean;
    clientsUnavailable?: boolean;
    clientsLoading?: boolean;
    onTogglePin?: () => void;
    /** Browse grid cards: listed this week in the broker's service areas — highlighted card. */
    isNewInYourArea?: boolean;
    /**
     * Who is reading the price. Brokers see "You get". Owners see "Broker gets".
     * Browse cards are always the broker marketplace.
     */
    audience?: CommissionAudience;
} & (
    | { variant: "browse"; listing: BrowsePropertyCardListing }
    | { variant: "represented"; listing: RepresentedPropertyCardListing }
    | { variant: "owned"; listing: OwnedPropertyCardListing }
);

/** Grid browse card: clear photo on top, essentials in a solid panel below. */
function BrowseOverlayPropertyCard({
    listing,
    detailsHref,
    priority = false,
    imageSizes = "(max-width: 768px) 100vw, 50vw",
    onRequest,
    onCancelRequest,
    onRemind,
    canRemind = true,
    remindersUsed = 0,
    remindersLimit = REPRESENTATION_REMINDER_LIMIT,
    onChat,
    onOpenTimeline,
    isRequestPending = false,
    isCancelPending = false,
    isRemindPending = false,
    onAcceptInvite,
    onCancelInvite,
    inviteActionPending,
    isSaved = false,
    onToggleSave,
    isNewInYourArea = false,
    className,
}: Extract<PropertyCardProps, { variant: "browse" }>) {
    const isRentOnly = offersRent(listing) && !offersSale(listing);
    const priceLabel = isRentOnly
        ? formatRent(listing.rentAmountInr ?? 0)
        : formatPrice(listing.saleAmountInr ?? 0);
    const headline =
        formatPropertyCardName(listing.propertyTypeLabel, listing.areaSqft, {
            bhk: listing.bhk,
            bathrooms: listing.bathrooms,
        }) || listing.title;

    return (
        <OverlayCard
            href={detailsHref}
            imageSrc={listing.imageSrc ?? listing.imageSrcs?.[0]}
            images={listing.imageSrcs}
            imageAlt={listing.title}
            imageSizes={imageSizes}
            propertyType={listing.propertyTypeLabel}
            priority={priority}
            sweep={listing.isNew}
            className={className}
            chips={
                <>
                    {offersSale(listing) ? (
                        <Badge color="emerald" blur="dark">
                            For sale
                        </Badge>
                    ) : null}
                    {offersRent(listing) ? (
                        <Badge color="orange" blur="dark">
                            For rent
                        </Badge>
                    ) : null}
                    {listing.isNew ? (
                        <Badge color="lime" blur="dark" pulse={isNewInYourArea}>
                            New
                        </Badge>
                    ) : null}
                </>
            }
            actions={
                <PropertyCardMenu
                    listing={{
                        id: listing.id,
                        title: listing.title,
                        locality: listing.locality,
                        city: listing.city,
                        priceLabel,
                        imageSrc: listing.imageSrc ?? listing.imageSrcs?.[0] ?? null,
                        configLabel: listing.configLabel,
                        propertyTypeLabel: listing.propertyTypeLabel,
                        areaSqft: listing.areaSqft,
                        bhk: listing.bhk,
                        listingKind: isRentOnly ? "rent" : "sale",
                    }}
                    isSaved={isSaved}
                    onToggleSave={onToggleSave}
                    contact={
                        listing.hasRequested && onChat
                            ? { name: listing.owner.name, onMessage: onChat }
                            : undefined
                    }
                    onRemind={listing.hasRequested ? onRemind : undefined}
                    canRemind={canRemind}
                    remindersUsed={remindersUsed}
                    remindersLimit={remindersLimit}
                    onOpenTimeline={listing.hasRequested ? onOpenTimeline : undefined}
                />
            }
        >
            <div className="flex flex-1 flex-col gap-3.5 min-inline-0">
                <OverlayCardSummary
                    href={detailsHref}
                    price={<ListingAskPrices listing={listing} />}
                    headline={headline}
                    locationLabel={[listing.locality, listing.city].filter(Boolean).join(", ")}
                />

                <OverlayPersonLine
                    label="Owner"
                    name={listing.owner.name}
                    contactId={listing.owner.id}
                    contactType="owner"
                    href={listing.owner.profileHref}
                    avatarUrl={listing.owner.avatarUrl}
                />
            </div>

            <OverlayCardActions>
                <BrowseRequestAction
                    tone="overlay"
                    hasRequested={listing.hasRequested}
                    isRepresenting={listing.isRepresenting}
                    isInvitePending={listing.isInvitePending}
                    isRequestPending={isRequestPending}
                    isCancelPending={isCancelPending}
                    isRemindPending={isRemindPending}
                    inviteActionPending={inviteActionPending}
                    onRequest={onRequest}
                    onCancelRequest={onCancelRequest}
                    onAcceptInvite={onAcceptInvite}
                    onCancelInvite={onCancelInvite}
                />
            </OverlayCardActions>
        </OverlayCard>
    );
}

function BrowsePropertyCard(props: Extract<PropertyCardProps, { variant: "browse" }>) {
    return <BrowseOverlayPropertyCard {...props} />;
}

function TransactionBadge({ isRent }: { isRent: boolean }) {
    return <Badge color={isRent ? "orange" : "emerald"}>{isRent ? "For rent" : "For sale"}</Badge>;
}

function PropertyCardPhoto({
    listing,
    priority,
    imageSizes,
}: {
    listing: PropertyCardBase;
    priority: boolean;
    imageSizes: string;
}) {
    const alt = `${listing.configLabel} ${listing.propertyTypeLabel}`;

    return (
        <HoverScaleRoot className={PROPERTY_CARD_PHOTO_CLASS}>
            {listing.imageSrc ? (
                <HoverScaleLayer className="absolute inset-0">
                    <AppImage
                        src={listing.imageSrc}
                        alt={alt}
                        fill
                        sizes={imageSizes}
                        priority={priority}
                        className="object-cover"
                        fallbackSrc={getPropertyPlaceholderSrc(listing.propertyTypeLabel)}
                    />
                </HoverScaleLayer>
            ) : (
                <PropertyPlaceholderImage
                    sizes={imageSizes}
                    propertyType={listing.propertyTypeLabel}
                    alt={`${alt}, no photos yet`}
                    priority={priority}
                />
            )}

            <div className="absolute inset-0 flex items-start justify-between gap-2 p-3">
                {listing.isNew ? (
                    <Badge color="lime" blur="dark">
                        New
                    </Badge>
                ) : (
                    <span aria-hidden />
                )}

                {listing.photoCount > 0 ? (
                    <Badge color="sky" blur="dark" className="ms-auto">
                        <Camera aria-hidden strokeWidth={1.75} />
                        {listing.photoCount}
                    </Badge>
                ) : null}
            </div>
        </HoverScaleRoot>
    );
}

function PropertyCardOwnerBlock({
    owner,
    variant: _variant,
}: {
    owner: PropertyCardOwner;
    variant: "represented";
}) {
    if (!owner.phoneDigits) {
        return (
            <div className="flex items-center gap-2.5">
                <UserAvatar name={owner.name} imageUrl={owner.avatarUrl} size="sm" />
                <p className="body-sm font-medium text-ink">
                    <ContactName
                        name={owner.name}
                        contactId={owner.id}
                        contactType="owner"
                        href={owner.profileHref}
                    />
                </p>
            </div>
        );
    }

    return (
        <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-inline-0">
                <UserAvatar name={owner.name} imageUrl={owner.avatarUrl} size="sm" />
                <div className="min-inline-0">
                    <p className="body-sm font-medium text-ink">
                        <ContactName
                            name={owner.name}
                            contactId={owner.id}
                            contactType="owner"
                            href={owner.profileHref}
                        />
                    </p>
                    <PhoneNumber
                        phoneDigits={owner.phoneDigits}
                        className="body-xs text-ink-muted"
                    />
                </div>
            </div>
            <Button
                data-cta="whatsapp"
                variant="outline"
                size="icon-sm"
                className="shrink-0 text-brand"
                render={
                    <a
                        href={formatWhatsAppUrl(owner.phoneDigits)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`WhatsApp ${owner.name}`}
                        onClick={(event) => event.stopPropagation()}
                    />
                }
            >
                <WhatsAppIcon aria-hidden strokeWidth={1.75} />
            </Button>
        </div>
    );
}

function RepresentedMeta({ listing }: { listing: RepresentedPropertyCardListing }) {
    const expiry = formatRepresentationExpiry(listing.representationEndsAt);
    const visitLabel =
        listing.visitsBookedCount === 1
            ? "1 visit booked"
            : `${listing.visitsBookedCount} visits booked`;
    const clientLabel =
        listing.clientsMatchedCount === 1
            ? "1 client matched"
            : `${listing.clientsMatchedCount} clients matched`;
    const sharedLabel =
        listing.sharedBrokerCount === 1
            ? "Shared with 1 other broker"
            : `Shared with ${listing.sharedBrokerCount} other brokers`;

    return (
        <div className="flex flex-col gap-2.5">
            <div
                className={cn(
                    "flex items-center gap-2 rounded-control px-3 py-2",
                    expiry.isUrgent
                        ? "bg-urgent-soft text-urgent"
                        : "bg-surface-muted text-ink-muted",
                )}
            >
                <Clock aria-hidden className="shrink-0 block-3.5 inline-3.5" strokeWidth={1.75} />
                <p className={cn("body-xs", expiry.isUrgent && "font-medium")}>{expiry.label}</p>
            </div>

            <p className="body-xs flex items-center gap-1.5 text-ink-muted">
                <Users aria-hidden className="shrink-0 block-3.5 inline-3.5" strokeWidth={1.75} />
                {sharedLabel}
            </p>

            <p className="body-xs flex items-center gap-1.5 text-ink-muted">
                <Calendar
                    aria-hidden
                    className="shrink-0 block-3.5 inline-3.5"
                    strokeWidth={1.75}
                />
                {visitLabel} · {clientLabel}
            </p>
        </div>
    );
}

function RepresentedPropertyCard({
    listing,
    detailsHref,
    priority = false,
    imageSizes = "(max-width: 768px) 100vw, 50vw",
    onShare,
    onOpenCrm,
    crmHref,
    className,
}: Extract<PropertyCardProps, { variant: "represented" }>) {
    const titleLine =
        formatPropertyCardName(listing.propertyTypeLabel, listing.areaSqft, {
            bhk: listing.bhk,
            bathrooms: listing.bathrooms,
        }) || `${listing.configLabel} · ${formatAreaSqft(listing.areaSqft)}`;

    return (
        <article
            data-linked-card
            className={cn(
                "overflow-hidden rounded-card border border-border-warm bg-surface",
                "flex flex-col",
                className,
            )}
        >
            <CardLink href={detailsHref} label={`Open ${titleLine}`} />
            <div className="flex items-center gap-2 bg-brand-deep px-3 py-2 text-surface">
                <CircleCheck aria-hidden className="shrink-0 block-4 inline-4" strokeWidth={1.75} />
                <p className="body-xs font-medium">
                    {formatRepresentedSince(listing.representedSince)}
                </p>
            </div>

            <Link href={detailsHref} prefetch={false} className="block min-inline-0">
                <PropertyCardPhoto listing={listing} priority={priority} imageSizes={imageSizes} />
            </Link>

            <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex items-start justify-between gap-3">
                    <PriceWithCommission
                        amountInr={listing.amountInr}
                        isRent={listing.isRent}
                        commissionPercent={listing.commissionPercent}
                        commissionAmountInr={listing.commissionAmount}
                        audience="broker"
                        size="md"
                    />
                    <TransactionBadge isRent={listing.isRent} />
                </div>

                <div className="flex flex-col gap-1.5">
                    <h3 className="max-inline-full min-inline-0">
                        <PropertyTitleLink href={detailsHref} className="body-sm font-medium">
                            {titleLine}
                        </PropertyTitleLink>
                    </h3>
                    <p className="body-xs flex items-start gap-1.5 text-ink-muted">
                        <MapPin
                            aria-hidden
                            className="mbs-0.5 shrink-0 block-3.5 inline-3.5"
                            strokeWidth={1.75}
                        />
                        <span>{listing.fullAddress}</span>
                    </p>
                </div>

                <PropertyCardOwnerBlock owner={listing.owner} variant="represented" />

                <RepresentedMeta listing={listing} />

                <div className="mbs-auto flex gap-2 pbs-1">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="flex-1 min-inline-0"
                        onClick={onShare}
                    >
                        Share
                    </Button>

                    {crmHref ? (
                        <Link
                            href={crmHref}
                            prefetch={false}
                            className={cn(
                                buttonVariants({ size: "sm" }),
                                `
                                  flex-1 bg-brand-ink text-surface min-inline-0
                                  hover:bg-brand-ink/90
                                `,
                            )}
                        >
                            Open in CRM
                        </Link>
                    ) : (
                        <Button
                            type="button"
                            size="sm"
                            className="
                              flex-1 bg-brand-ink text-surface min-inline-0
                              hover:bg-brand-ink/90
                            "
                            onClick={onOpenCrm}
                        >
                            Open in CRM
                        </Button>
                    )}
                </div>
            </div>
        </article>
    );
}
const OWNED_ATTACH_OWNER_LABEL = "Attach owner";
const OWNED_CHANGE_OWNER_LABEL = "Change owner";

const OWNED_STATUS_LABEL: Record<OwnedPropertyCardStatus, string> = {
    draft: "Draft",
    published: "Published",
    unpublished: "Unpublished",
};

function ownedToBrowseListing(listing: OwnedPropertyCardListing): BrowsePropertyCardListing {
    return {
        id: listing.id,
        title: listing.title,
        configLabel: listing.configLabel,
        propertyTypeLabel: listing.propertyTypeLabel,
        areaSqft: listing.areaSqft,
        amountInr: listing.amountInr,
        isRent: listing.isRent,
        imageSrc: listing.imageSrc,
        imageSrcs: listing.imageSrcs,
        photoCount: listing.photoCount,
        isNew: listing.isNew,
        owner: { name: "You" },
        locality: listing.locality,
        city: listing.city,
        bhk: listing.bhk,
        bathrooms: listing.bathrooms,
        brokerSlotsOpen: 0,
        brokerSlotsTotal: 0,
        commissionPercent: listing.commissionPercent ?? 0,
        commissionAmount: listing.commissionAmount ?? 0,
        hasRequested: false,
        saleAmountInr: listing.saleAmountInr,
        rentAmountInr: listing.rentAmountInr,
    };
}

/**
 * Broker/owner inventory card — same overlay chrome as Marketplace and My
 * Deals. Empty Owner / Buyers rows use link "Attach owner" / "Attach buyers";
 * the ⋯ menu still offers those actions. Footer is WhatsApp + Call.
 */
function OwnedOverlayPropertyCard({
    listing,
    detailsHref,
    priority = false,
    imageSizes = "(max-width: 768px) 100vw, 50vw",
    onEdit,
    onAddBuyer,
    onAttachOwner,
    onInviteBroker,
    brokerSummary,
    brokerSummaryState,
    onAnalytics,
    onDelete,
    isSaved = false,
    onToggleSave,
    isPinned = false,
    clientsUnavailable = false,
    clientsLoading = false,
    onTogglePin,
    audience = "broker",
    className,
    deleted,
    showStatus = true,
    ownerRowStyle = "inline",
}: Extract<PropertyCardProps, { variant: "owned" }>) {
    if (deleted) {
        return (
            <DeletedOwnedPropertyCard
                listing={listing}
                deleted={deleted}
                showStatus={showStatus}
                priority={priority}
                imageSizes={imageSizes}
                audience={audience}
                className={className}
            />
        );
    }
    const isSold = Boolean(listing.isSold);
    const browse = ownedToBrowseListing(listing);
    const isRentOnly = offersRent(browse) && !offersSale(browse);
    const sharePriceLabel =
        isRentOnly || (listing.leadPrice === "rent" && listing.rentAmountInr != null)
            ? formatRent(listing.rentAmountInr ?? 0)
            : formatPrice(listing.saleAmountInr ?? listing.rentAmountInr ?? 0);
    const headline =
        formatPropertyCardName(listing.propertyTypeLabel, listing.areaSqft, {
            bhk: listing.bhk,
            bathrooms: listing.bathrooms,
        }) || listing.title;
    const buyers = listing.attachedClients ?? [];
    const soldTo = isSold ? (listing.soldToClients ?? []) : [];
    const ownerName = listing.ownerName?.trim() ?? "";
    const ownerAvatarUrl = listing.ownerAvatarUrl?.trim() || undefined;
    const ownerPhoneDigits = listing.ownerPhoneDigits ?? "";
    const hasOwner = ownerName.length > 0;
    const hasBuyers = buyers.length > 0;
    const hasOwnerPhone = hasDialablePhone(ownerPhoneDigits);
    const hasWorkingBrokers = (brokerSummary?.brokers.length ?? 0) > 0;
    /** Sold listings keep call/WhatsApp; attach/edit actions are off. */
    const canManagePeople = !isSold && Boolean(onAttachOwner || onAddBuyer);
    const showContactBar = hasOwner && (canManagePeople || (isSold && hasOwnerPhone));
    const isAddBuyerBlocked = audience === "broker" && !hasOwner;
    // Blocked controls render aria-disabled with ATTACH_OWNER_FIRST_MESSAGE as their
    // hint; this guard only stops a stray call from opening the picker.
    const handleAddBuyer =
        !isSold && onAddBuyer
            ? () => {
                  if (isAddBuyerBlocked) return;
                  onAddBuyer();
              }
            : undefined;
    const addBuyerBlockedProps = isAddBuyerBlocked
        ? ({
              "aria-disabled": true,
              "data-disabled-reason": ATTACH_OWNER_FIRST_MESSAGE,
          } as const)
        : {};
    const addBuyerBlockedNote = isAddBuyerBlocked ? (
        <span className="sr-only">. {ATTACH_OWNER_FIRST_MESSAGE}</span>
    ) : null;

    return (
        <TooltipProvider>
            <OverlayCard
                href={detailsHref}
                imageSrc={listing.imageSrc ?? listing.imageSrcs?.[0]}
                images={listing.imageSrcs}
                imageAlt={listing.title}
                imageSizes={imageSizes}
                propertyType={listing.propertyTypeLabel}
                priority={priority}
                // A listing nobody can see yet, or one already sold, reads as inactive.
                muted={isSold || listing.status !== "published"}
                className={cn(styles.ownedCard, className)}
                panelClassName={styles.panel}
                chipsClassName={onTogglePin ? "pe-26" : undefined}
                chips={
                    <>
                        {!isSold && listing.status === "unpublished" ? (
                            <Badge color="red" blur="dark">
                                {OWNED_STATUS_LABEL.unpublished}
                            </Badge>
                        ) : null}
                        {offersSale(browse) ? (
                            <Badge color="emerald" blur="dark">
                                For sale
                            </Badge>
                        ) : null}
                        {offersRent(browse) ? (
                            <Badge color="orange" blur="dark">
                                For rent
                            </Badge>
                        ) : null}
                        {listing.visibility === "private" ? (
                            <Badge color="violet" blur="dark">
                                Private
                            </Badge>
                        ) : null}
                    </>
                }
                actions={
                    <div className="flex items-center gap-2">
                        {onTogglePin ? (
                            <IconButton
                                size="sm"
                                appearance="inverse"
                                aria-label={isPinned ? "Unpin property" : "Pin property to top"}
                                aria-pressed={isPinned}
                                title={isPinned ? "Unpin property" : "Pin property to top"}
                                className={OVERLAY_ICON_BUTTON_CLASS}
                                style={
                                    isPinned
                                        ? ({
                                              ...OVERLAY_ICON_BUTTON_COLORS,
                                              "--icon-button-color": "var(--color-surface)",
                                              "--icon-button-fill":
                                                  "color-mix(in oklab, var(--color-ink) 40%, transparent)",
                                              "--icon-button-hover":
                                                  "color-mix(in oklab, var(--color-ink) 50%, transparent)",
                                          } as CSSProperties)
                                        : OVERLAY_ICON_BUTTON_COLORS
                                }
                                onClick={(event) => {
                                    event.preventDefault();
                                    event.stopPropagation();
                                    onTogglePin();
                                }}
                            >
                                {isPinned ? (
                                    <PinOff size={18} aria-hidden />
                                ) : (
                                    <Pin size={18} aria-hidden />
                                )}
                            </IconButton>
                        ) : null}
                        <PropertyCardMenu
                            listing={{
                                id: listing.id,
                                title: listing.title,
                                locality: listing.locality,
                                city: listing.city,
                                priceLabel: sharePriceLabel,
                                imageSrc: listing.imageSrc ?? listing.imageSrcs?.[0] ?? null,
                                configLabel: listing.configLabel,
                                propertyTypeLabel: listing.propertyTypeLabel,
                                areaSqft: listing.areaSqft,
                                bhk: listing.bhk,
                                listingKind:
                                    offersRent(browse) && !offersSale(browse) ? "rent" : "sale",
                            }}
                            onEdit={onEdit}
                            onAnalytics={onAnalytics}
                            onDelete={onDelete}
                            isSaved={isSaved}
                            onToggleSave={onToggleSave}
                            isDraft={listing.status === "draft"}
                            onAttachOwner={isSold ? undefined : onAttachOwner}
                            attachOwnerLabel={
                                hasOwner ? OWNED_CHANGE_OWNER_LABEL : OWNED_ATTACH_OWNER_LABEL
                            }
                            onAddBuyer={handleAddBuyer}
                            isAddBuyerBlocked={isAddBuyerBlocked}
                            contact={
                                hasOwnerPhone
                                    ? {
                                          name: ownerName || "Owner",
                                          phoneDigits: ownerPhoneDigits,
                                      }
                                    : undefined
                            }
                        />
                    </div>
                }
            >
                <div className="flex flex-col gap-3.5 min-inline-0">
                    {showStatus ? (
                        <div className="flex items-center gap-2">
                            <span className="body-sm text-ink-muted">Status</span>
                            <Badge
                                color={
                                    isSold || listing.status === "unpublished"
                                        ? "red"
                                        : listing.status === "published"
                                          ? "emerald"
                                          : "amber"
                                }
                            >
                                {isSold ? "Sold" : OWNED_STATUS_LABEL[listing.status]}
                            </Badge>
                        </div>
                    ) : null}

                    <OverlayCardSummary
                        href={detailsHref}
                        price={
                            <div className={styles.prices}>
                                <ListingAskPrices
                                    listing={browse}
                                    audience={audience}
                                    lead={listing.leadPrice}
                                />
                            </div>
                        }
                        headline={headline}
                        locationLabel={[listing.locality, listing.city].filter(Boolean).join(", ")}
                        wrapText
                        truncateHeadline
                    />

                    {!hasOwner && listing.isOwnerDeleted ? (
                        <p className="body-sm text-ink-muted">
                            Deleted owner. Attach another owner, or restore them in Clients.
                        </p>
                    ) : null}

                    {ownerRowStyle === "linked" ? null : hasOwner ? (
                        <OverlayPersonLine
                            label="Owner"
                            name={ownerName}
                            avatarUrl={ownerAvatarUrl}
                            contactId={listing.ownerId}
                            isDeleted={listing.isOwnerDeleted}
                            contactType={audience === "broker" ? "owner" : undefined}
                        />
                    ) : !isSold && onAttachOwner ? (
                        <OverlayPersonAttachLine
                            label="Owner"
                            actionLabel={OWNED_ATTACH_OWNER_LABEL}
                            onAttach={onAttachOwner}
                        />
                    ) : null}

                    {ownerRowStyle !== "linked" && (hasBuyers || handleAddBuyer) ? (
                        <AttachedBuyersRow
                            buyers={buyers}
                            onAttach={handleAddBuyer}
                            isAttachBlocked={isAddBuyerBlocked}
                            blockedReason={ATTACH_OWNER_FIRST_MESSAGE}
                        />
                    ) : null}
                </div>

                <OverlayCardActions className="flex-col gap-2">
                    {ownerRowStyle === "linked" && (hasOwner || (!isSold && onAttachOwner)) ? (
                        <div className="border-bs border-border-warm pbs-3 inline-full">
                            {hasOwner ? (
                                <button
                                    type="button"
                                    disabled={isSold || !onAttachOwner}
                                    aria-label={`Change owner: ${ownerName}`}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onAttachOwner?.();
                                    }}
                                    className={cn(
                                        "body-sm rounded-control border border-dashed border-brand/40 font-semibold text-brand-text inline-full focus-visible:outline-2 focus-visible:outline-ring enabled:cursor-pointer enabled:hover:bg-brand-soft/30",
                                        styles.ownerRow,
                                    )}
                                >
                                    <span className="shrink-0 text-ink-muted">Owner</span>
                                    <span className={styles.person}>
                                        <UserAvatar
                                            name={ownerName}
                                            imageUrl={ownerAvatarUrl}
                                            size="2xs"
                                            framed={false}
                                        />
                                        <span className={styles.personName}>{ownerName}</span>
                                        {listing.isOwnerDeleted ? <DeletedTag /> : null}
                                    </span>
                                </button>
                            ) : (
                                <Button
                                    variant="outline"
                                    type="button"
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        onAttachOwner?.();
                                    }}
                                    className="gap-2 border-dashed border-brand/40 font-semibold text-brand-text inline-full min-block-11"
                                >
                                    <UserPlus aria-hidden />
                                    {OWNED_ATTACH_OWNER_LABEL}
                                </Button>
                            )}
                        </div>
                    ) : null}
                    {ownerRowStyle === "linked" && audience === "broker" && isSold ? (
                        // Sold: who bought it, view-only. A closed sale has no
                        // clients to attach or remove.
                        soldTo.length > 0 ? (
                            <div
                                className={cn(
                                    "body-sm rounded-control border border-border-warm bg-surface-muted/50 inline-full",
                                    styles.ownerRow,
                                )}
                            >
                                <span className="shrink-0 text-ink-muted">Sold to</span>
                                <span className={styles.person}>
                                    <UserAvatar
                                        name={soldTo[0].name}
                                        imageUrl={soldTo[0].avatarUrl}
                                        size="2xs"
                                        framed={false}
                                    />
                                    {/* Name only: a closed sale has nothing to open or edit. */}
                                    <span
                                        className={cn("font-semibold text-ink", styles.personName)}
                                    >
                                        {formatPersonName(soldTo[0].name)}
                                    </span>
                                    {soldTo.length > 1 ? (
                                        <span className="shrink-0 text-ink-muted">
                                            +{soldTo.length - 1}
                                        </span>
                                    ) : null}
                                </span>
                            </div>
                        ) : null
                    ) : ownerRowStyle === "linked" && audience === "broker" ? (
                        <div className="inline-full min-inline-0">
                            {clientsLoading ? (
                                <p
                                    role="status"
                                    className="body-sm rounded-control bg-surface-muted px-3 py-2 text-center text-ink-muted"
                                >
                                    Loading clients…
                                </p>
                            ) : clientsUnavailable ? (
                                <p className="body-sm rounded-control bg-surface-muted px-3 py-2 text-center text-ink-muted">
                                    Client details unavailable
                                </p>
                            ) : hasBuyers ? (
                                <div
                                    className={cn(
                                        "rounded-control border border-dashed border-brand/40",
                                        styles.clientsRow,
                                    )}
                                >
                                    {/* The stage list only earns its icon with 2+ clients. */}
                                    {buyers.length > 1 ? (
                                        <ClientPipelineInfo
                                            clients={buyers}
                                            className={styles.pipelineButton}
                                        />
                                    ) : null}
                                    <button
                                        type="button"
                                        disabled={!handleAddBuyer}
                                        {...addBuyerBlockedProps}
                                        aria-label={
                                            isAddBuyerBlocked
                                                ? `Manage attached clients. ${ATTACH_OWNER_FIRST_MESSAGE}`
                                                : "Manage attached clients"
                                        }
                                        onClick={(event) => {
                                            event.stopPropagation();
                                            handleAddBuyer?.();
                                        }}
                                        className={cn(
                                            "body-sm rounded-control focus-visible:outline-2 focus-visible:outline-ring enabled:cursor-pointer enabled:hover:bg-brand-soft/30",
                                            styles.clientButton,
                                        )}
                                    >
                                        <span className="shrink-0 font-semibold text-ink-muted">
                                            Clients
                                        </span>
                                        <AttachedClientsSummary
                                            clients={buyers}
                                            maxAvatars={3}
                                            className={styles.clientSummary}
                                            labelClassName={cn(
                                                "text-brand-text",
                                                styles.clientName,
                                            )}
                                            interactive={false}
                                        />
                                    </button>
                                </div>
                            ) : (
                                <Button
                                    variant="outline"
                                    type="button"
                                    disabled={!handleAddBuyer}
                                    {...addBuyerBlockedProps}
                                    onClick={(event) => {
                                        event.stopPropagation();
                                        handleAddBuyer?.();
                                    }}
                                    className="gap-2 border-dashed border-brand/40 font-semibold text-brand-text inline-full min-block-11 aria-disabled:opacity-50"
                                >
                                    <UserPlus aria-hidden />
                                    Attach clients
                                    {addBuyerBlockedNote}
                                </Button>
                            )}
                        </div>
                    ) : null}
                    {isSold ? (
                        <p
                            className="
                              body-sm rounded-control bg-surface-muted px-3 py-2 text-center
                              font-medium text-ink-muted
                            "
                        >
                            Sold, no longer shown to brokers
                        </p>
                    ) : onInviteBroker ? (
                        <>
                            {brokerSummaryState === "loading" ? (
                                <p className="body-sm text-ink-muted" role="status">
                                    Loading brokers…
                                </p>
                            ) : brokerSummaryState === "error" ? (
                                <p className="body-sm text-danger" role="status">
                                    Couldn&apos;t load brokers
                                </p>
                            ) : null}
                            {brokerSummaryState === "ready" &&
                            (brokerSummary?.pendingInvitations.length ?? 0) > 0 ? (
                                <InvitedBrokersRow
                                    brokers={brokerSummary!.pendingInvitations}
                                    onManage={onInviteBroker}
                                />
                            ) : null}
                            {brokerSummaryState === "ready" && brokerSummary?.brokers.length ? (
                                <AttachedBrokersRow
                                    brokers={brokerSummary.brokers}
                                    onManage={onInviteBroker}
                                />
                            ) : null}
                            {!hasWorkingBrokers && listing.status !== "published" ? (
                                <p
                                    className="
                                      body-xs rounded-control bg-amber-50 px-3 py-2 font-medium
                                      text-pending
                                    "
                                >
                                    Publish this property to invite brokers
                                </p>
                            ) : null}
                            {!hasWorkingBrokers ? (
                                <Button
                                    size="md"
                                    variant="accent"
                                    type="button"
                                    className="inline-full min-block-11"
                                    disabled={listing.status !== "published"}
                                    onClick={onInviteBroker}
                                >
                                    <UserPlus aria-hidden strokeWidth={1.75} />
                                    Invite broker
                                </Button>
                            ) : null}
                        </>
                    ) : null}

                    {showContactBar ? (
                        <PropertyOwnerContactActions
                            ownerName={ownerName || "Owner"}
                            ownerPhoneDigits={hasOwnerPhone ? ownerPhoneDigits : null}
                        />
                    ) : audience === "broker" && !hasOwner && canManagePeople ? (
                        <p
                            className="
                              body-xs flex items-center justify-center rounded-control border
                              border-dashed border-danger/40 bg-danger-soft px-3 py-2 text-center
                              font-medium text-danger inline-full min-block-11
                            "
                        >
                            Attach an owner to call or WhatsApp them.
                        </p>
                    ) : null}
                </OverlayCardActions>
            </OverlayCard>
        </TooltipProvider>
    );
}

/**
 * Deleted-tab card: same layout as a draft card, read-only. The detail page is
 * not linked (the listing is gone); the footer restores or removes it for good.
 */
function DeletedOwnedPropertyCard({
    listing,
    deleted,
    showStatus = true,
    priority = false,
    imageSizes = "(max-width: 768px) 100vw, 50vw",
    audience = "broker",
    className,
}: {
    showStatus?: boolean;
    listing: OwnedPropertyCardListing;
    deleted: NonNullable<PropertyCardProps["deleted"]>;
    priority?: boolean;
    imageSizes?: string;
    audience?: CommissionAudience;
    className?: string;
}) {
    const browse = ownedToBrowseListing(listing);
    const headline =
        formatPropertyCardName(listing.propertyTypeLabel, listing.areaSqft, {
            bhk: listing.bhk,
            bathrooms: listing.bathrooms,
        }) || listing.title;
    const ownerName = listing.ownerName?.trim() ?? "";
    const ownerAvatarUrl = listing.ownerAvatarUrl?.trim() || undefined;
    const buyers = listing.attachedClients ?? [];
    const busy = Boolean(deleted.disabled || deleted.isRestoring);

    return (
        <OverlayCard
            imageSrc={listing.imageSrc ?? listing.imageSrcs?.[0]}
            images={listing.imageSrcs}
            imageAlt={listing.title}
            imageSizes={imageSizes}
            propertyType={listing.propertyTypeLabel}
            priority={priority}
            muted
            className={cn(styles.ownedCard, className)}
            panelClassName={styles.panel}
            chips={
                <>
                    {offersSale(browse) ? (
                        <Badge color="emerald" blur="dark">
                            For sale
                        </Badge>
                    ) : null}
                    {offersRent(browse) ? (
                        <Badge color="orange" blur="dark">
                            For rent
                        </Badge>
                    ) : null}
                </>
            }
        >
            <div className="flex flex-col gap-3.5 min-inline-0">
                {showStatus ? (
                    <div className="flex items-center gap-2">
                        <span className="body-sm text-ink-muted">Status</span>
                        <Badge color="red">Deleted</Badge>
                    </div>
                ) : null}

                <OverlayCardSummary
                    price={
                        <div className={styles.prices}>
                            <ListingAskPrices listing={browse} audience={audience} />
                        </div>
                    }
                    headline={headline}
                    locationLabel={[listing.locality, listing.city].filter(Boolean).join(", ")}
                    wrapText
                    truncateHeadline
                />

                {ownerName ? (
                    <OverlayPersonLine
                        label="Owner"
                        name={ownerName}
                        avatarUrl={ownerAvatarUrl}
                        contactId={listing.ownerId}
                        isDeleted={listing.isOwnerDeleted}
                        contactType={audience === "broker" ? "owner" : undefined}
                    />
                ) : null}
                {buyers.length ? <AttachedBuyersRow buyers={buyers} /> : null}
            </div>

            <OverlayCardActions className={styles.deletedActions}>
                <Button
                    variant="outline"
                    size="md"
                    type="button"
                    className={styles.deletedAction}
                    disabled={busy}
                    loading={deleted.isRestoring}
                    onClick={deleted.onRestore}
                >
                    <RotateCcw aria-hidden strokeWidth={1.75} />
                    Restore as draft
                </Button>
                <Button
                    variant="destructive"
                    size="md"
                    type="button"
                    className={styles.deletedAction}
                    disabled={busy}
                    onClick={deleted.onDeletePermanently}
                    aria-label={"Delete " + (listing.title || "property") + " permanently"}
                >
                    <Trash2 aria-hidden strokeWidth={1.75} />
                    Delete
                </Button>
            </OverlayCardActions>
        </OverlayCard>
    );
}

function OwnedPropertyCard(props: Extract<PropertyCardProps, { variant: "owned" }>) {
    return <OwnedOverlayPropertyCard {...props} />;
}

export function PropertyCard(props: PropertyCardProps) {
    if (props.variant === "browse") {
        return <BrowsePropertyCard {...props} />;
    }
    if (props.variant === "owned") {
        return <OwnedPropertyCard {...props} />;
    }

    return <RepresentedPropertyCard {...props} />;
}
