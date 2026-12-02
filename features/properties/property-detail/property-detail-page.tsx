"use client";

import { useCallback, useState } from "react";
import dynamic from "next/dynamic";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { myListingsApi } from "@/lib/api/my-listings";
import { representativeApi } from "@/lib/api/representative";
import { summarizePropertyBrokers } from "@/lib/format/property-brokers";
import { useParams, useRouter, useSearchParams } from "@/lib/navigation";
import { BROKER_YOUR_LISTINGS_HREF, brokerPropertyEditHref } from "@/lib/routes/broker";
import {
    OWNER_PROPERTIES_HREF,
    OWNER_REQUESTS_HREF,
    ownerPropertyEditHref,
} from "@/lib/routes/owner";

import { EmptyState, EmptyStateAction } from "@/components/empty-state";
import toast from "@/components/shared/app-toast";
import { AlertCircle, Building2, RefreshCw } from "@/components/shared/icons";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { WorkflowLink as Link } from "@/components/shared/workflow-link";
import { Button } from "@/components/ui/button";

import { AnalyticsSkeleton } from "@/features/properties/property-analytics/analytics-skeleton";
import { PropertyActionRail } from "@/features/properties/property-detail/property-action-rail";
import { PropertyDeleteDialog } from "@/features/properties/property-detail/property-delete-dialog";
import { PropertyDetailLayout } from "@/features/properties/property-detail/property-detail-layout";
import { PropertyDetailSkeleton } from "@/features/properties/property-detail/property-detail-skeleton";
import { showPropertyRemovedToast } from "@/features/properties/property-toast";
import type { MyListingItem, MyListingStatus } from "@/features/properties/your-listings/types";
import { useAppSelector } from "@/store/hooks";

import styles from "./property-detail.module.css";

const STATUS_LABEL: Record<MyListingStatus, string> = {
    draft: "Draft",
    published: "Published",
    unpublished: "Unpublished",
};

const PropertyAnalyticsContent = dynamic(
    () =>
        import("../property-analytics/property-analytics-content").then(
            (module) => module.PropertyAnalyticsContent,
        ),
    { loading: () => <AnalyticsSkeleton /> },
);

const PropertyAnalyticsMetadata = dynamic(() =>
    import("../property-analytics/property-analytics-content").then(
        (module) => module.PropertyAnalyticsMetadata,
    ),
);

const PROPERTY_TABS = [
    { value: "info", label: "Property info", id: "property-info-tab" },
    { value: "analytics", label: "Analytics", id: "property-analytics-tab" },
] as const;

function OwnedPropertyDetail({
    listing,
    portal,
}: {
    listing: MyListingItem;
    portal: "broker" | "owner";
}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const searchParams = useSearchParams();
    const isBrokerListing = portal === "broker";
    const activeTab =
        isBrokerListing && searchParams.get("tab") === "analytics" ? "analytics" : "info";
    const [item, setItem] = useState(listing);
    const [busy, setBusy] = useState(false);
    const [isDeleteOpen, setIsDeleteOpen] = useState(false);
    const brokersQuery = useQuery({
        queryKey: ["owner-property-representations"],
        queryFn: () => representativeApi.ownerList(),
        enabled: portal === "owner",
    });
    const brokerSummary = brokersQuery.data
        ? summarizePropertyBrokers(brokersQuery.data, brokersQuery.dataUpdatedAt).get(item.id)
        : undefined;

    const listHref = portal === "owner" ? OWNER_PROPERTIES_HREF : BROKER_YOUR_LISTINGS_HREF;
    const editHref =
        portal === "owner" ? ownerPropertyEditHref(item.id) : brokerPropertyEditHref(item.id);
    const requestsHref =
        portal === "owner" ? OWNER_REQUESTS_HREF : `${BROKER_YOUR_LISTINGS_HREF}?tab=requests`;
    const backLabel = portal === "owner" ? "Properties" : "My listings";

    const changeTab = (tab: "info" | "analytics") => {
        if (tab === activeTab) return;
        const url = new URL(window.location.href);
        if (tab === "analytics") url.searchParams.set("tab", "analytics");
        else url.searchParams.delete("tab");
        // Next synchronizes native history with useSearchParams. Keep the gallery,
        // local property state and scroll position while adding a Back/Forward entry.
        window.history.pushState(null, "", `${url.pathname}${url.search}${url.hash}`);
    };

    const togglePublish = useCallback(async () => {
        if (busy || item.isSold) return;
        setBusy(true);
        try {
            const nextStatus: MyListingStatus =
                item.status === "published" ? "unpublished" : "published";
            const updated = await myListingsApi.setStatus(item.id, nextStatus);
            if (!updated) throw new Error("Couldn't update the listing. Try again.");
            setItem(updated);
            if (nextStatus === "published") {
                toast.message("property-available", {
                    title: "Property published",
                    description:
                        portal === "owner"
                            ? "Brokers can see your listing again."
                            : "Your listing is live.",
                });
            } else toast.success("Property unpublished");
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Couldn't update the listing. Try again.",
            );
        } finally {
            setBusy(false);
        }
    }, [busy, item, portal]);

    const handleDelete = useCallback(async () => {
        setBusy(true);
        try {
            await myListingsApi.remove(item.id);
            setIsDeleteOpen(false);
            showPropertyRemovedToast(item.id, () => {
                void queryClient.invalidateQueries({ queryKey: ["my-listings"] });
                void queryClient.invalidateQueries({ queryKey: ["my-listings-summary"] });
                void queryClient.invalidateQueries({ queryKey: ["dashboard-listings"] });
                router.refresh();
            });
            router.push(listHref);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Couldn't delete the property. Try again.",
            );
        } finally {
            setBusy(false);
        }
    }, [item.id, listHref, router, queryClient]);

    return (
        <>
            <PropertyDetailLayout
                item={item}
                audience={portal}
                isBrokerListing={isBrokerListing}
                statusColor={
                    item.isSold ? "stone" : item.status === "published" ? "emerald" : "amber"
                }
                backHref={listHref}
                backLabel={backLabel}
                status={
                    item.isSold
                        ? "Sold"
                        : portal === "broker"
                          ? "Your custom property"
                          : STATUS_LABEL[item.status]
                }
                editHref={isBrokerListing ? undefined : editHref}
                navigation={
                    isBrokerListing ? (
                        <SlidingTabs
                            value={activeTab}
                            options={PROPERTY_TABS}
                            onValueChange={changeTab}
                            label="Property sections"
                            panelId="property-detail-panel"
                            className={styles.propertyTabs}
                        />
                    ) : undefined
                }
                panelLabelId={isBrokerListing ? `property-${activeTab}-tab` : undefined}
                headerMetadata={
                    activeTab === "analytics" ? (
                        <PropertyAnalyticsMetadata propertyId={item.id} listing={item} />
                    ) : undefined
                }
                analytics={
                    activeTab === "analytics" ? (
                        <PropertyAnalyticsContent propertyId={item.id} listing={item} />
                    ) : undefined
                }
                rail={
                    <PropertyActionRail
                        item={item}
                        portal={portal}
                        busy={busy}
                        onTogglePublish={() => void togglePublish()}
                        onRequestDelete={() => setIsDeleteOpen(true)}
                        editHref={editHref}
                        requestsHref={portal === "owner" ? requestsHref : undefined}
                        brokers={brokerSummary?.brokers}
                        brokersState={
                            brokersQuery.isError
                                ? "error"
                                : brokersQuery.isPending
                                  ? "loading"
                                  : "ready"
                        }
                        onRetryBrokers={() => void brokersQuery.refetch()}
                        onOwnerAttached={() => {
                            void myListingsApi
                                .get(item.id)
                                .then((updated) => {
                                    if (updated) setItem(updated);
                                })
                                .catch(() =>
                                    toast.error(
                                        "Owner attached, but the page didn't refresh. Reload to see the details.",
                                    ),
                                );
                        }}
                    />
                }
                mobileAction={
                    portal === "broker" ? (
                        <Button
                            variant="accent"
                            size="lg"
                            nativeButton={false}
                            render={<Link href={editHref} />}
                        >
                            Edit property
                        </Button>
                    ) : (
                        <Button
                            variant="accent"
                            size="lg"
                            disabled={busy}
                            loading={busy}
                            onClick={() => void togglePublish()}
                        >
                            {item.status === "published" ? "Unpublish" : "Publish property"}
                        </Button>
                    )
                }
            />
            <PropertyDeleteDialog
                open={isDeleteOpen}
                onOpenChange={(open) => {
                    if (!open && !busy) setIsDeleteOpen(false);
                }}
                title={item.title}
                busy={busy}
                onConfirm={() => void handleDelete()}
            />
        </>
    );
}

function BrowsePropertyFallback({ portal }: { propertyId: string; portal: "broker" | "owner" }) {
    if (portal === "owner") {
        return (
            <EmptyState
                size="card"
                icon={Building2}
                heading="Property not found"
                description="It may have been deleted, or it's not in your account."
            >
                <EmptyStateAction
                    label="Back to properties"
                    icon={Building2}
                    href={OWNER_PROPERTIES_HREF}
                />
            </EmptyState>
        );
    }

    return (
        <EmptyState
            size="page"
            icon={Building2}
            heading="Property no longer available"
            description="It may have been deleted. Go to My listings to choose another."
            action={{
                label: "Go to My listings",
                icon: Building2,
                href: BROKER_YOUR_LISTINGS_HREF,
            }}
        />
    );
}

export function PropertyDetailPage({ portal = "broker" }: { portal?: "broker" | "owner" }) {
    const params = useParams<{ id: string }>();
    const propertyId = params.id;
    const userId = useAppSelector((state) => state.auth.user?.id);
    const query = useQuery({
        queryKey: ["owned-property-detail", userId, portal, propertyId],
        queryFn: () => myListingsApi.get(propertyId),
        staleTime: 0,
    });

    if (query.isPending) return <PropertyDetailSkeleton isBrokerListing={portal === "broker"} />;
    if (query.isError) {
        if (portal === "broker")
            return (
                <EmptyState
                    size="page"
                    variant="error"
                    icon={Building2}
                    heading="Couldn't load this property"
                    description="Check your internet connection and try again."
                    action={{
                        label: "Try again",
                        icon: RefreshCw,
                        onClick: () => void query.refetch(),
                        disabled: query.isFetching,
                    }}
                />
            );
        return (
            <EmptyState
                size="card"
                icon={AlertCircle}
                heading="Couldn't load this property"
                variant="error"
                description="Check your internet connection and try again."
            >
                <EmptyStateAction
                    label="Try again"
                    icon={RefreshCw}
                    onClick={() => void query.refetch()}
                    disabled={query.isFetching}
                />
                <Link href={portal === "owner" ? OWNER_PROPERTIES_HREF : BROKER_YOUR_LISTINGS_HREF}>
                    Back to listings
                </Link>
            </EmptyState>
        );
    }
    if (!query.data) return <BrowsePropertyFallback propertyId={propertyId} portal={portal} />;

    return <OwnedPropertyDetail key={propertyId} listing={query.data} portal={portal} />;
}
