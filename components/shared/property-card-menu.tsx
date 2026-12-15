"use client";
import {
    type ComponentProps,
    type ReactNode,
    useCallback,
    useState,
    useSyncExternalStore,
} from "react";

import { addCollection, Icon } from "@iconify/react/offline";

import { formatPhoneIn, formatTelUrl } from "@/lib/format/phone";
import type { PropertyShareInput } from "@/lib/share/property";
import { cn } from "@/lib/utils";

import { DangerMenuItem } from "@/components/shared/danger-menu-item";
import { IconButton } from "@/components/shared/icon-button";
import { PropertyMenuIcon } from "@/components/shared/icons";
import {
    OVERLAY_ICON_BUTTON_CLASS,
    OVERLAY_ICON_BUTTON_COLORS,
} from "@/components/shared/overlay-card";
import {
    PropertyActionsDrawer,
    type PropertyDrawerAction,
} from "@/components/shared/property-actions-drawer";
import shareBrands from "@/components/shared/thesvg-color-share.json";
import {
    type PropertyShareChannel,
    usePropertyShare,
} from "@/components/shared/use-property-share";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { FEATURE_SAVED_PROPERTIES } from "@/config";
import { REPRESENTATION_REMINDER_LIMIT } from "@/config/constants";

addCollection(shareBrands as Parameters<typeof addCollection>[0]);

/** The square wordmarks read larger than the round ones at the same size. */
const iconSizeFor = (channel: PropertyShareChannel) =>
    channel.id === "instagram" || channel.id === "email" ? 16 : 18;

export type PropertyCardMenuContact = {
    name: string;
    /** Shared phone — "Call …" in the ⋯ menu. */
    phoneDigits?: string;
    onMessage?: () => void;
};

export type PropertyCardMenuProps = {
    listing: PropertyShareInput;
    isSaved?: boolean;
    onToggleSave?: () => void;
    /** Draft listings have no public page yet — share and save stay visible but disabled. */
    isDraft?: boolean;
    /** Call / message the owner (or broker). */
    contact?: PropertyCardMenuContact;
    /** Open the attach-buyers flow. */
    onAddBuyer?: () => void;
    isAddBuyerBlocked?: boolean;
    /** Owned inventory: attach or change the exclusive owner. */
    onAttachOwner?: () => void;
    /** Defaults to "Attach owner". */
    attachOwnerLabel?: string;
    /** Nudge the owner on a pending request to represent. */
    onRemind?: () => void;
    /** When false, reminder stays visible but disabled. Default true when `onRemind` is set. */
    canRemind?: boolean;
    /** Reminders already sent — shown as Remind used/limit under Chat. */
    remindersUsed?: number;
    /** Max reminders for this request. Defaults to REPRESENTATION_REMINDER_LIMIT. */
    remindersLimit?: number;
    onOpenTimeline?: () => void;
    onCancelRequest?: () => void;
    /** Accepted representation: end it ("Stop selling this property"). */
    onStopRepresenting?: () => void;
    /** Menu text for `onStopRepresenting`. Owner side says "Remove broker". */
    stopRepresentingLabel?: string;
    /** Owned cards: open lead analytics for this listing. */
    onAnalytics?: () => void;
    /** Owned cards: open the edit form. */
    onEdit?: () => void;
    /** Owned cards: ask to delete this listing. */
    onDelete?: () => void;
    /** Extra items after the standard actions. */
    extraItems?: ReactNode;
    /** `overlay` = glass circle on photo. `plain` = muted icon in list rows. */
    tone?: "overlay" | "plain";
    className?: string;
};

const MENU_SURFACE_CLASS = `
  t-dropdown t-profile-menu animate-none! rounded-card border border-border-warm
  bg-surface p-1.5 text-ink shadow-xl ring-0 min-inline-56
  before:backdrop-blur-none
  dark:bg-surface dark:text-ink
  data-closed:animate-none!
  data-open:animate-none!
  **:data-[slot$=-item]:data-highlighted:bg-surface-muted!
  **:data-[slot$=-item]:data-highlighted:text-ink!
  **:data-[slot$=-item]:focus:bg-surface-muted!
  **:data-[slot$=-item]:focus:text-ink!
  **:data-[slot$=-trigger]:data-highlighted:bg-surface-muted!
  **:data-[slot$=-trigger]:data-highlighted:text-ink!
  **:data-[slot$=-trigger]:focus:bg-surface-muted!
  **:data-[slot$=-trigger]:focus:text-ink!
  **:data-[slot$=-trigger]:aria-expanded:bg-surface-muted!
  **:data-[slot$=-trigger]:aria-expanded:text-ink!
  **:data-[variant=destructive]:data-highlighted:bg-danger-soft!
  **:data-[variant=destructive]:data-highlighted:text-danger!
  **:data-[variant=destructive]:focus:bg-danger-soft!
  **:data-[variant=destructive]:focus:text-danger!
`;

/* Kill shadcn’s focus:**:text-accent-foreground so icons never go white. */
const ITEM_CLASS = `
  text-sm min-block-10 cursor-pointer gap-2.5 rounded-inner px-3 font-medium text-ink
  focus:bg-surface-muted! focus:text-ink!
  data-highlighted:bg-surface-muted! data-highlighted:text-ink!
  data-popup-open:bg-surface-muted! data-popup-open:text-ink!
  data-open:bg-surface-muted! data-open:text-ink!
  not-data-[variant=destructive]:focus:**:text-ink!
  not-data-[variant=destructive]:data-highlighted:**:text-ink!
  data-popup-open:**:text-ink!
  data-open:**:text-ink!
`;

const ICON_CLASS = "menu-stroke-icon block-4.5 inline-4.5 shrink-0 text-ink!";
const SEPARATOR_CLASS = "my-1.5 bg-border-warm";
/* Keep pointer events so the `title` hint still shows on a disabled row. */
const DISABLED_ITEM_CLASS =
    "data-disabled:pointer-events-auto data-disabled:cursor-not-allowed data-disabled:opacity-50";
const DRAFT_SHARE_HINT = "Publish this property to share or save it";

const MOBILE_MENU_QUERY = "(max-width: 767px)";
function subscribeToMobileMenu(onChange: () => void) {
    const media = window.matchMedia(MOBILE_MENU_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}
const isMobileMenu = () => window.matchMedia(MOBILE_MENU_QUERY).matches;
const serverMobileMenu = () => false;

/**
 * Listing actions grouped by sharing, people, management, and destructive actions.
 */
export function PropertyCardMenu({
    listing,
    isSaved = false,
    onToggleSave,
    isDraft = false,
    contact,
    onAddBuyer,
    isAddBuyerBlocked = false,
    onAttachOwner,
    attachOwnerLabel = "Attach owner",
    onRemind,
    canRemind = true,
    remindersUsed = 0,
    remindersLimit = REPRESENTATION_REMINDER_LIMIT,
    onOpenTimeline,
    onCancelRequest,
    onStopRepresenting,
    stopRepresentingLabel = "Stop selling this property",
    onAnalytics,
    onEdit,
    onDelete,
    extraItems,
    tone = "overlay",
    className,
}: PropertyCardMenuProps) {
    const [open, setOpen] = useState(false);
    const mobile = useSyncExternalStore(subscribeToMobileMenu, isMobileMenu, serverMobileMenu);
    const { channels, copied, copyLink, resetCopied, runChannel } = usePropertyShare(listing);

    const handleOpenChange = useCallback(
        (nextOpen: boolean) => {
            setOpen(nextOpen);
            if (!nextOpen) resetCopied();
        },
        [resetCopied],
    );

    const handleChannel = useCallback(
        async (channel: PropertyShareChannel) => {
            if (await runChannel(channel)) setOpen(false);
        },
        [runChannel],
    );

    const hasPrimaryActions = Boolean(onEdit || onAddBuyer);
    const hasOwnerActions = Boolean(
        contact?.onMessage || contact?.phoneDigits || onRemind || onAttachOwner,
    );
    const hasActivityActions = Boolean(onAnalytics || onOpenTimeline || extraItems);
    const hasDestructiveActions = Boolean(onCancelRequest || onStopRepresenting || onDelete);
    const remindUsed = Math.max(0, Math.min(remindersUsed, remindersLimit));
    const contactPhoneLabel = contact?.phoneDigits ? formatPhoneIn(contact.phoneDigits) : null;

    if (mobile) {
        const action = (
            label: string,
            name: ComponentProps<typeof PropertyMenuIcon>["name"],
            onSelect: () => void,
            options: Partial<PropertyDrawerAction> = {},
        ): PropertyDrawerAction => ({
            label,
            icon: (
                <PropertyMenuIcon
                    name={name}
                    aria-hidden
                    className={
                        options.destructive
                            ? "menu-stroke-icon is-danger shrink-0 block-4.5 inline-4.5"
                            : ICON_CLASS
                    }
                />
            ),
            onSelect,
            ...options,
        });
        const manage: PropertyDrawerAction[] = [];
        const owner: PropertyDrawerAction[] = [];
        const activity: PropertyDrawerAction[] = [];
        const destructive: PropertyDrawerAction[] = [];
        if (onEdit) manage.push(action("Edit property", "edit", onEdit));
        if (onAddBuyer)
            manage.push(
                action("Attach client", "client", onAddBuyer, {
                    disabled: isAddBuyerBlocked,
                    hint: isAddBuyerBlocked
                        ? "Attach an owner before attaching clients"
                        : undefined,
                }),
            );
        if (contact?.phoneDigits)
            owner.push(
                action("Call owner", "phone", () => {
                    window.location.assign(formatTelUrl(contact.phoneDigits!));
                }),
            );
        if (contact?.onMessage) owner.push(action("Chat here", "message", contact.onMessage));
        if (onRemind)
            owner.push(
                action(`Remind owner (${remindUsed}/${remindersLimit})`, "bell", onRemind, {
                    disabled: !canRemind,
                    keepOpen: true,
                }),
            );
        if (onAttachOwner) owner.push(action(attachOwnerLabel, "owner", onAttachOwner));
        if (onAnalytics) activity.push(action("View analytics", "analytics", onAnalytics));
        if (onOpenTimeline) activity.push(action("View timeline", "history", onOpenTimeline));
        if (FEATURE_SAVED_PROPERTIES && onToggleSave)
            activity.push(
                action(
                    isSaved ? "Remove from saved" : "Save property",
                    isSaved ? "bookmark-filled" : "bookmark",
                    onToggleSave,
                    {
                        disabled: isDraft,
                        hint: isDraft ? DRAFT_SHARE_HINT : undefined,
                        keepOpen: true,
                    },
                ),
            );
        if (onCancelRequest)
            destructive.push(
                action("Cancel request", "cancel", onCancelRequest, { destructive: true }),
            );
        if (onStopRepresenting)
            destructive.push(
                action(stopRepresentingLabel, "cancel", onStopRepresenting, { destructive: true }),
            );
        if (onDelete)
            destructive.push(action("Delete listing", "trash", onDelete, { destructive: true }));

        const shareActions = channels.map((channel): PropertyDrawerAction => ({
            label: channel.label,
            icon: channel.icon ? (
                <Icon
                    icon={channel.icon}
                    width={iconSizeFor(channel)}
                    height={iconSizeFor(channel)}
                    aria-hidden
                />
            ) : (
                <PropertyMenuIcon name="share" aria-hidden className={ICON_CLASS} />
            ),
            keepOpen: Boolean(channel.action),
            onSelect: () => void handleChannel(channel),
        }));
        shareActions.push(
            action(
                copied ? "Link copied" : "Copy link",
                copied ? "check" : "link",
                () => void copyLink(),
                { keepOpen: true },
            ),
        );

        return (
            <PropertyActionsDrawer
                open={open}
                onOpenChange={handleOpenChange}
                title={listing.title}
                groups={[manage, owner, activity]}
                destructiveActions={destructive}
                shareActions={shareActions}
                shareDisabled={isDraft}
                shareHint={DRAFT_SHARE_HINT}
                shareIcon={<PropertyMenuIcon name="share" aria-hidden className={ICON_CLASS} />}
                trigger={
                    <IconButton
                        type="button"
                        size="sm"
                        appearance={tone === "overlay" ? "inverse" : "outline"}
                        style={tone === "overlay" ? OVERLAY_ICON_BUTTON_COLORS : undefined}
                        aria-label="Property actions"
                        className={cn(
                            tone === "overlay"
                                ? OVERLAY_ICON_BUTTON_CLASS
                                : "mbs-0.5 self-start text-ink-muted",
                            className,
                        )}
                    >
                        <PropertyMenuIcon name="dots" aria-hidden className="block-4 inline-4" />
                    </IconButton>
                }
            />
        );
    }

    return (
        <DropdownMenu open={open} onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger
                render={
                    <IconButton
                        type="button"
                        size="sm"
                        appearance={tone === "overlay" ? "inverse" : "outline"}
                        style={tone === "overlay" ? OVERLAY_ICON_BUTTON_COLORS : undefined}
                        aria-label="Property actions"
                        aria-haspopup="menu"
                        className={cn(
                            tone === "overlay"
                                ? OVERLAY_ICON_BUTTON_CLASS
                                : "mbs-0.5 self-start text-ink-muted",
                            className,
                        )}
                    />
                }
            >
                <PropertyMenuIcon name="dots" aria-hidden className="block-4 inline-4" />
            </DropdownMenuTrigger>

            <DropdownMenuContent
                align="end"
                side="bottom"
                sideOffset={8}
                className={MENU_SURFACE_CLASS}
            >
                <DropdownMenuGroup aria-label="Manage property">
                    {onEdit ? (
                        <DropdownMenuItem
                            className={ITEM_CLASS}
                            onClick={() => {
                                onEdit();
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon name="edit" aria-hidden className={ICON_CLASS} />
                            Edit property
                        </DropdownMenuItem>
                    ) : null}

                    {onAddBuyer ? (
                        <DropdownMenuItem
                            className={cn(
                                ITEM_CLASS,
                                isAddBuyerBlocked && "cursor-not-allowed opacity-50",
                            )}
                            aria-disabled={isAddBuyerBlocked || undefined}
                            title={
                                isAddBuyerBlocked
                                    ? "Attach an owner before attaching clients"
                                    : undefined
                            }
                            onClick={() => {
                                onAddBuyer();
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon name="client" aria-hidden className={ICON_CLASS} />
                            Attach client
                        </DropdownMenuItem>
                    ) : null}
                </DropdownMenuGroup>

                {hasPrimaryActions && hasOwnerActions ? (
                    <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                ) : null}
                <DropdownMenuGroup aria-label="Owner actions">
                    {contact?.phoneDigits && contactPhoneLabel ? (
                        <DropdownMenuItem
                            className={ITEM_CLASS}
                            onClick={() => {
                                window.location.assign(formatTelUrl(contact.phoneDigits!));
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon name="phone" aria-hidden className={ICON_CLASS} />
                            Call owner
                        </DropdownMenuItem>
                    ) : null}

                    {contact?.onMessage ? (
                        <DropdownMenuItem
                            className={ITEM_CLASS}
                            onClick={() => {
                                contact.onMessage?.();
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon name="message" className={ICON_CLASS} aria-hidden />
                            Chat here
                        </DropdownMenuItem>
                    ) : null}

                    {onRemind ? (
                        <DropdownMenuItem
                            closeOnClick={false}
                            className={cn(ITEM_CLASS, "justify-between gap-3")}
                            disabled={!canRemind}
                            onClick={() => {
                                if (!canRemind) return;
                                onRemind();
                            }}
                        >
                            <span className="flex items-center gap-3 min-inline-0">
                                <PropertyMenuIcon name="bell" className={ICON_CLASS} aria-hidden />
                                Remind owner
                            </span>
                            <span
                                className={cn(
                                    "tabular body-xs shrink-0 font-semibold tracking-wide",
                                    canRemind ? "text-ink-muted" : "text-ink-subtle",
                                )}
                                aria-label={`${remindUsed} of ${remindersLimit} reminders used`}
                            >
                                {remindUsed}/{remindersLimit}
                            </span>
                        </DropdownMenuItem>
                    ) : null}

                    {onAttachOwner ? (
                        <DropdownMenuItem
                            className={ITEM_CLASS}
                            onClick={() => {
                                onAttachOwner();
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon name="owner" aria-hidden className={ICON_CLASS} />
                            {attachOwnerLabel}
                        </DropdownMenuItem>
                    ) : null}
                </DropdownMenuGroup>

                {(hasPrimaryActions || hasOwnerActions) && hasActivityActions ? (
                    <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                ) : null}
                <DropdownMenuGroup aria-label="Property activity">
                    {onAnalytics ? (
                        <DropdownMenuItem
                            className={ITEM_CLASS}
                            onClick={() => {
                                onAnalytics();
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon name="analytics" aria-hidden className={ICON_CLASS} />
                            View analytics
                        </DropdownMenuItem>
                    ) : null}

                    {onOpenTimeline ? (
                        <DropdownMenuItem className={ITEM_CLASS} onClick={onOpenTimeline}>
                            <PropertyMenuIcon name="history" aria-hidden className={ICON_CLASS} />
                            View timeline
                        </DropdownMenuItem>
                    ) : null}

                    {extraItems}
                </DropdownMenuGroup>

                {hasPrimaryActions || hasOwnerActions || hasActivityActions ? (
                    <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                ) : null}
                <DropdownMenuGroup aria-label="Share and save">
                    <DropdownMenuSub>
                        <DropdownMenuSubTrigger
                            className={cn(ITEM_CLASS, DISABLED_ITEM_CLASS)}
                            disabled={isDraft}
                            title={isDraft ? DRAFT_SHARE_HINT : undefined}
                        >
                            <PropertyMenuIcon name="share" aria-hidden className={ICON_CLASS} />
                            Share property
                        </DropdownMenuSubTrigger>
                        <DropdownMenuSubContent
                            className={cn(
                                MENU_SURFACE_CLASS,
                                "block-auto min-inline-48 before:hidden",
                            )}
                            sideOffset={16}
                            alignOffset={-4}
                        >
                            {channels.map((channel) => (
                                <DropdownMenuItem
                                    key={channel.id}
                                    // Code-run channels close the menu themselves
                                    // once they succeed; a dismissed share sheet
                                    // leaves it open.
                                    closeOnClick={!channel.action}
                                    className={ITEM_CLASS}
                                    onClick={() => void handleChannel(channel)}
                                >
                                    {channel.icon ? (
                                        <span
                                            className="
                                              flex shrink-0 items-center justify-center block-4
                                              inline-4
                                            "
                                            aria-hidden
                                        >
                                            <Icon
                                                icon={channel.icon}
                                                width={iconSizeFor(channel)}
                                                height={iconSizeFor(channel)}
                                            />
                                        </span>
                                    ) : (
                                        <PropertyMenuIcon
                                            name="share"
                                            aria-hidden
                                            className={ICON_CLASS}
                                        />
                                    )}
                                    {channel.label}
                                </DropdownMenuItem>
                            ))}

                            <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                            <DropdownMenuItem
                                closeOnClick={false}
                                className={ITEM_CLASS}
                                onClick={() => void copyLink()}
                            >
                                {copied ? (
                                    <PropertyMenuIcon
                                        name="check"
                                        aria-hidden
                                        className={ICON_CLASS}
                                    />
                                ) : (
                                    <PropertyMenuIcon
                                        name="link"
                                        aria-hidden
                                        className={ICON_CLASS}
                                    />
                                )}
                                {copied ? "Link copied" : "Copy link"}
                            </DropdownMenuItem>
                        </DropdownMenuSubContent>
                    </DropdownMenuSub>

                    {FEATURE_SAVED_PROPERTIES && onToggleSave ? (
                        <DropdownMenuItem
                            closeOnClick={false}
                            className={cn(ITEM_CLASS, DISABLED_ITEM_CLASS)}
                            disabled={isDraft}
                            title={isDraft ? DRAFT_SHARE_HINT : undefined}
                            onClick={() => {
                                if (isDraft) return;
                                onToggleSave();
                            }}
                        >
                            <PropertyMenuIcon
                                name={isSaved ? "bookmark-filled" : "bookmark"}
                                aria-hidden
                                className={ICON_CLASS}
                            />
                            {isSaved ? "Remove from saved" : "Save property"}
                        </DropdownMenuItem>
                    ) : null}
                </DropdownMenuGroup>

                {hasDestructiveActions ? (
                    <DropdownMenuSeparator className={SEPARATOR_CLASS} />
                ) : null}
                <DropdownMenuGroup aria-label="Destructive actions">
                    {onCancelRequest ? (
                        <DropdownMenuItem
                            variant="destructive"
                            className={cn(
                                ITEM_CLASS,
                                `
                              text-danger!
                              focus:bg-danger-soft! focus:text-danger!
                              data-highlighted:bg-danger-soft! data-highlighted:text-danger!
                              focus:[&>svg]:text-danger!
                              data-highlighted:[&>svg]:text-danger!
                            `,
                            )}
                            onClick={onCancelRequest}
                        >
                            <PropertyMenuIcon
                                name="cancel"
                                className="menu-stroke-icon is-danger shrink-0 block-4.5 inline-4.5"
                                aria-hidden
                            />
                            Cancel request
                        </DropdownMenuItem>
                    ) : null}

                    {onStopRepresenting ? (
                        <DropdownMenuItem
                            variant="destructive"
                            className={cn(
                                ITEM_CLASS,
                                `
                              text-danger!
                              focus:bg-danger-soft! focus:text-danger!
                              data-highlighted:bg-danger-soft! data-highlighted:text-danger!
                              focus:[&>svg]:text-danger!
                              data-highlighted:[&>svg]:text-danger!
                            `,
                            )}
                            onClick={() => {
                                onStopRepresenting();
                                setOpen(false);
                            }}
                        >
                            <PropertyMenuIcon
                                name="cancel"
                                className="menu-stroke-icon is-danger shrink-0 block-4.5 inline-4.5"
                                aria-hidden
                            />
                            {stopRepresentingLabel}
                        </DropdownMenuItem>
                    ) : null}

                    {onDelete ? (
                        <DangerMenuItem
                            label="Delete listing"
                            icon="trash"
                            onSelect={() => {
                                setOpen(false);
                                onDelete();
                            }}
                        />
                    ) : null}
                </DropdownMenuGroup>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
