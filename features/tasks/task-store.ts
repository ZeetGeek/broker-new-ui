"use client";

import { useState } from "react";

import { useIsMutating, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { isMockMode } from "@/lib/api/mock-mode";
import { type TaskLinkOptionsDto, tasksApi } from "@/lib/api/tasks";

import type { Task } from "./model";
import { TASK_QUERY_KEY, taskPreviewStore, type TaskUpdater } from "./preview-store";
import { TASK_CATALOGS_QUERY_KEY } from "./task-catalogs";
import { applyTaskOps, diffTasks, taskFromDto, withTaskOwnerTypes } from "./task-sync";

export type { TaskUpdater };

const liveTasksKey = (accountId: string) => ["tasks", accountId] as const;

async function fetchTasks(signal?: AbortSignal): Promise<Task[]> {
    return (await tasksApi.list(signal)).map(taskFromDto);
}

export function useTasks(accountId: string) {
    const mock = isMockMode();
    const queryClient = useQueryClient();
    const queryKey = mock ? TASK_QUERY_KEY(accountId) : liveTasksKey(accountId);
    const mutationKey = ["tasks-mutation", accountId];
    const busy = useIsMutating({ mutationKey }) > 0;
    const query = useQuery({
        queryKey,
        queryFn: ({ signal }) => (mock ? taskPreviewStore.list(accountId) : fetchTasks(signal)),
        enabled: !busy,
        staleTime: mock ? Infinity : 30_000,
        refetchOnWindowFocus: !mock,
        refetchOnReconnect: !mock,
        refetchInterval: mock ? false : 30_000,
        retry: mock ? false : 1,
    });
    const mutation = useMutation({
        mutationKey,
        scope: { id: `tasks-mutation:${accountId}` },
        onMutate: async () => {
            if (!mock) await queryClient.cancelQueries({ queryKey });
        },
        mutationFn: async (next: Task[] | TaskUpdater | "reset") => {
            if (mock) {
                if (next === "reset") return taskPreviewStore.reset(accountId);
                return typeof next === "function"
                    ? taskPreviewStore.update(accountId, next)
                    : taskPreviewStore.save(accountId, next);
            }
            if (next === "reset") return fetchTasks();
            await queryClient.cancelQueries({ queryKey });
            const current = queryClient.getQueryData<Task[]>(queryKey) ?? (await fetchTasks());
            const after = withTaskOwnerTypes(
                current,
                typeof next === "function" ? next(current) : next,
                queryClient.getQueryData<TaskLinkOptionsDto>(TASK_CATALOGS_QUERY_KEY),
            );
            return applyTaskOps(diffTasks(current, after), current);
        },
        onSuccess: (tasks) => queryClient.setQueryData(queryKey, tasks),
        onError: () => {
            if (!mock) void queryClient.invalidateQueries({ queryKey });
        },
    });
    const save = async (next: Task[]): Promise<void> => {
        await mutation.mutateAsync(next);
    };
    const [pendingAdd, setPendingAdd] = useState<Task | null>(null);
    /** Pass the new task as `adding` so lists can hold its place until it is saved. */
    const update = async (updater: TaskUpdater, adding?: Task): Promise<void> => {
        setPendingAdd(adding ?? null);
        await mutation.mutateAsync(updater);
    };
    const reset = async (): Promise<void> => {
        if (mock) {
            await mutation.mutateAsync("reset");
            return;
        }
        await query.refetch({ throwOnError: true });
    };
    // Derived, so the placeholder and the saved row swap in the same render.
    const adding =
        busy && pendingAdd && !query.data?.some((task) => task.id === pendingAdd.id)
            ? pendingAdd
            : null;
    return {
        tasks: query.data ?? [],
        adding,
        isLoading: query.isPending,
        // A failed background poll keeps the tasks already on screen; only a
        // first load with nothing cached is an error.
        error: query.data ? null : query.error,
        save,
        update,
        reset,
        busy,
        isLive: !mock,
    };
}
