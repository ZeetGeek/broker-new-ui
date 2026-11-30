"use client";

import { useCallback, useMemo, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";
import { ownerInvitesApi } from "@/lib/api/owner-invites";
import { propertiesApi } from "@/lib/api/properties";
import {
    findPendingBrokerRepresentationId,
    findPendingOwnerInvitationId,
    representativeApi,
} from "@/lib/api/representative";
import { brokerOwnerListingDetailHref } from "@/lib/routes/broker";

import toast from "@/components/shared/app-toast";
import { PropertyCard } from "@/components/shared/property-card";
import { WindowVirtualGrid } from "@/components/shared/window-virtual-grid";

import { FEATURE_SAVED_PROPERTIES } from "@/config";
import { useChat } from "@/features/chat/chat-provider";
import type { ChatPeer } from "@/features/chat/types";
import { REMINDER_LIMIT } from "@/features/properties/my-requests/types";
import {
    PENDING_REMINDER_COUNTS_QUERY_KEY,
    usePendingReminderCounts,
} from "@/features/properties/my-requests/use-pending-reminder-counts";
import { BrowseRequestTimelineDialog } from "@/features/properties/owner-listings/browse-request-timeline-dialog";
import { isNewInServiceAreas } from "@/features/properties/owner-listings/count-new-listings-this-week";
import { OWNER_LISTINGS_GRID_CLASS } from "@/features/properties/owner-listings/owner-listings-grid-class";
import { toBrowsePropertyCardListing } from "@/features/properties/owner-listings/to-browse-property-card";
import type { OwnerListingItem } from "@/features/properties/owner-listings/types";
import { SAVED_PROPERTIES_QUERY_KEY } from "@/features/properties/saved-properties/saved-properties-query";
import {
    showDuplicateRequestToast,
    showRepresentationRequestError,
} from "@/features/representation/request-toast";
export type OwnerListingsGridProps = {
    items: OwnerListingItem[];
    /** Broker's service areas — listings new in these get the highlighted card. */
    serviceAreas?: string[];
};

const NO_SERVICE_AREAS: string[] = [];

const GRID_BREAKPOINTS = [
    { minWidth: 640, columns: 2 },
    { minWidth: 768, columns: 3 },
    { minWidth: 1024, columns: 4 },
    { minWidth: 1280, columns: 5 },
];

/** `false` cancelled locally; `true` requested but id unknown; a string is the pending id. */
type RequestOverride = string | false | true;

/** `false` declined; `"accepted"` accepted; a string is the pending invitation id. */
type InviteOverride = string | false | "accepted";

type BusyKind = "request" | "cancel" | "remind" | "accept" | "invite-cancel" | "bookmark";

function mutationErrorMessage(error: unknown, fallback: string): string {
    if (error instanceof ApiError) return error.message;
    if (error instanceof Error) return error.message;
    return fallback;
}

function initialRequestOverrides(items: OwnerListingItem[]): Record<string, RequestOverride> {
    return Object.fromEntries(
        items
            .filter((item) => item.pendingRepresentationId)
            .map((item) => [item.id, item.pendingRepresentationId!]),
    );
}

function initialInviteOverrides(items: OwnerListingItem[]): Record<string, InviteOverride> {
    return Object.fromEntries(
        items
            .filter((item) => item.pendingInvitationId)
            .map((item) => [item.id, item.pendingInvitationId!]),
    );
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

export function OwnerListingsGrid({
    items,
    serviceAreas = NO_SERVICE_AREAS,
}: OwnerListingsGridProps) {
    const queryClient = useQueryClient();
    const { openChat } = useChat();
    const serviceAreaSet = useMemo(() => new Set(serviceAreas), [serviceAreas]);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [busyKind, setBusyKind] = useState<BusyKind | null>(null);
    const [requestOverrides, setRequestOverrides] = useState<Record<string, RequestOverride>>(() =>
        initialRequestOverrides(items),
    );
    const [inviteOverrides, setInviteOverrides] = useState<Record<string, InviteOverride>>(() =>
        initialInviteOverrides(items),
    );
    // Optimistic overrides until the next browse refetch.
    const [savedOverrides, setSavedOverrides] = useState<Record<string, boolean>>({});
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

    const isSaved = useCallback(
        (item: OwnerListingItem): boolean => savedOverrides[item.id] ?? item.isBookmarked,
        [savedOverrides],
    );

    const handleToggleSave = useCallback(
        async (item: OwnerListingItem) => {
            if (!FEATURE_SAVED_PROPERTIES) return;
            if (busyId === item.id && busyKind === "bookmark") return;

            const nextSaved = !isSaved(item);
            setSavedOverrides((prev) => ({ ...prev, [item.id]: nextSaved }));
            setBusyId(item.id);
            setBusyKind("bookmark");
            try {
                if (nextSaved) {
                    await propertiesApi.bookmark(item.id);
                    toast.message("property-saved");
                } else {
                    await propertiesApi.unbookmark(item.id);
                    toast.success("Removed from saved properties");
                }
                void queryClient.invalidateQueries({ queryKey: SAVED_PROPERTIES_QUERY_KEY });
            } catch (error) {
                setSavedOverrides((prev) => ({ ...prev, [item.id]: !nextSaved }));
                toast.error(
                    mutationErrorMessage(error, "Couldn't update saved properties. Try again."),
                );
            } finally {
                setBusyId(null);
                setBusyKind(null);
            }
        },
        [busyId, busyKind, isSaved, queryClient],
    );

    const representationIdFor = useCallback(
        (item: OwnerListingItem): string | undefined => {
            const override = requestOverrides[item.id];
            if (override === false) return undefined;
            if (typeof override === "string") return override;
            return item.pendingRepresentationId;
        },
        [requestOverrides],
    );

    const invitationIdFor = useCallback(
        (item: OwnerListingItem): string | undefined => {
            const override = inviteOverrides[item.id];
            if (override === false || override === "accepted") return undefined;
            if (typeof override === "string") return override;
            return item.pendingInvitationId;
        },
        [inviteOverrides],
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

    const isInvitePending = useCallback(
        (item: OwnerListingItem): boolean => {
            const override = inviteOverrides[item.id];
            if (override === false || override === "accepted") return false;
            if (typeof override === "string") return true;
            return Boolean(item.isInvitePending);
        },
        [inviteOverrides],
    );

    const isRepresenting = useCallback(
        (item: OwnerListingItem): boolean => {
            if (inviteOverrides[item.id] === "accepted") return true;
            return Boolean(item.isRepresenting);
        },
        [inviteOverrides],
    );

    const handleRequest = useCallback(
        async (item: OwnerListingItem) => {
            if (hasRequested(item)) {
                showDuplicateRequestToast();
                return;
            }
            if (busyId || isRepresenting(item) || isInvitePending(item)) {
                return;
            }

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
        [busyId, hasRequested, isInvitePending, isRepresenting, queryClient],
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
                    if (representationId) {
                        const pendingId = representationId;
                        setRequestOverrides((prev) => ({ ...prev, [item.id]: pendingId }));
                    }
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

    const resolveInvitationId = useCallback(
        async (item: OwnerListingItem): Promise<string | undefined> => {
            let invitationId = invitationIdFor(item);
            if (!invitationId) {
                invitationId = await findPendingOwnerInvitationId(item.id);
                if (invitationId) {
                    const pendingId = invitationId;
                    setInviteOverrides((prev) => ({ ...prev, [item.id]: pendingId }));
                }
            }
            return invitationId;
        },
        [invitationIdFor],
    );

    const handleAcceptInvite = useCallback(
        async (item: OwnerListingItem) => {
            if (busyId || !isInvitePending(item)) return;

            setBusyId(item.id);
            setBusyKind("accept");
            try {
                const invitationId = await resolveInvitationId(item);
                if (!invitationId) {
                    toast.error("Couldn't accept invitation. Try again.");
                    return;
                }
                await ownerInvitesApi.accept(invitationId);
                setInviteOverrides((prev) => ({ ...prev, [item.id]: "accepted" }));
                toast.message("request-approved", { title: "Invitation accepted" });
            } catch (error) {
                toast.error(mutationErrorMessage(error, "Couldn't accept invitation. Try again."));
            } finally {
                setBusyId(null);
                setBusyKind(null);
            }
        },
        [busyId, isInvitePending, resolveInvitationId],
    );

    const handleCancelInvite = useCallback(
        async (item: OwnerListingItem) => {
            if (busyId || !isInvitePending(item)) return;

            setBusyId(item.id);
            setBusyKind("invite-cancel");
            try {
                const invitationId = await resolveInvitationId(item);
                if (!invitationId) {
                    toast.error("Couldn't decline invitation. Try again.");
                    return;
                }
                await ownerInvitesApi.decline(invitationId);
                setInviteOverrides((prev) => ({ ...prev, [item.id]: false }));
                toast.success("Invitation declined");
            } catch (error) {
                toast.error(mutationErrorMessage(error, "Couldn't decline invitation. Try again."));
            } finally {
                setBusyId(null);
                setBusyKind(null);
            }
        },
        [busyId, isInvitePending, resolveInvitationId],
    );

    return (
        <>
            <WindowVirtualGrid
                gridClassName={OWNER_LISTINGS_GRID_CLASS}
                items={items}
                getKey={(item) => item.id}
                estimateRowHeight={520}
                gap="card-grid"
                breakpoints={GRID_BREAKPOINTS}
                ariaLabel="Marketplace"
                renderItem={(item, index) => {
                    const listing = toBrowsePropertyCardListing(item);
                    const requested = hasRequested(item);
                    const invitePending = isInvitePending(item);
                    const representing = isRepresenting(item);
                    const pendingRepresentationId = representationIdFor(item);
                    const isBusy = busyId === item.id;
                    const inviteActionPending =
                        isBusy && busyKind === "accept"
                            ? "accept"
                            : isBusy && busyKind === "invite-cancel"
                              ? "cancel"
                              : undefined;

                    return (
                        <PropertyCard
                            variant="browse"
                            listing={{
                                ...listing,
                                hasRequested: requested,
                                isInvitePending: invitePending,
                                isRepresenting: representing,
                                pendingRepresentationId,
                            }}
                            detailsHref={brokerOwnerListingDetailHref(item.id)}
                            priority={index === 0}
                            imageSizes="(min-width: 1280px) 20vw, (min-width: 1024px) 25vw, (min-width: 768px) 33vw, (min-width: 640px) 50vw, 100vw"
                            isRequestPending={isBusy && busyKind === "request"}
                            isCancelPending={isBusy && busyKind === "cancel"}
                            isRemindPending={isBusy && busyKind === "remind"}
                            inviteActionPending={inviteActionPending}
                            onRequest={() => void handleRequest(item)}
                            onCancelRequest={
                                requested ? () => void handleCancelRequest(item) : undefined
                            }
                            onRemind={requested ? () => void handleRemind(item) : undefined}
                            canRemind={remindersUsedFor(item) < REMINDER_LIMIT}
                            remindersUsed={remindersUsedFor(item)}
                            remindersLimit={REMINDER_LIMIT}
                            onChat={requested ? () => void handleOpenChat(item) : undefined}
                            onOpenTimeline={
                                requested
                                    ? () =>
                                          setTimelineTarget({
                                              propertyId: item.id,
                                              representationId: pendingRepresentationId,
                                              ownerName: item.ownerName,
                                          })
                                    : undefined
                            }
                            onAcceptInvite={
                                invitePending ? () => void handleAcceptInvite(item) : undefined
                            }
                            onCancelInvite={
                                invitePending ? () => void handleCancelInvite(item) : undefined
                            }
                            isSaved={isSaved(item)}
                            onToggleSave={
                                FEATURE_SAVED_PROPERTIES ? () => handleToggleSave(item) : undefined
                            }
                            isNewInYourArea={isNewInServiceAreas(item, serviceAreaSet)}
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
