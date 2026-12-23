import { cn } from "@/lib/utils";

import { PortalSectionNav } from "@/components/layout/portal-section-nav";
import { PageHeader } from "@/components/shared/page-header";
import { ResponsiveListToolbar } from "@/components/shared/responsive-list-toolbar";
import { Skeleton } from "@/components/shared/skeleton";

import styles from "./history.module.css";

function Bone({ className }: { className: string }) {
    return <Skeleton className={cn(styles.skeletonBone, className)} />;
}

function ControlSkeleton({ className }: { className: string }) {
    return (
        <div className={cn("list-control", styles.skeletonControl, className)}>
            <Bone className="block-2.5 inline-1/2" />
        </div>
    );
}

export function HistoryToolbarSkeleton({ readStatus }: { readStatus: boolean }) {
    return (
        <div aria-hidden="true">
            <ResponsiveListToolbar
                selection={
                    <div className={styles.filters}>
                        <div className={styles.typeSelect}>
                            <ControlSkeleton className={styles.skeletonType} />
                        </div>
                        {readStatus ? (
                            <ControlSkeleton className={styles.skeletonReadStatus} />
                        ) : null}
                    </div>
                }
                search={<ControlSkeleton className="inline-full" />}
                actions={
                    <>
                        <ControlSkeleton className={styles.skeletonSort} />
                        <ControlSkeleton className={styles.skeletonRefresh} />
                    </>
                }
                primaryAction={
                    readStatus ? <ControlSkeleton className={styles.skeletonPrimary} /> : undefined
                }
            />
        </div>
    );
}

/** Match the live grid, including the inline metadata and separate phone action row. */
export function HistoryResultsSkeleton({
    readStatus,
    loadingMore = false,
}: {
    readStatus: boolean;
    loadingMore?: boolean;
}) {
    const label = readStatus ? "notifications" : "recent updates";
    return (
        <div role="status" aria-busy="true">
            <span className="sr-only">
                {loadingMore ? `Loading more ${label}` : `Loading ${label}`}
            </span>
            <div aria-hidden="true" className={styles.groups}>
                {(loadingMore ? [2] : [2, 3]).map((rowCount, group) => (
                    <div key={group}>
                        {!loadingMore ? (
                            <div className={cn(styles.groupHeading, styles.skeletonGroupHeading)}>
                                <Bone className="block-3 inline-28" />
                                <Bone className="block-3 inline-20" />
                            </div>
                        ) : null}
                        <div className={styles.list}>
                            {Array.from({ length: rowCount }, (_, row) => (
                                <div key={row} className={styles.row}>
                                    <div className={styles.subject}>
                                        <Bone className={cn(styles.icon, styles.skeletonIcon)} />
                                        <div className={cn(styles.copy, "flex-1")}>
                                            <Bone
                                                className={cn(
                                                    "block-3.5",
                                                    row % 2 ? "inline-2/5" : "inline-3/5",
                                                )}
                                            />
                                            {readStatus ? (
                                                <Bone
                                                    className={cn(
                                                        "block-2.5",
                                                        row % 2 ? "inline-3/5" : "inline-4/5",
                                                    )}
                                                />
                                            ) : row % 2 ? (
                                                <Bone className="block-3.5 inline-2/5 min-[900px]:hidden" />
                                            ) : null}
                                        </div>
                                    </div>
                                    <div className={styles.badge}>
                                        <Bone className="rounded-full block-6 inline-16" />
                                    </div>
                                    <div className={cn(styles.when, styles.skeletonWhen)}>
                                        <Bone className="block-2.5 inline-14" />
                                    </div>
                                    {readStatus ? (
                                        <div className={styles.actions}>
                                            {!loadingMore && group === 0 ? (
                                                <Bone className="block-control-sm inline-24" />
                                            ) : null}
                                            <Bone className="block-control-sm inline-20" />
                                        </div>
                                    ) : null}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

export function HistoryPageSkeleton({ readStatus = false }: { readStatus?: boolean }) {
    return (
        <div className={styles.page}>
            <PortalSectionNav>
                <PageHeader
                    title={readStatus ? "Notifications" : "Recent updates"}
                    summaryLines={[]}
                    summaryLoading
                    summaryPlaceholder={
                        readStatus ? "Loading your notifications…" : "Loading recent updates…"
                    }
                />
            </PortalSectionNav>
            <HistoryToolbarSkeleton readStatus={readStatus} />
            <HistoryResultsSkeleton readStatus={readStatus} />
        </div>
    );
}
