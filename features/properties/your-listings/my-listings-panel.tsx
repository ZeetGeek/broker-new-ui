"use client";

import { useCallback, useMemo, useState } from "react";

import { type InfiniteData, useQuery, useQueryClient } from "@tanstack/react-query";

import { myListingsApi, type MyListingsSummary } from "@/lib/api/my-listings";
import { representativeApi } from "@/lib/api/representative";
import { summarizePropertyBrokers } from "@/lib/format/property-brokers";
import { propertyDraftKey, removePropertyDraft } from "@/lib/properties/form-draft-storage";
import { useInfiniteItems } from "@/hooks/use-infinite-items";

import { EmptyStateAction } from "@/components/empty-state";
import { PortalSectionNav } from "@/components/layout/portal-section-nav";
import toast from "@/components/shared/app-toast";
import { EmptyState } from "@/components/shared/empty-state";
import { AlertCircle, RefreshCw } from "@/components/shared/icons";
import { InfiniteListStatus } from "@/components/shared/infinite-list-status";
import { Button } from "@/components/ui/button";

import { AttachBuyersModal } from "@/features/properties/my-requests/attach-buyers-modal";
import { PropertyDeleteDialog } from "@/features/properties/property-detail/property-delete-dialog";
import { PropertyFormDialog } from "@/features/properties/property-form/property-form-dialog";
import { showPropertyRemovedToast } from "@/features/properties/property-toast";
import { AttachExclusiveOwnerModal } from "@/features/properties/your-listings/attach-exclusive-owner-modal";
import { hasActiveMyListingsFilters } from "@/features/properties/your-listings/filter-my-listings";
import { InvitePropertyBrokerModal } from "@/features/properties/your-listings/invite-property-broker-modal";
import { MyListingsEmpty } from "@/features/properties/your-listings/my-listings-empty";
import { MyListingsGrid } from "@/features/properties/your-listings/my-listings-grid";
import { MyListingsHeader } from "@/features/properties/your-listings/my-listings-header";
import {
    MyListingsAddFab,
    MyListingsIntro,
} from "@/features/properties/your-listings/my-listings-intro";
import { MyListingsResultsSkeleton } from "@/features/properties/your-listings/my-listings-skeleton";
import type { MyListingItem, MyListingsResult } from "@/features/properties/your-listings/types";
import { useMoveDevicePinsToServer } from "@/features/properties/your-listings/use-move-device-pins-to-server";
import { useMyListingsFilters } from "@/features/properties/your-listings/use-my-listings-filters";
import { useShortcut } from "@/features/shortcuts/use-shortcut";
import { useAppSelector } from "@/store/hooks";

import skeletonStyles from "./my-listings-skeleton.module.css";

export function MyListingsPanel({ portal = "broker" }: { portal?: "broker" | "owner" }) {
    const queryClient = useQueryClient();
    const userId = useAppSelector((state) => state.auth.user?.id);
    const pinsEnabled = portal === "broker" && Boolean(userId);
    useMoveDevicePinsToServer(pinsEnabled ? userId : undefined);
    /**
     * Pins live on the server and order the list there. While a pin request is
     * in flight the icon flips at once; the refetch then moves the card.
     */
    const [pinOverrides, setPinOverrides] = useState<Record<string, boolean>>({});
    const togglePin = useCallback(
        async (listing: MyListingItem) => {
            if (!pinsEnabled || listing.id in pinOverrides) return;
            const next = !listing.isPinned;
            setPinOverrides((current) => ({ ...current, [listing.id]: next }));
            try {
                await myListingsApi.setPinned(listing.id, next);
                toast.message(next ? "property-pinned" : "property-unpinned");
                await queryClient.invalidateQueries({ queryKey: ["my-listings", portal] });
            } catch {
                toast.error(
                    next
                        ? "Couldn't pin this property. Try again."
                        : "Couldn't unpin this property. Try again.",
                );
            } finally {
                setPinOverrides((current) => {
                    const rest = { ...current };
                    delete rest[listing.id];
                    return rest;
                });
            }
        },
        [pinsEnabled, pinOverrides, queryClient, portal],
    );
    const { filters, setFilters, clearFilters, scopeReady } = useMyListingsFilters(
        portal === "broker",
    );
    const [addOpen, setAddOpen] = useState(false);
    const [clientListing, setClientListing] = useState<MyListingItem | null>(null);
    const [clientAttachOpen, setClientAttachOpen] = useState(false);
    const [editingListing, setEditingListing] = useState<MyListingItem | null>(null);
    const [deletingListing, setDeletingListing] = useState<MyListingItem | null>(null);
    const [deleteBusy, setDeleteBusy] = useState(false);
    const [deleteError, setDeleteError] = useState<string | null>(null);
    const [restoringId, setRestoringId] = useState<string | null>(null);
    const isDeletedView = filters.status === "deleted";
    /** Kept after close so the modal can animate out with its listing intact. */
    const [ownerListing, setOwnerListing] = useState<MyListingItem | null>(null);
    const [isOwnerAttachOpen, setIsOwnerAttachOpen] = useState(false);
    const [brokerListing, setBrokerListing] = useState<MyListingItem | null>(null);
    const [isBrokerInviteOpen, setIsBrokerInviteOpen] = useState(false);
    const [brokerInviteSession, setBrokerInviteSession] = useState(0);

    const isOwnerPortal = portal === "owner";
    const representations = useQuery({
        queryKey: ["owner-property-representations"],
        queryFn: () => representativeApi.ownerList(),
        enabled: isOwnerPortal,
        staleTime: 30_000,
        refetchInterval: isOwnerPortal ? 60_000 : false,
    });
    const brokersByProperty = useMemo(
        () => summarizePropertyBrokers(representations.data ?? [], representations.dataUpdatedAt),
        [representations.data, representations.dataUpdatedAt],
    );
    const brokerSummaryState = representations.isError
        ? "error"
        : representations.isPending
          ? "loading"
          : "ready";

    const infiniteFilters = useMemo(() => ({ ...filters, page: 1 }), [filters]);
    const query = useInfiniteItems({
        queryKey: ["my-listings", portal, userId, infiniteFilters],
        enabled: scopeReady,
        // Search / filter / sort changes dim the current list instead of wiping it.
        keepPrevious: true,
        queryFn: async ({ cursor, signal }) => {
            const result = await myListingsApi.list(
                { ...infiniteFilters, page: cursor ? Number(cursor) : 1 },
                signal,
                {
                    // Each page brings the clients of its own listings. Owners have
                    // no client book, and deleted listings show no clients.
                    withAttachedClients: !isOwnerPortal && !isDeletedView,
                    pinnedFirst: pinsEnabled,
                },
            );
            return {
                ...result,
                nextCursor: result.page < result.totalPages ? String(result.page + 1) : null,
            };
        },
    });

    const items = useMemo(
        () =>
            query.items.map((item) => ({
                ...item,
                ...(item.id in pinOverrides ? { isPinned: pinOverrides[item.id] } : null),
            })),
        [query.items, pinOverrides],
    );
    const summaryQuery = useQuery<MyListingsSummary>({
        queryKey: ["my-listings-summary", portal],
        queryFn: () => myListingsApi.summary(),
    });
    const summary = summaryQuery.data ?? null;
    // Sorting changes order, not whether properties match this view.
    const hasActiveFilters = hasActiveMyListingsFilters({ ...filters, sort: "newest" });
    // Tab counts follow the filters, so a tab never promises rows it won't show.
    // The headline and first-run check keep using the whole inventory above.
    const countFilters = useMemo<typeof filters>(
        () => ({ ...filters, status: "", sort: "newest", page: 1 }),
        [filters],
    );
    const filteredSummaryQuery = useQuery<MyListingsSummary>({
        queryKey: ["my-listings-summary", portal, "filtered", countFilters],
        queryFn: ({ signal }) => myListingsApi.summary(countFilters, signal),
        enabled: scopeReady && hasActiveFilters,
    });
    const tabSummaryQuery = hasActiveFilters ? filteredSummaryQuery : summaryQuery;
    const refreshListings = useCallback(() => {
        void queryClient.invalidateQueries({ queryKey: ["people-filter-options", "my-listings"] });
        void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
        void queryClient.invalidateQueries({ queryKey: ["my-listings-summary"] });
    }, [queryClient]);

    useShortcut("add_property", () => setAddOpen(true), { portal, enabled: isOwnerPortal });

    /**
     * Takes a deleted or restored listing out of the current view at once. The
     * refetch that follows can take seconds on mobile data, and until then the
     * card stayed clickable after the toast said it was gone.
     */
    const dropFromLoadedLists = useCallback(
        (propertyId: string) => {
            queryClient.setQueriesData<InfiniteData<MyListingsResult>>(
                { queryKey: ["my-listings", portal] },
                (data) => {
                    if (!data?.pages.some((page) => page.items.some((i) => i.id === propertyId)))
                        return data;
                    return {
                        ...data,
                        pages: data.pages.map((page) => ({
                            ...page,
                            items: page.items.filter((item) => item.id !== propertyId),
                            total: Math.max(0, page.total - 1),
                        })),
                    };
                },
            );
        },
        [queryClient, portal],
    );

    const confirmDelete = useCallback(async () => {
        if (!deletingListing) return;
        setDeleteBusy(true);
        setDeleteError(null);
        try {
            if (isDeletedView) {
                await myListingsApi.removePermanently(deletingListing.id);
                // Form fields the API does not store live on this device per
                // listing; nothing can open them once the listing is gone.
                if (userId)
                    void removePropertyDraft(
                        propertyDraftKey(userId, portal, deletingListing.id, "extra"),
                    ).catch(() => undefined);
            } else await myListingsApi.remove(deletingListing.id);
            dropFromLoadedLists(deletingListing.id);
            setDeletingListing(null);
            if (isDeletedView) toast.success("Property deleted permanently");
            else showPropertyRemovedToast(deletingListing.id, refreshListings);
            refreshListings();
        } catch (error) {
            // Kept in the open dialog: a toast vanishes before it is read.
            setDeleteError(
                error instanceof Error ? error.message : "Couldn't delete property. Try again.",
            );
        } finally {
            setDeleteBusy(false);
        }
    }, [deletingListing, refreshListings, isDeletedView, dropFromLoadedLists, userId, portal]);

    const restoreListing = useCallback(
        async (listing: MyListingItem) => {
            setRestoringId(listing.id);
            try {
                await myListingsApi.restore(listing.id);
                dropFromLoadedLists(listing.id);
                toast.message("property-restored");
                refreshListings();
            } catch (error) {
                toast.error(
                    error instanceof Error
                        ? error.message
                        : "Couldn't restore property. Try again.",
                );
            } finally {
                setRestoringId(null);
            }
        },
        [refreshListings, dropFromLoadedLists],
    );

    const loading = !scopeReady || query.isPending;
    /** One outage fails the list, summary and client details together; retry all of them. */
    const retryAfterError = () => {
        void query.refetch();
        if (summaryQuery.isError) void summaryQuery.refetch();
        if (filteredSummaryQuery.isError) void filteredSummaryQuery.refetch();
    };
    // After a filter / search / status change the previous results stay on
    // screen (dimmed) until the new page arrives. Their count and their "no
    // listings" message belong to the old filters, so neither is shown then.
    const showingPreviousResults = query.isPlaceholderData;
    // A page still shows when its client details fail; say so once.
    const clientsUnavailable =
        !isOwnerPortal &&
        !isDeletedView &&
        (query.data?.pages.some((page) => page.clientsUnavailable) ?? false);
    const inventoryTotal = summary?.total ?? 0;
    const isFirstRunEmpty =
        !loading &&
        !query.isError &&
        (filters.status === "published" || filters.status === "draft") &&
        query.items.length === 0 &&
        !hasActiveFilters &&
        summary != null &&
        inventoryTotal === 0;

    const emptyVariant = (() => {
        if (hasActiveFilters) return "filtered" as const;
        if (isDeletedView) return "no_deleted" as const;
        // Each status keeps its own message, even when the entire inventory is empty.
        if (filters.status === "sold") return "no_sold" as const;
        if (filters.status === "draft") return "no_draft" as const;
        if (filters.status === "published") return "no_published" as const;
        return "first_run" as const;
    })();

    return (
        <div className="flex flex-col gap-4 sm:gap-6">
            <PortalSectionNav>
                <MyListingsIntro
                    summary={summary}
                    resultTotal={query.total}
                    status={filters.status}
                    hasActiveFilters={hasActiveFilters}
                    // Until the first page arrives its total is 0, which would read
                    // as "No published listings yet".
                    isLoading={summaryQuery.isPending || showingPreviousResults || loading}
                    // The results area reports a list failure with its own retry;
                    // this line is about the counts, which used to fail silently.
                    hasError={summaryQuery.isError}
                />
            </PortalSectionNav>

            <MyListingsHeader
                showPeopleFilters={!isOwnerPortal}
                filters={filters}
                onFiltersChange={setFilters}
                summary={tabSummaryQuery.data ?? null}
                isLoading={tabSummaryQuery.isPending}
                isInitialLoading={!scopeReady && summaryQuery.isPending}
                onAddProperty={isFirstRunEmpty ? undefined : () => setAddOpen(true)}
            />

            <section
                aria-label="My listings results"
                aria-busy={loading || query.isFetching}
                className={query.isPlaceholderData ? "pointer-events-none opacity-60" : undefined}
            >
                {!loading && clientsUnavailable ? (
                    <div
                        role="status"
                        className="body-sm flex flex-wrap items-center gap-3 py-3 text-ink-muted"
                    >
                        <p>Couldn&apos;t load client details.</p>
                        <Button
                            variant="outline"
                            size="sm"
                            disabled={query.isFetching}
                            onClick={() => void query.refetch()}
                        >
                            Try again
                        </Button>
                    </div>
                ) : null}
                {loading || (showingPreviousResults && query.items.length === 0) ? (
                    <MyListingsResultsSkeleton portal={portal} />
                ) : query.isError && query.items.length === 0 ? (
                    <EmptyState
                        size="page"
                        variant="error"
                        icon={AlertCircle}
                        heading="Couldn’t load your listings"
                        description="Check your internet and try again."
                    >
                        <EmptyStateAction
                            label="Try again"
                            icon={RefreshCw}
                            onClick={retryAfterError}
                        />
                    </EmptyState>
                ) : query.items.length === 0 ? (
                    <MyListingsEmpty
                        variant={emptyVariant}
                        status={filters.status}
                        searchQuery={filters.q}
                        onClearFilters={hasActiveFilters ? clearFilters : undefined}
                        onAddProperty={() => setAddOpen(true)}
                    />
                ) : (
                    <div className={skeletonStyles.resultsReveal}>
                        {query.isRefetchError && !query.isFetchNextPageError ? (
                            <div
                                role="alert"
                                className="
                                  body-sm flex flex-wrap items-center gap-3 py-3 text-ink-muted
                                "
                            >
                                Couldn&apos;t refresh. Showing the last results.
                                <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => void query.refetch()}
                                >
                                    Try again
                                </Button>
                            </div>
                        ) : null}
                        {isDeletedView ? (
                            <div className="flex flex-col gap-4">
                                <p className="body-sm text-ink-muted">
                                    Restore a property as a draft, or delete it permanently. Deal
                                    history stays in Pipeline.
                                </p>
                                <MyListingsGrid
                                    items={items}
                                    portal={portal}
                                    leadPrice={filters.type === "rent" ? "rent" : undefined}
                                    deletedActions={{
                                        onRestore: (listing) => void restoreListing(listing),
                                        onDeletePermanently: setDeletingListing,
                                        restoringId,
                                        disabled: deleteBusy,
                                    }}
                                />
                            </div>
                        ) : (
                            <MyListingsGrid
                                items={items}
                                portal={portal}
                                leadPrice={filters.type === "rent" ? "rent" : undefined}
                                clientsUnavailable={clientsUnavailable}
                                onTogglePin={pinsEnabled ? togglePin : undefined}
                                brokersByProperty={isOwnerPortal ? brokersByProperty : undefined}
                                brokerSummaryState={isOwnerPortal ? brokerSummaryState : undefined}
                                onInviteBroker={
                                    isOwnerPortal
                                        ? (listing) => {
                                              setBrokerListing(listing);
                                              setBrokerInviteSession((session) => session + 1);
                                              setIsBrokerInviteOpen(true);
                                              void representations.refetch();
                                          }
                                        : undefined
                                }
                                onAttachClients={
                                    isOwnerPortal
                                        ? undefined
                                        : (listing) => {
                                              setClientListing(listing);
                                              setClientAttachOpen(true);
                                          }
                                }
                                onEditListing={setEditingListing}
                                onDeleteListing={setDeletingListing}
                                onAttachOwner={
                                    isOwnerPortal
                                        ? undefined
                                        : (listing) => {
                                              setOwnerListing(listing);
                                              setIsOwnerAttachOpen(true);
                                          }
                                }
                            />
                        )}
                        {query.isFetchingNextPage ? (
                            <div className="pbs-6">
                                <MyListingsResultsSkeleton
                                    portal={portal}
                                    label="Loading more listings"
                                />
                            </div>
                        ) : null}
                        <InfiniteListStatus
                            hasNextPage={Boolean(query.hasNextPage)}
                            isFetchingNextPage={query.isFetchingNextPage}
                            error={query.isFetchNextPageError ? query.error : null}
                            onLoadMore={() => void query.fetchNextPage()}
                        />
                    </div>
                )}
            </section>
            {portal === "owner" && !isFirstRunEmpty ? (
                <MyListingsAddFab onClick={() => setAddOpen(true)} />
            ) : null}
            {isOwnerPortal && brokerListing ? (
                <InvitePropertyBrokerModal
                    key={brokerInviteSession}
                    listing={brokerListing}
                    open={isBrokerInviteOpen}
                    onOpenChange={setIsBrokerInviteOpen}
                    summary={brokersByProperty.get(brokerListing.id)}
                    summaryState={brokerSummaryState}
                    onRetrySummary={() => void representations.refetch()}
                    onInvited={() => {
                        void queryClient.invalidateQueries({
                            queryKey: ["owner-property-representations"],
                        });
                        void queryClient.invalidateQueries({ queryKey: ["owner-rep-queue"] });
                    }}
                />
            ) : null}
            <PropertyFormDialog
                open={addOpen}
                portal={portal}
                onOpenChange={setAddOpen}
                onSaved={() => {
                    setAddOpen(false);
                    refreshListings();
                }}
            />
            <PropertyFormDialog
                open={editingListing != null}
                portal={portal}
                listing={editingListing}
                onOpenChange={(next) => {
                    if (!next) setEditingListing(null);
                }}
                onSaved={() => {
                    setEditingListing(null);
                    refreshListings();
                }}
            />
            <PropertyDeleteDialog
                open={deletingListing != null}
                onOpenChange={(next) => {
                    if (!next && !deleteBusy) {
                        setDeletingListing(null);
                        setDeleteError(null);
                    }
                }}
                title={deletingListing?.title ?? "Property"}
                busy={deleteBusy}
                error={deleteError}
                permanent={isDeletedView}
                onConfirm={() => void confirmDelete()}
            />
            {!isOwnerPortal && clientListing ? (
                <AttachBuyersModal
                    open={clientAttachOpen}
                    onOpenChange={setClientAttachOpen}
                    request={{
                        propertyId: clientListing.id,
                        title: clientListing.title,
                        isRent: clientListing.transactionType === "rent",
                        amountInr:
                            (clientListing.transactionType === "rent"
                                ? clientListing.rentAmountInr
                                : clientListing.saleAmountInr) ?? 0,
                        bhk: clientListing.bhk,
                    }}
                    onSaved={refreshListings}
                />
            ) : null}
            <AttachExclusiveOwnerModal
                open={isOwnerAttachOpen}
                onOpenChange={setIsOwnerAttachOpen}
                listing={ownerListing}
                onAttached={refreshListings}
            />
        </div>
    );
}
