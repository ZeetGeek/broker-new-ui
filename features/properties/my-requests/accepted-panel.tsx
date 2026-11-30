"use client";
import { type ReactNode, useCallback, useEffect, useMemo, useState } from "react";

import { myRequestsApi } from "@/lib/api/my-requests";
import { ownerInvitesApi } from "@/lib/api/owner-invites";
import { propertyCriteriaCount } from "@/lib/properties/list-criteria";
import { cn } from "@/lib/utils";

import { EmptyState } from "@/components/empty-state";
import toast from "@/components/shared/app-toast";
import { Building2, RefreshCw, Search } from "@/components/shared/icons";
import { WindowVirtualGrid } from "@/components/shared/window-virtual-grid";

import { InviteCard } from "@/features/properties/my-requests/invite-card";
import type { InviteItem, InvitesSummary } from "@/features/properties/my-requests/invite-types";
import { RequestCard } from "@/features/properties/my-requests/request-card";
import { RequestsFilteredEmpty } from "@/features/properties/my-requests/requests-empty";
import {
    REQUESTS_GRID_BREAKPOINTS,
    REQUESTS_GRID_CLASS,
} from "@/features/properties/my-requests/requests-grid-class";
import { MyDealsHeader } from "@/features/properties/my-requests/requests-header";
import { RequestsListSkeleton } from "@/features/properties/my-requests/requests-skeleton";
import type { RequestItem, RequestsSummary } from "@/features/properties/my-requests/types";
import { useRequestsFilters } from "@/features/properties/my-requests/use-requests-filters";

type AcceptedRow =
    | { kind: "request"; item: RequestItem; sortAt: number }
    | { kind: "invite"; item: InviteItem; sortAt: number };

function toTime(iso: string | null | undefined): number {
    return iso ? new Date(iso).getTime() : 0;
}

export function AcceptedPanel({
    sentSummary,
    inviteSummary,
    onSentSummary,
    onInviteSummary,
}: {
    sentSummary: RequestsSummary | null;
    inviteSummary: InvitesSummary | null;
    onSentSummary: (summary: RequestsSummary) => void;
    onInviteSummary: (summary: InvitesSummary) => void;
}) {
    const { filters, patchFilters, clearFilters, filterSignature } = useRequestsFilters();

    const [rows, setRows] = useState<AcceptedRow[] | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        let cancelled = false;

        const timer = window.setTimeout(() => {
            if (cancelled) return;

            setIsFetching(true);
            setError(null);

            const inviteFilters = {
                q: filters.q,
                stage: "accepted" as const,
                sort: (filters.sort === "waiting_longest" ? "recent" : filters.sort) as
                    "recent" | "oldest" | "price_desc" | "price_asc",
                type: filters.type,
                propertyFilters: filters.propertyFilters,
                page: 1,
                limit: filters.limit,
            };

            void Promise.all([
                myRequestsApi.list({ ...filters, view: "approved" }),
                ownerInvitesApi.list(inviteFilters),
            ])
                .then(([sent, invites]) => {
                    if (cancelled) return;

                    const next: AcceptedRow[] = [
                        ...sent.items.map((item) => ({
                            kind: "request" as const,
                            item,
                            sortAt: toTime(item.resolvedAt ?? item.requestedAt),
                        })),
                        ...invites.items.map((item) => ({
                            kind: "invite" as const,
                            item,
                            sortAt: toTime(item.respondedAt ?? item.invitedAt),
                        })),
                    ];

                    next.sort((a, b) => {
                        switch (filters.sort) {
                            case "oldest":
                                return a.sortAt - b.sortAt;
                            case "price_desc":
                                return b.item.amountInr - a.item.amountInr;
                            case "price_asc":
                                return a.item.amountInr - b.item.amountInr;
                            default:
                                return b.sortAt - a.sortAt;
                        }
                    });

                    setRows(next);
                })
                .catch(() => {
                    if (!cancelled) {
                        setError("Couldn't load properties you represent. Try again.");
                    }
                })
                .finally(() => {
                    if (!cancelled) setIsFetching(false);
                });
        }, 0);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps -- signature is the stable key
    }, [filterSignature, revision]);

    useEffect(() => {
        let cancelled = false;

        void Promise.all([myRequestsApi.summary(), ownerInvitesApi.summary()])
            .then(([sentNext, invitesNext]) => {
                if (cancelled) return;
                onSentSummary(sentNext);
                onInviteSummary(invitesNext);
            })
            .catch(() => {
                /* Keep last good summaries in the header. */
            });

        return () => {
            cancelled = true;
        };
    }, [revision, onInviteSummary, onSentSummary]);

    const handleRefresh = useCallback(() => setRevision((prev) => prev + 1), []);

    const runMutation = useCallback(async (id: string, action: () => Promise<void>) => {
        setBusyId(id);
        try {
            await action();
            setRevision((prev) => prev + 1);
        } catch {
            toast.error("Couldn't update this property. Try again.");
        } finally {
            setBusyId(null);
        }
    }, []);

    const handleNudge = useCallback(
        (id: string) => {
            void runMutation(id, () => myRequestsApi.nudge(id));
        },
        [runMutation],
    );

    const handleWithdraw = useCallback(
        (id: string) => {
            void runMutation(id, () => myRequestsApi.withdraw(id));
        },
        [runMutation],
    );

    const handleRetry = useCallback(
        (id: string) => {
            void runMutation(id, () => myRequestsApi.retry(id));
        },
        [runMutation],
    );

    const narrowFilters =
        filters.q.trim().length > 0 ||
        Boolean(filters.type) ||
        propertyCriteriaCount(filters.propertyFilters) > 0;

    const acceptedTotal = useMemo(
        () => (sentSummary?.counts.approved ?? 0) + (inviteSummary?.counts.accepted ?? 0),
        [inviteSummary?.counts.accepted, sentSummary?.counts.approved],
    );

    const header = (
        <MyDealsHeader
            activeTab="accepted"
            sentSummary={sentSummary}
            inviteSummary={inviteSummary}
            sentFilters={filters}
            inviteFilters={{
                q: filters.q,
                stage: "accepted",
                sort:
                    filters.sort === "waiting_longest"
                        ? "recent"
                        : (filters.sort as "recent" | "oldest" | "price_desc" | "price_asc"),
                type: filters.type,
                propertyFilters: filters.propertyFilters,
                page: 1,
                limit: filters.limit,
            }}
            onPatchSent={patchFilters}
            onPatchInvites={() => undefined}
        />
    );

    let body: ReactNode;

    if (!rows && isFetching) {
        body = (
            <RequestsListSkeleton
                activeTab="accepted"
                count={Math.max(1, Math.min(10, acceptedTotal || 5))}
            />
        );
    } else if (error) {
        body = (
            <EmptyState
                size="page"
                variant="error"
                icon={Building2}
                heading="Couldn't load approved properties"
                description={error}
                action={{
                    label: "Try again",
                    icon: RefreshCw,
                    onClick: () => setRevision((prev) => prev + 1),
                }}
            />
        );
    } else if (!rows) {
        body = (
            <RequestsListSkeleton
                activeTab="accepted"
                count={Math.max(1, Math.min(10, acceptedTotal || 5))}
            />
        );
    } else if (acceptedTotal === 0 && !narrowFilters) {
        body = (
            <EmptyState
                size="page"
                icon={Building2}
                heading="No approved properties yet"
                description="Properties appear here when an owner approves your request or you accept their invitation."
                action={{
                    label: "Browse Marketplace",
                    icon: Search,
                    href: "/broker/owner-listings",
                }}
            />
        );
    } else if (rows.length === 0) {
        body = (
            <RequestsFilteredEmpty
                onClearFilters={narrowFilters ? clearFilters : undefined}
                searchQuery={filters.q}
            />
        );
    } else {
        body = (
            <div className={cn(isFetching && "opacity-60 transition-opacity duration-160")}>
                <WindowVirtualGrid
                    items={rows}
                    getKey={(row) => `${row.kind}-${row.item.id}`}
                    estimateRowHeight={520}
                    gap="card-grid"
                    breakpoints={REQUESTS_GRID_BREAKPOINTS}
                    gridClassName={REQUESTS_GRID_CLASS}
                    ariaLabel="Properties you represent"
                    renderItem={(row) =>
                        row.kind === "request" ? (
                            <RequestCard
                                item={row.item}
                                onNudge={handleNudge}
                                onWithdraw={handleWithdraw}
                                onRetry={handleRetry}
                                onBuyersChanged={handleRefresh}
                                onRepresentationCancelled={handleRefresh}
                                isBusy={busyId === row.item.id}
                            />
                        ) : (
                            <InviteCard
                                item={row.item}
                                onAccept={() => undefined}
                                onDecline={() => undefined}
                                onBuyersChanged={handleRefresh}
                                onRepresentationCancelled={handleRefresh}
                                isBusy={busyId === row.item.id}
                            />
                        )
                    }
                />
            </div>
        );
    }

    return (
        <>
            {header}
            {body}
        </>
    );
}
