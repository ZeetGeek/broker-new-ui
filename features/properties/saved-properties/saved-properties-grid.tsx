"use client";

import { useCallback, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";
import { findPendingBrokerRepresentationId, representativeApi } from "@/lib/api/representative";
import { brokerOwnerListingDetailHref, brokerPropertyDetailHref } from "@/lib/routes/broker";

import toast from "@/components/shared/app-toast";
import { PropertyCard } from "@/components/shared/property-card";
import { WindowVirtualGrid } from "@/components/shared/window-virtual-grid";

import { FEATURE_PLATFORM_OWNER } from "@/config";
import { useChat } from "@/features/chat/chat-provider";
import type { ChatPeer } from "@/features/chat/types";
import { REMINDER_LIMIT } from "@/features/properties/my-requests/types";
import {
    PENDING_REMINDER_COUNTS_QUERY_KEY,
    usePendingReminderCounts,
} from "@/features/properties/my-requests/use-pending-reminder-counts";
import { BrowseRequestTimelineDialog } from "@/features/properties/owner-listings/browse-request-timeline-dialog";
import { toBrowsePropertyCardListing } from "@/features/properties/owner-listings/to-browse-property-card";
import type { OwnerListingItem } from "@/features/properties/owner-listings/types";
import type { SavedProperty } from "@/features/properties/saved-properties/map-saved-property";
import { toOwnedPropertyCardListing } from "@/features/properties/your-listings/to-owned-property-card";
import {
    showDuplicateRequestToast,
    showRepresentationRequestError,
} from "@/features/representation/request-toast";

const GRID_BREAKPOINTS = [
    { minWidth: 640, columns: 2 },
    { minWidth: 768, columns: 3 },
    { minWidth: 1024, columns: 4 },
    { minWidth: 1280, columns: 5 },
];

type RequestOverride = string | false | true;
type BusyKind = "request" | "cancel" | "remind";

function mutationErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof ApiError) return error.message;
    if (error instanceof Error) return error.message;
    return fallback;
}

function browseChatPeer(item: OwnerListingItem, representationId: string): ChatPeer {
    return {
        id: representationId,
        name: item.ownerName,
        avatarUrl: item.ownerAvatarUrl,
        roleLabel: item.title,
        representationId,
        mySide: "broker",
        canSend: true,
        closed: false,
    };
}

type SavedPropertiesGridProps = {
    items: SavedProperty[];
    onUnsave: (id: string) => void;
};

function SavedOwnPropertyCard({
    item,
    index,
    onUnsave,
}: {
    item: Extract<SavedProperty, { source: "your-listing" }>;
    index: number;
    onUnsave: (id: string) => void;
}) {
    return (
        <PropertyCard
            variant="owned"
            listing={toOwnedPropertyCardListing(item.listing)}
            detailsHref={brokerPropertyDetailHref(item.id)}
            priority={index === 0}
            imageSizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
            isSaved
            onToggleSave={() => onUnsave(item.id)}
        />
    );
}

export function SavedPropertiesGrid(props: SavedPropertiesGridProps) {
    if (FEATURE_PLATFORM_OWNER) return <MarketplaceSavedPropertiesGrid {...props} />;

    // Do not mount the marketplace's representation queries or chat hooks in this phase.
    return (
        <WindowVirtualGrid
            items={props.items.filter((item) => item.source === "your-listing")}
            getKey={(item) => item.id}
            estimateRowHeight={520}
            gap="card-grid"
            breakpoints={GRID_BREAKPOINTS}
            ariaLabel="Saved properties"
            renderItem={(item, index) => (
                <SavedOwnPropertyCard item={item} index={index} onUnsave={props.onUnsave} />
            )}
        />
    );
}

function MarketplaceSavedPropertiesGrid({ items, onUnsave }: SavedPropertiesGridProps) {
    const { openChat } = useChat();
    const queryClient = useQueryClient();
    const [busyId, setBusyId] = useState<string | null>(null);
    const [busyKind, setBusyKind] = useState<BusyKind | null>(null);
    const [requestOverrides, setRequestOverrides] = useState<Record<string, RequestOverride>>({});
    const serverReminderCounts = usePendingReminderCounts();
    /** Reminder counts changed on this page, until the server list refetches. */
    const [remindCounts, setRemindCounts] = useState<Record<string, number>>({});
    const remindersUsedFor = useCallback(
        (item: OwnerListingItem): number =>
            remindCounts[item.id] ?? serverReminderCounts.get(item.id) ?? 0,
        [remindCounts, serverReminderCounts],
    );
    const [timelineTarget, setTimelineTarget] = useState<{
        propertyId: string;
        representationId?: string;
        ownerName: string;
    } | null>(null);

    const representationIdFor = useCallback(
        (item: OwnerListingItem): string | undefined => {
            const override = requestOverrides[item.id];
            if (override === false) return undefined;
            if (typeof override === "string") return override;
            return item.pendingRepresentationId;
        },
        [requestOverrides],
    );

    const hasRequested = useCallback(
        (item: OwnerListingItem): boolean => {
            const override = requestOverrides[item.id];
            if (override === false) return false;
            if (override === true || typeof override === "string") return true;
            return item.hasRequested;
        },
        [requestOverrides],
    );

    const handleRequest = useCallback(
        async (item: OwnerListingItem) => {
            if (hasRequested(item)) {
                showDuplicateRequestToast();
                return;
            }
            if (busyId || item.isRepresenting || item.isInvitePending) return;

            setBusyId(item.id);
            setBusyKind("request");
            try {
                const representation = await representativeApi.requestRepresentation(item.id);
                setRequestOverrides((prev) => ({
                    ...prev,
                    [item.id]: representation.id || true,
                }));
                setRemindCounts((prev) => ({ ...prev, [item.id]: 0 }));
                void queryClient.invalidateQueries({ queryKey: PENDING_REMINDER_COUNTS_QUERY_KEY });
                toast.message("request-sent");
            } catch (error) {
                showRepresentationRequestError(error);
            } finally {
                setBusyId(null);
                setBusyKind(null);
            }
        },
        [busyId, hasRequested, queryClient],
    );

    const handleCancelRequest = useCallback(
        async (item: OwnerListingItem) => {
            if (busyId || !hasRequested(item)) return;

            setBusyId(item.id);
            setBusyKind("cancel");
            try {
                let representationId = representationIdFor(item);
                if (!representationId) {
                    representationId = await findPendingBrokerRepresentationId(item.id);
                }
                if (!representationId) {
                    toast.error("Couldn't withdraw request. Try again.");
                    return;
                }
                await representativeApi.withdraw(representationId);
                setRequestOverrides((prev) => ({ ...prev, [item.id]: false }));
                setRemindCounts((prev) => ({ ...prev, [item.id]: 0 }));
                void queryClient.invalidateQueries({ queryKey: PENDING_REMINDER_COUNTS_QUERY_KEY });
                toast.message("request-cancelled");
            } catch (error) {
                toast.error(mutationErrorMessage(error, "Couldn't withdraw request. Try again."));
            } finally {
                setBusyId(null);
                setBusyKind(null);
            }
        },
        [busyId, hasRequested, queryClient, representationIdFor],
    );

    const handleRemind = useCallback(
        async (item: OwnerListingItem) => {
            if (busyId || !hasRequested(item)) return;
            const used = remindersUsedFor(item);
            if (used >= REMINDER_LIMIT) return;

            setBusyId(item.id);
            setBusyKind("remind");
            try {
                let representationId = representationIdFor(item);
                if (!representationId) {
                    representationId = await findPendingBrokerRepresentationId(item.id);
                    if (representationId) {
                        const pendingId = representationId;
                        setRequestOverrides((prev) => ({ ...prev, [item.id]: pendingId }));
                    }
                }
                if (!representationId) {
                    toast.error("Couldn't send reminder. Try again.");
                    return;
                }
                const updated = await representativeApi.remind(representationId);
                const nextUsed = Math.min(REMINDER_LIMIT, updated.reminderCount ?? used + 1);
                setRemindCounts((prev) => ({ ...prev, [item.id]: nextUsed }));
                void queryClient.invalidateQueries({ queryKey: PENDING_REMINDER_COUNTS_QUERY_KEY });
                toast.message("reminder-sent", {
                    detail:
                        nextUsed >= REMINDER_LIMIT
                            ? `You've used all ${REMINDER_LIMIT} reminders.`
                            : `${nextUsed} of ${REMINDER_LIMIT} reminders used.`,
                });
            } catch (error) {
                toast.error(mutationErrorMessage(error, "Couldn't send reminder. Try again."));
            } finally {
                setBusyId(null);
                setBusyKind(null);
            }
        },
        [busyId, hasRequested, queryClient, remindersUsedFor, representationIdFor],
    );

    const handleOpenChat = useCallback(
        async (item: OwnerListingItem) => {
            if (!hasRequested(item)) return;

            let representationId = representationIdFor(item);
            if (!representationId) {
                representationId = await findPendingBrokerRepresentationId(item.id);
                if (representationId) {
                    const pendingId = representationId;
                    setRequestOverrides((prev) => ({ ...prev, [item.id]: pendingId }));
                }
            }
            if (!representationId) {
                toast.error("Couldn't open chat. Try again.");
                return;
            }
            openChat(browseChatPeer(item, representationId));
        },
        [hasRequested, openChat, representationIdFor],
    );

    return (
        <>
            <WindowVirtualGrid
                items={items}
                getKey={(item) => item.id}
                estimateRowHeight={520}
                gap="card-grid"
                breakpoints={GRID_BREAKPOINTS}
                ariaLabel="Saved properties"
                renderItem={(item, index) => {
                    if (item.source === "your-listing") {
                        return (
                            <SavedOwnPropertyCard item={item} index={index} onUnsave={onUnsave} />
                        );
                    }

                    const listing = toBrowsePropertyCardListing(item.listing);
                    const requested = hasRequested(item.listing);
                    const pendingRepresentationId = representationIdFor(item.listing);
                    const canAsk =
                        !item.listing.isRepresenting && !requested && !item.listing.isInvitePending;

                    return (
                        <PropertyCard
                            variant="browse"
                            listing={{
                                ...listing,
                                hasRequested: requested,
                                pendingRepresentationId,
                            }}
                            detailsHref={brokerOwnerListingDetailHref(item.id)}
                            priority={index === 0}
                            imageSizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 20vw"
                            isRequestPending={busyId === item.id && busyKind === "request"}
                            isCancelPending={busyId === item.id && busyKind === "cancel"}
                            isRemindPending={busyId === item.id && busyKind === "remind"}
                            onRequest={canAsk ? () => void handleRequest(item.listing) : undefined}
                            onCancelRequest={
                                requested ? () => void handleCancelRequest(item.listing) : undefined
                            }
                            onRemind={requested ? () => void handleRemind(item.listing) : undefined}
                            canRemind={remindersUsedFor(item.listing) < REMINDER_LIMIT}
                            remindersUsed={remindersUsedFor(item.listing)}
                            remindersLimit={REMINDER_LIMIT}
                            onChat={requested ? () => void handleOpenChat(item.listing) : undefined}
                            onOpenTimeline={
                                requested
                                    ? () =>
                                          setTimelineTarget({
                                              propertyId: item.listing.id,
                                              representationId: pendingRepresentationId,
                                              ownerName: item.listing.ownerName,
                                          })
                                    : undefined
                            }
                            isSaved
                            onToggleSave={() => onUnsave(item.id)}
                        />
                    );
                }}
            />
            <BrowseRequestTimelineDialog
                open={timelineTarget != null}
                onOpenChange={(open) => {
                    if (!open) setTimelineTarget(null);
                }}
                propertyId={timelineTarget?.propertyId ?? ""}
                representationId={timelineTarget?.representationId}
                ownerName={timelineTarget?.ownerName}
            />
        </>
    );
}
