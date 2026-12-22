"use client";

import { useMemo } from "react";

import { useQuery } from "@tanstack/react-query";

import { dashboardApi, type DashboardResponse } from "@/lib/api/dashboard";
import { isLaunchEventVisible } from "@/lib/notifications/launch-policy";

import { EndOfListMessage } from "@/components/shared/infinite-list-status";

import { HistoryPage } from "@/features/history/history-page";

import { activityCategoryStyle, activityIcon } from "./activity-icon";

export function RecentUpdatesPage() {
    const query = useQuery<DashboardResponse>({
        queryKey: ["dashboard-update-history", "broker"],
        queryFn: () => dashboardApi.get(),
    });
    const entries = useMemo(
        () =>
            (query.data?.activity?.items ?? [])
                .filter((item) => Number.isFinite(Date.parse(item.createdAt)))
                .filter((item) =>
                    isLaunchEventVisible({
                        type: `${item.category} ${item.action}`,
                        referenceType: item.entityType,
                        href: item.href,
                    }),
                )
                .map((item) => {
                    const category = activityCategoryStyle(item.category);
                    return {
                        id: item.id,
                        title: item.title,
                        body: item.detail,
                        createdAt: item.createdAt,
                        // Read-only log: entries name what happened and never
                        // open the record (it may be deleted or erased by now).
                        category: category.label,
                        categoryDotClassName: category.dotClassName,
                        iconClassName: category.iconClassName,
                        Icon: activityIcon(item.category),
                    };
                }),
        [query.data],
    );
    return (
        <HistoryPage
            title="Recent updates"
            entries={entries}
            loading={query.isPending}
            error={query.isError}
            refreshing={query.isRefetching}
            onRefresh={() => void query.refetch()}
            emptyDescription="Changes to your listings, clients, and visits show here."
            footer={
                entries.length > 0 && !query.isError ? (
                    <div className="py-2">
                        <EndOfListMessage />
                    </div>
                ) : null
            }
        />
    );
}
