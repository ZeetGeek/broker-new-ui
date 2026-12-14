import toast from "@/components/shared/app-toast";

import { nextTaskDates, setTaskCompleted } from "./lifecycle";
import type { Task } from "./model";
import { taskDisplayTitle } from "./quick-add-parse";

const NO_CATALOGS = { clients: [], owners: [], properties: [] };

export function showTaskCompletedToast(
    task: Task,
    now: number,
    update: (change: (latest: Task[]) => Task[]) => Promise<unknown>,
) {
    if (task.completedAt) {
        toast.success("Task reopened", { id: `task-completed-${task.id}` });
        return;
    }
    toast.message("task-completed", {
        id: `task-completed-${task.id}`,
        description: nextTaskDates(task, now) ? "Next occurrence added." : undefined,
        detail: taskDisplayTitle(task, NO_CATALOGS, now),
        action: {
            label: "Undo",
            onClick: () => {
                // The lifecycle operation also removes an untouched repeat successor.
                // It rejects reopening if that successor has already been worked on.
                void update((latest) => {
                    const current = latest.find((item) => item.id === task.id);
                    if (!current || current.deletedAt)
                        throw new Error("This task was deleted, so it can't be reopened.");
                    return setTaskCompleted(latest, task.id, false);
                }).then(
                    () => toast.success("Task reopened"),
                    (error: unknown) =>
                        toast.error("Couldn't reopen task", {
                            description:
                                error instanceof Error
                                    ? error.message
                                    : "Open the task and try again.",
                        }),
                );
            },
        },
    });
}
