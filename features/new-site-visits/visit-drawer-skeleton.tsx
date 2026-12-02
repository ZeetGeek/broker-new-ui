import {
    DrawerLoading,
    DrawerSkeletonChips,
    DrawerSkeletonField,
    DrawerSkeletonSection,
    DrawerSkeletonSummary,
} from "@/components/shared/drawer-skeleton";
import { Skeleton } from "@/components/shared/skeleton";

export function VisitDrawerSkeleton({ mode }: { mode: "schedule" | "reschedule" | "detail" }) {
    return (
        <DrawerLoading label={mode === "detail" ? "Loading visit details" : "Loading visit form"}>
            <DrawerSkeletonSection>
                {mode === "schedule" ? (
                    <>
                        <DrawerSkeletonField />
                        <DrawerSkeletonField />
                    </>
                ) : (
                    <DrawerSkeletonSummary />
                )}
            </DrawerSkeletonSection>
            <DrawerSkeletonSection>
                {mode === "detail" ? (
                    <div className="grid grid-cols-2 gap-3">
                        <Skeleton className="block-12 inline-full" />
                        <Skeleton className="block-12 inline-full" />
                    </div>
                ) : (
                    <>
                        <DrawerSkeletonChips />
                        <DrawerSkeletonField />
                        <DrawerSkeletonChips />
                    </>
                )}
            </DrawerSkeletonSection>
            <DrawerSkeletonSection>
                {mode === "detail" ? (
                    <DrawerSkeletonSummary avatar />
                ) : (
                    <Skeleton className="block-9 inline-full" />
                )}
            </DrawerSkeletonSection>
        </DrawerLoading>
    );
}
