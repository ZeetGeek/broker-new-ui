import {
    DrawerLoading,
    DrawerSkeletonField,
    DrawerSkeletonSection,
} from "@/components/shared/drawer-skeleton";
import { Skeleton } from "@/components/shared/skeleton";

import { TaskPanel } from "./task-panel";

type TaskDrawerMode = "create" | "detail" | "edit" | "reschedule" | "reminder" | "reminders";

const titles: Record<TaskDrawerMode, string> = {
    create: "Add task",
    detail: "Task details",
    edit: "Edit task",
    reschedule: "Reschedule task",
    reminder: "Task reminders",
    reminders: "Your reminders",
};

export function TaskDrawerSkeleton({
    mode,
    onClose,
}: {
    mode: TaskDrawerMode;
    onClose: () => void;
}) {
    const fullForm = mode === "create" || mode === "edit";
    return (
        <TaskPanel title={titles[mode]} onClose={onClose}>
            <DrawerLoading label={mode === "reminders" ? "Loading your reminders" : "Loading task"}>
                {fullForm ? (
                    <DrawerSkeletonSection>
                        <DrawerSkeletonField />
                        <DrawerSkeletonField className="block-20" />
                    </DrawerSkeletonSection>
                ) : (
                    <div className="mbe-5 grid gap-2">
                        <Skeleton className="rounded-sm block-5 inline-3/4" />
                        <Skeleton className="rounded-sm block-3 inline-1/2" />
                    </div>
                )}
                <DrawerSkeletonSection>
                    <div className="grid grid-cols-2 gap-3">
                        <DrawerSkeletonField />
                        <DrawerSkeletonField />
                    </div>
                </DrawerSkeletonSection>
                <DrawerSkeletonSection>
                    <Skeleton className="block-10 inline-full" />
                </DrawerSkeletonSection>
            </DrawerLoading>
        </TaskPanel>
    );
}
