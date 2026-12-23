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

const CARD_CLASS = `flex flex-col gap-4 rounded-card border border-border-warm bg-surface p-4 shadow-sm min-inline-0 sm:gap-5 sm:p-6 ${styles.surface}`;

function CardHeaderSkeleton() {
    return (
        <div className="flex flex-col gap-1.5 min-inline-0">
            <SkeletonBar className="block-5 inline-32 max-inline-3/5" />
            <SkeletonBar className="block-3 inline-64 max-inline-full" />
        </div>
    );
}

function SectionSkeleton({ fields, bio = false }: { fields: number; bio?: boolean }) {
    return (
        <section className={CARD_CLASS}>
            <CardHeaderSkeleton />
            <div className="grid grid-cols-1 gap-3 min-inline-0 sm:gap-4 md:grid-cols-2">
                {Array.from({ length: fields }, (_, index) => (
                    <FieldSkeleton key={index} index={index} />
                ))}
            </div>
            {bio ? (
                <div className="flex flex-col gap-2 min-inline-0">
                    <SkeletonBar className="block-4 inline-20" />
                    <div className="rounded-control bg-surface-muted block-28 inline-full" />
                </div>
            ) : null}
        </section>
    );
}

function IdentitySkeleton() {
    return (
        <>
            <section
                className={`rounded-card bg-brand-gradient p-5 shadow-md min-inline-0 sm:p-6 ${styles.surface}`}
            >
                <div className="flex flex-col items-center gap-4 min-inline-0 sm:flex-row sm:gap-5">
                    <div className="shrink-0 rounded-full bg-surface/20 block-22 inline-22 sm:block-24 sm:inline-24" />
                    <div className="flex flex-1 flex-col items-center gap-2 inline-full min-inline-0 sm:items-start">
                        <SkeletonBar className="bg-surface/20 block-6 inline-44 max-inline-full" />
                        <SkeletonBar className="bg-surface/20 block-4 inline-28 max-inline-full" />
                        <SkeletonBar className="bg-surface/20 block-3 inline-52 max-inline-full" />
                    </div>
                    <div className="rounded-control bg-surface/20 block-9 inline-32 sm:self-start" />
                </div>
            </section>
            <div className="grid grid-cols-1 rounded-card border border-border-warm bg-surface shadow-sm md:grid-cols-3 md:py-2">
                {[0, 1, 2].map((index) => (
                    <div
                        key={index}
                        className="flex items-center gap-3 border-bs border-border-warm px-4 py-3.5 min-inline-0 first:border-bs-0 md:border-s md:border-bs-0 md:py-3 md:first:border-s-0"
                    >
                        <SkeletonBar className="shrink-0 block-6 inline-6" />
                        <div className="flex flex-1 flex-col gap-1.5 min-inline-0">
                            <SkeletonBar className="block-3.5 inline-20 max-inline-full" />
                            <SkeletonBar className="block-3 inline-28 max-inline-full" />
                        </div>
                        <SkeletonBar className="shrink-0 block-7 inline-8" />
                    </div>
                ))}
            </div>
        </>
    );
}

function AccountSkeleton() {
    return (
        <section className={CARD_CLASS}>
            <CardHeaderSkeleton />
            {[0, 1, 2].map((index) => (
                <div key={index} className="flex items-center gap-3">
                    <div className="shrink-0 rounded-inner bg-surface-muted block-9 inline-9" />
                    <div className="flex flex-1 flex-col gap-1.5 min-inline-0">
                        <SkeletonBar className="block-3 inline-12" />
                        <SkeletonBar className="block-4 inline-40 max-inline-full" />
                    </div>
                </div>
            ))}
        </section>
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
            <PageHeader title="My profile" summaryLines={[]} summaryLoading />

            <div className="grid grid-cols-1 items-start gap-4 min-inline-0 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="flex flex-col gap-4 min-inline-0">
                    <IdentitySkeleton />
                    <SectionSkeleton fields={5} />
                    <SectionSkeleton fields={2} bio />
                </div>

                <aside className="flex flex-col gap-4 min-inline-0" aria-hidden="true">
                    <AccountSkeleton />
                </aside>
            </div>
        </div>
    );
}
