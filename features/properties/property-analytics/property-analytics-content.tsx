"use client";

import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";
import { propertyAnalyticsApi } from "@/lib/api/property-analytics";
import { plural } from "@/lib/format/plural";
import { BROKER_YOUR_LISTINGS_HREF, brokerPropertyDetailHref } from "@/lib/routes/broker";
import { getTestLabSettings, isDemoVolume } from "@/lib/testing/test-lab";

import { EmptyStateAction } from "@/components/empty-state";
import { EmptyState } from "@/components/shared/empty-state";
import {
    AlertCircle,
    Building2,
    Clock,
    Info,
    RefreshCw,
    UserRoundPlus,
    Users,
} from "@/components/shared/icons";

import { FEATURE_PLATFORM_OWNER, PREVIEW_PROPERTY_ANALYTICS } from "@/config";
import { AnalyticsClientList } from "@/features/properties/property-analytics/analytics-client-list";
import { agoLabel } from "@/features/properties/property-analytics/analytics-labels";
import { buildPropertyReport } from "@/features/properties/property-analytics/analytics-math";
import { AnalyticsOffers } from "@/features/properties/property-analytics/analytics-offers";
import { AnalyticsOutcome } from "@/features/properties/property-analytics/analytics-outcome";
import { AnalyticsFunnel } from "@/features/properties/property-analytics/analytics-progress";
import { AnalyticsSkeleton } from "@/features/properties/property-analytics/analytics-skeleton";
import { AnalyticsStatStrip } from "@/features/properties/property-analytics/analytics-stat-strip";
import { AnalyticsVisits } from "@/features/properties/property-analytics/analytics-visits";
import { getBrokerAnalyticsPreview } from "@/features/properties/property-analytics/broker-analytics-preview-data";
import { PropertyAttention } from "@/features/properties/property-analytics/property-attention";
import type { MyListingItem } from "@/features/properties/your-listings/types";

import styles from "./analytics.module.css";

const CARD_CLASS = "rounded-card bg-surface p-4 shadow-sm ring-1 ring-border-warm/50 sm:p-5";

/**
 * One listing's clients, visits and offers, from `GET /properties/:id/analytics`.
 *
 * Phone order is priority order: what to act on, then the offers, then how
 * the listing converts, then every client.
 */
export function PropertyAnalyticsContent({
    propertyId,
    listing,
}: {
    propertyId: string;
    listing: MyListingItem;
}) {
    return <LivePropertyAnalyticsContent propertyId={propertyId} listing={listing} />;
}

function usePropertyAnalyticsReport({
    propertyId,
    listing,
}: {
    propertyId: string;
    listing: MyListingItem;
}) {
    const preview =
        isMockMode() || (getTestLabSettings().source === "default" && PREVIEW_PROPERTY_ANALYTICS);
    const query = useQuery({
        queryKey: [
            "property-analytics",
            propertyId,
            preview ? "broker-preview" : "live",
            listing.transactionType,
            listing.saleAmountInr,
            listing.rentAmountInr,
        ],
        queryFn: ({ signal }) =>
            preview
                ? getBrokerAnalyticsPreview(propertyId, listing)
                : propertyAnalyticsApi.property(propertyId, signal),
        enabled: Boolean(propertyId),
        // Arriving from a card should show a visit or offer logged a moment ago.
        staleTime: 0,
    });

    const apiData = query.data?.property && query.data.summary ? query.data : null;
    // The detail response is already on screen and is the source of truth for
    // listing facts. Analytics contributes the client activity around it.
    const data = useMemo(
        () =>
            apiData
                ? {
                      ...apiData,
                      property: {
                          ...apiData.property,
                          id: listing.id,
                          title: listing.title,
                          city: listing.city,
                          address: listing.address,
                          status: listing.isSold ? "sold" : "available",
                          publishStatus: listing.status,
                          transactionType: listing.transactionType,
                          salePrice:
                              listing.saleAmountInr == null ? null : String(listing.saleAmountInr),
                          monthlyRent:
                              listing.rentAmountInr == null ? null : String(listing.rentAmountInr),
                          photo: listing.imageSrc || apiData.property.photo,
                          createdAt: listing.createdAt,
                          soldAt: listing.soldAt ?? null,
                      },
                  }
                : null,
        [apiData, listing],
    );
    // "Now" is when the data was fetched, so upcoming / overdue agree with it.
    const fetchedAt = query.dataUpdatedAt;
    const now = useMemo(() => new Date(fetchedAt), [fetchedAt]);
    const report = useMemo(
        () =>
            data
                ? buildPropertyReport(data, now, { ownerDecisions: FEATURE_PLATFORM_OWNER })
                : null,
        [data, now],
    );

    return { query, data, report, now };
}

/** Header and report share the same query so dates stay in sync. */
export function PropertyAnalyticsMetadata({
    propertyId,
    listing,
}: {
    propertyId: string;
    listing: MyListingItem;
}) {
    const { report, now } = usePropertyAnalyticsReport({ propertyId, listing });
    const daysListed = report?.daysListed ?? listing.listedDaysAgo;

    return (
        <>
            <span className={styles.metadataItem}>
                <Clock aria-hidden className="block-4 inline-4" />
                {plural(daysListed, "day")} on the market
            </span>
            {report?.lastUpdateAt ? (
                <span className={styles.metadataItem}>
                    <Info aria-hidden className="block-4 inline-4" />
                    Updated {agoLabel(report.lastUpdateAt, now)}
                </span>
            ) : null}
        </>
    );
}

function LivePropertyAnalyticsContent({
    propertyId,
    listing,
}: {
    propertyId: string;
    listing: MyListingItem;
}) {
    const { query, data, report, now } = usePropertyAnalyticsReport({ propertyId, listing });

    if (query.isPending) return <AnalyticsSkeleton />;

    if (!data || !report) {
        const notFound = query.error instanceof ApiError && query.error.status === 404;
        return (
            <div className="flex flex-col gap-6 pbe-6">
                <EmptyState
                    icon={notFound ? Building2 : AlertCircle}
                    heading={notFound ? "Listing not found" : "Couldn’t load this listing"}
                    description={
                        notFound
                            ? "It may have been deleted, or it's no longer in your listings."
                            : "Check your internet connection and try again."
                    }
                    className={CARD_CLASS}
                >
                    {notFound ? (
                        <EmptyStateAction
                            label="Go to My listings"
                            icon={Building2}
                            href={BROKER_YOUR_LISTINGS_HREF}
                        />
                    ) : (
                        <EmptyStateAction
                            label="Try again"
                            icon={RefreshCw}
                            onClick={() => void query.refetch()}
                            loading={query.isRefetching}
                        />
                    )}
                </EmptyState>
            </div>
        );
    }

    const propertyTitle = data.property.title?.trim() || "your listing";
    const headlineDetail = [
        report.counts.active > 0 ? `${report.counts.active} active` : null,
        report.counts.won > 0 ? `${report.counts.won} ${report.closedWord.toLowerCase()}` : null,
        report.counts.lost > 0 ? `${report.counts.lost} lost` : null,
    ]
        .filter(Boolean)
        .join(" / ");

    return (
        <div className={styles.report}>
            {/* The demo account shows its own deals, with working actions, so no notice. */}
            {(isMockMode() && !isDemoVolume()) ||
            (getTestLabSettings().source === "default" && PREVIEW_PROPERTY_ANALYTICS) ? (
                <p
                    role="status"
                    className="body-sm flex items-start gap-2 rounded-inner bg-brand-soft px-4 py-3 text-brand-text"
                >
                    <Info aria-hidden className="mbs-0.5 shrink-0 block-4 inline-4" />
                    <span>
                        <strong className="font-semibold">Sample broker data.</strong>{" "}
                        {report.counts.total} clients with visits, offers and deal progress. Contact
                        and deal actions are disabled for these samples.
                    </span>
                </p>
            ) : null}
            {report.counts.total === 0 ? (
                <>
                    <PropertyAttention propertyId={propertyId} />
                    <EmptyState
                        icon={Users}
                        heading="No clients on this listing yet"
                        description="Attach clients from the listing page. Their visits, offers and progress show up here."
                        className={CARD_CLASS}
                    >
                        <EmptyStateAction
                            label="Attach clients"
                            icon={UserRoundPlus}
                            href={brokerPropertyDetailHref(data.property.id)}
                        />
                    </EmptyState>
                </>
            ) : (
                <>
                    <div className={styles.workspace}>
                        <div className={styles.main}>
                            <AnalyticsStatStrip
                                report={report}
                                now={now}
                                clientDetail={headlineDetail}
                            />
                            <PropertyAttention propertyId={propertyId} />
                            <AnalyticsFunnel report={report} className={styles.journey} />
                            <AnalyticsVisits report={report} now={now} className={styles.visits} />
                            <AnalyticsClientList
                                report={report}
                                propertyTitle={propertyTitle}
                                now={now}
                                className={styles.clients}
                            />
                        </div>
                        <div className={styles.aside}>
                            <AnalyticsOutcome report={report} listing={listing} />
                            <AnalyticsOffers
                                report={report}
                                showDecisions={FEATURE_PLATFORM_OWNER}
                                className={styles.offers}
                            />
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
