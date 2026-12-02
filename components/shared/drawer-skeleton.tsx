import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { LoadingState } from "@/components/empty-state/loading-state";
import { Skeleton } from "@/components/shared/skeleton";

import styles from "./drawer-skeleton.module.css";

export function DrawerLoading({
    label,
    children,
    className,
}: {
    label: string;
    children: ReactNode;
    className?: string;
}) {
    return (
        <LoadingState label={label} className={cn(styles.loading, className)}>
            {children}
        </LoadingState>
    );
}

export function DrawerSkeletonSection({ children }: { children: ReactNode }) {
    return (
        <div className="grid gap-4 border-be border-border-warm py-5 first:pbs-0 last:border-be-0">
            <div className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                    <Skeleton className="rounded-sm block-4 inline-36 max-inline-full" />
                    <Skeleton className="shrink-0 block-6 inline-6" />
                </div>
                <Skeleton className="rounded-sm block-3 inline-3/4" />
            </div>
            {children}
        </div>
    );
}

export function DrawerSkeletonField({ className }: { className?: string }) {
    return (
        <div className="grid gap-2 min-inline-0">
            <Skeleton className="rounded-sm block-3 inline-24 max-inline-full" />
            <Skeleton className={cn("block-control-md inline-full", className)} />
        </div>
    );
}

export function DrawerSkeletonChips() {
    return (
        <div className="grid grid-cols-3 gap-2 max-inline-80">
            {[0, 1, 2].map((index) => (
                <Skeleton key={index} className="block-control-sm inline-full" />
            ))}
        </div>
    );
}

export function DrawerSkeletonSummary({ avatar = false }: { avatar?: boolean }) {
    return (
        <div className="flex items-center gap-3 min-inline-0">
            <Skeleton className={cn("shrink-0 block-16 inline-16", avatar && "rounded-full")} />
            <div className="grid flex-1 gap-2 min-inline-0">
                <Skeleton className="rounded-sm block-4 inline-3/4" />
                <Skeleton className="rounded-sm block-3 inline-1/2" />
                <Skeleton className="rounded-sm block-3 inline-1/3" />
            </div>
        </div>
    );
}

export function DrawerRecordSkeleton({ label, avatar }: { label: string; avatar?: boolean }) {
    return (
        <DrawerLoading label={label}>
            <div className="mbe-5">
                <DrawerSkeletonSummary avatar={avatar} />
            </div>
            <DrawerSkeletonSection>
                <div className="grid grid-cols-2 gap-3">
                    <Skeleton className="block-10 inline-full" />
                    <Skeleton className="block-10 inline-full" />
                </div>
            </DrawerSkeletonSection>
            <DrawerSkeletonSection>
                <Skeleton className="rounded-sm block-3 inline-full" />
                <Skeleton className="rounded-sm block-3 inline-2/3" />
            </DrawerSkeletonSection>
        </DrawerLoading>
    );
}
