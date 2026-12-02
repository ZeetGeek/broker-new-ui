import { PageHeader } from "@/components/shared/page-header";

import styles from "./profile-skeleton.module.css";

const fieldWidths = ["inline-24", "inline-16", "inline-28", "inline-20"];

function SkeletonBar({ className = "" }: { className?: string }) {
    return <span className={`block rounded-full bg-surface-muted ${className}`} />;
}

function FieldSkeleton({ index }: { index: number }) {
    return (
        <div className="flex flex-col gap-2 min-inline-0">
            <SkeletonBar
                className={`block-4 max-inline-full ${fieldWidths[index % fieldWidths.length]}`}
            />
            <div className="rounded-control bg-surface-muted block-12 inline-full" />
            {index % 3 === 1 ? <SkeletonBar className="block-3 inline-2/3" /> : null}
        </div>
    );
}

function SectionSkeleton({ fields, bio = false }: { fields: number; bio?: boolean }) {
    return (
        <section className="border-be border-border-warm pbe-4 last:border-0 last:pbe-0 sm:pbe-6">
            <div className="flex flex-col gap-1.5 min-inline-0">
                <SkeletonBar className="block-5 inline-32 max-inline-3/5" />
                <SkeletonBar className="block-3 inline-64 max-inline-full" />
            </div>

            <div className="mbs-4 grid grid-cols-1 gap-3 min-inline-0 sm:mbs-5 sm:gap-4 md:grid-cols-2">
                {Array.from({ length: fields }, (_, index) => (
                    <FieldSkeleton key={index} index={index} />
                ))}
            </div>

            {bio ? (
                <div className="mbs-3 flex flex-col gap-2 min-inline-0 sm:mbs-4">
                    <SkeletonBar className="block-4 inline-20" />
                    <div className="rounded-control bg-surface-muted block-28 inline-full" />
                    <SkeletonBar className="self-end block-3 inline-16" />
                </div>
            ) : null}
        </section>
    );
}

function PhotoSkeleton() {
    return (
        <section className="border-be border-border-warm pbe-4 sm:pbe-6">
            <div className="flex flex-col gap-1.5 min-inline-0">
                <SkeletonBar className="block-5 inline-28" />
                <SkeletonBar className="block-3 inline-52 max-inline-full" />
            </div>
            <div className="mbs-4 flex items-center gap-3 min-inline-0 sm:mbs-5 sm:gap-4">
                <div className="shrink-0 rounded-full bg-surface-muted block-16 inline-16 sm:block-20 sm:inline-20" />
                <div className="flex flex-1 flex-col gap-2 min-inline-0">
                    <SkeletonBar className="block-4 inline-36 max-inline-full" />
                    <SkeletonBar className="block-3 inline-56 max-inline-full" />
                    <div className="rounded-control bg-surface-muted block-9 inline-28 max-inline-full" />
                </div>
            </div>
        </section>
    );
}

function StatsSkeleton() {
    return (
        <div
            className={`rounded-card border border-border-warm bg-surface shadow-md ${styles.surface}`}
        >
            <div className="flex items-center justify-between gap-3 border-be border-border-warm bg-surface-muted/70 px-4 py-3">
                <SkeletonBar className="block-4 inline-24" />
                <SkeletonBar className="block-5 inline-20" />
            </div>
            <div className="flex flex-col gap-4 p-4">
                <div className="flex flex-col gap-2">
                    <SkeletonBar className="block-8 inline-20" />
                    <SkeletonBar className="block-4 inline-28" />
                    <SkeletonBar className="block-3 inline-44 max-inline-full" />
                </div>
                <div className="grid grid-cols-2 overflow-hidden rounded-control border border-border-warm bg-surface-muted/60">
                    {[0, 1].map((index) => (
                        <div
                            key={index}
                            className={`flex flex-col gap-3 p-3 min-inline-0 ${index === 0 ? "border-e border-border-warm" : ""}`}
                        >
                            <div className="rounded-full bg-surface-muted block-5 inline-5" />
                            <SkeletonBar className="block-4 inline-12 max-inline-full" />
                            <SkeletonBar className="block-3 inline-16 max-inline-full" />
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

export function ProfileSkeleton() {
    return (
        <div
            className="flex flex-col gap-3 overflow-x-clip min-inline-0 sm:gap-4 lg:gap-5"
            aria-busy="true"
            aria-label="Loading your profile"
            role="status"
        >
            <PageHeader
                title="My profile"
                summaryLines={[]}
                summaryLoading
                actionsOnDesktopOnly
                actions={<div className="rounded-control bg-surface-muted block-10 inline-32" />}
            />

            <div className="grid grid-cols-1 items-start gap-4 px-0.5 min-inline-0 sm:px-0 xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-4">
                <div
                    className={`flex flex-col rounded-card border border-border-warm bg-surface p-4 shadow-md min-inline-0 sm:p-6 xl:p-7 ${styles.surface}`}
                >
                    <PhotoSkeleton />
                    <div className="pbs-4 sm:pbs-6">
                        <SectionSkeleton fields={7} />
                    </div>
                    <div className="pbs-4 sm:pbs-6">
                        <SectionSkeleton fields={2} bio />
                    </div>
                </div>

                <aside className="min-inline-0" aria-hidden="true">
                    <StatsSkeleton />
                </aside>
            </div>
        </div>
    );
}
