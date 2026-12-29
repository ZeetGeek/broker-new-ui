"use client";

import { useDeferredValue, useEffect, useState } from "react";

import { tasksSummary } from "@/lib/format/broker-page-summary";
import { useSearchParams } from "@/lib/navigation";
import { matchesCrmSearch } from "@/lib/search/crm-search";
import { CRM_SEARCH_HELP } from "@/lib/search/search-help";

import { PortalSectionNav } from "@/components/layout/portal-section-nav";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { DrawerSection } from "@/components/shared/drawer-section";
import { EmptyState } from "@/components/shared/empty-state";
import { EmptyStateCard } from "@/components/shared/empty-state-card";
import { FilterChip } from "@/components/shared/filter-chip";
import {
    AlertCircle,
    CheckCircle2,
    List,
    Plus,
    RefreshCw,
    Search,
    SlidersHorizontal,
    Trash2,
    X,
} from "@/components/shared/icons";
import {
    ListAddButton,
    ListSearchField,
    ListToolbarSelect,
} from "@/components/shared/list-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import {
    ResponsiveListStatus,
    ResponsiveListToolbar,
} from "@/components/shared/responsive-list-toolbar";
import { StatusTabs } from "@/components/shared/status-tabs";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";

import { useAppSelector } from "@/store/hooks";

import { setTaskCompleted } from "./lifecycle";
import {
    type Task,
    type TaskDraft,
    type TaskDueFilter,
    taskGroup,
    type TaskLinkFilter,
    taskMatchesDueFilter,
    taskMatchesLinkFilter,
    taskMatchesTab,
    type TaskSort,
} from "./model";
import { taskListId } from "./notebook-model";
import { useTaskNotebook } from "./notebook-store";
import { createPlannerTask, movePlannerTask, setTaskDeleted } from "./planner-model";
import { changeTaskQuickly, type TaskQuickChange } from "./quick-actions";
import { useTaskCatalogs } from "./task-catalogs";
import { TaskDeleteDialog, TaskDetail, TaskReminders } from "./task-detail";
import { TaskDrawerSkeleton } from "./task-drawer-skeleton";
import { TaskForm } from "./task-form";
import { type TaskDraftMode, taskFromDraft } from "./task-from-draft";
import { TaskArchive } from "./task-list";
import { TaskPanel } from "./task-panel";
import { TaskPlanner } from "./task-planner";
import { TaskResultsSkeleton } from "./task-results-skeleton";
import { useTasks } from "./task-store";
import { showTaskCompletedToast } from "./task-toast";

import styles from "./tasks.module.css";

const DUE_FILTERS = [
    { value: "", label: "Any date" },
    { value: "overdue", label: "Overdue" },
    { value: "today", label: "Today" },
    { value: "week", label: "Next 7 days" },
    { value: "undated", label: "No due date" },
];
const LINK_FILTERS = [
    { value: "", label: "Any task" },
    { value: "client", label: "Linked to a client" },
    { value: "owner", label: "Linked to an owner" },
    { value: "property", label: "Linked to a property" },
    { value: "personal", label: "Personal tasks only" },
];

export function TasksPage() {
    const accountId = useAppSelector((state) => state.auth.user?.id) ?? "design-preview";
    const initialQuery = useSearchParams().toString();
    return (
        <TasksWorkspace
            key={`${accountId}:${initialQuery}`}
            accountId={accountId}
            initialQuery={initialQuery}
        />
    );
}

function TasksWorkspace({ accountId, initialQuery }: { accountId: string; initialQuery: string }) {
    const {
        tasks,
        adding,
        isLoading,
        error: loadError,
        update,
        reset,
        busy,
        isLive,
    } = useTasks(accountId);
    const lists = useTaskNotebook(accountId);
    const catalogs = useTaskCatalogs();
    // Read incoming links once; workspace interactions never navigate or write browser history.
    const [params, setParams] = useState(() => new URLSearchParams(initialQuery));
    const [now, setNow] = useState(() => Date.now());
    const [error, setError] = useState("");
    const [completionFeedback, setCompletionFeedback] = useState<Record<string, number>>({});
    useEffect(() => {
        const nextExpiry = Math.min(...Object.values(completionFeedback));
        if (!Number.isFinite(nextExpiry)) return;
        const timer = window.setTimeout(
            () => {
                setCompletionFeedback((current) =>
                    Object.fromEntries(
                        Object.entries(current).filter(([, expiry]) => expiry > Date.now()),
                    ),
                );
            },
            Math.max(0, nextExpiry - Date.now()),
        );
        return () => window.clearTimeout(timer);
    }, [completionFeedback]);
    const clearCompletionFeedback = (id: string) => {
        setCompletionFeedback((current) => {
            const next = { ...current };
            delete next[id];
            return next;
        });
    };
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 15_000);
        return () => window.clearInterval(timer);
    }, []);
    const updateWorkspace = (patch: Record<string, string | undefined>) => {
        setParams((current) => {
            const next = new URLSearchParams(current);
            Object.entries(patch).forEach(([key, value]) =>
                value ? next.set(key, value) : next.delete(key),
            );
            return next;
        });
    };
    const rawTab = params.get("tab");
    const tab =
        rawTab === "completed" || rawTab === "deleted" || rawTab === "overdue" ? rawTab : "all";
    const view = params.get("view");
    const selected = tasks.find((task) => task.id === params.get("task"));
    const search = params.get("q") ?? "";
    const deferredSearch = useDeferredValue(search);
    const searchPending = search !== deferredSearch;
    const due = DUE_FILTERS.some((f) => f.value === params.get("due"))
        ? (params.get("due") ?? "")
        : "";
    const linked = LINK_FILTERS.some((f) => f.value === params.get("linked"))
        ? (params.get("linked") ?? "")
        : "";
    const rawSort = params.get("sort");
    const defaultSort = tab === "all" ? "manual" : "due";
    const sort: TaskSort =
        rawSort === "due" || rawSort === "newest" || rawSort === "priority" || rawSort === "title"
            ? rawSort
            : defaultSort;
    const open = tasks.filter((task) => !task.completedAt && !task.deletedAt);
    const overdueCount = open.filter((task) => taskGroup(task, now) === "overdue").length;
    const tabs = [
        {
            value: "all",
            label: "To do",
            count: open.length,
            dotClassName: "bg-sky-400",
        },
        {
            value: "overdue",
            label: "Overdue",
            count: overdueCount,
            dotClassName: "bg-urgent",
        },
        {
            value: "completed",
            label: "Completed",
            count: tasks.filter((task) => task.completedAt && !task.deletedAt).length,
            dotClassName: "bg-emerald-400",
        },
        {
            value: "deleted",
            label: "Deleted",
            count: tasks.filter((task) => task.deletedAt).length,
            dotClassName: "bg-red-400",
        },
    ];
    const visible = tasks.filter((task) => {
        if (!taskMatchesTab(task, tab, !!completionFeedback[task.id], now)) return false;
        if (!taskMatchesDueFilter(task, due as TaskDueFilter, now)) return false;
        if (!taskMatchesLinkFilter(task, linked as TaskLinkFilter)) return false;
        const client = catalogs.clients.find((c) => c.id === task.clientId);
        const property = catalogs.properties.find((p) => p.id === task.propertyId);
        const owner = catalogs.owners.find((o) => o.id === task.ownerId);
        return matchesCrmSearch(deferredSearch, [
            task.title,
            task.details,
            client?.name ?? task.client?.name,
            owner?.name ?? task.owner?.name,
            property?.title ?? task.property?.title,
            property?.locality,
            property?.city,
        ]);
    });
    const close = () => {
        setError("");
        updateWorkspace({
            view: undefined,
            task: undefined,
            visitClient: undefined,
            visitProperty: undefined,
            visitTitle: undefined,
        });
    };
    const intent = (task: Task, nextView: string) => {
        setError("");
        updateWorkspace({ task: task.id, view: nextView });
    };
    const create = () => {
        setError("");
        updateWorkspace({
            task: undefined,
            view: "create",
            visitClient: undefined,
            visitProperty: undefined,
            visitTitle: undefined,
        });
    };
    const clear = () => updateWorkspace({ q: undefined, due: undefined, linked: undefined });
    const commit = async (
        next: (latest: Task[]) => Task[],
        message: string,
        after?: () => void,
        added?: Task,
    ) => {
        setError("");
        try {
            await update(next, added);
            if (message === "Task created") toast.message("task-added");
            else toast.success(message);
            after?.();
        } catch (failure) {
            const message =
                failure instanceof Error
                    ? failure.message
                    : "Couldn’t save your change. Try again.";
            setError(message);
            throw new Error(message);
        }
    };
    const complete = async (task: Task) => {
        if (busy) return;
        setError("");
        const showFeedback = !task.completedAt && tab === "all";
        if (showFeedback) {
            setCompletionFeedback((current) => ({ ...current, [task.id]: Infinity }));
        }
        try {
            const now = Date.now();
            const nextId = crypto.randomUUID();
            await update((latest) =>
                setTaskCompleted(latest, task.id, !task.completedAt, now, nextId),
            );
            if (showFeedback) {
                setCompletionFeedback((current) => ({ ...current, [task.id]: Date.now() + 2000 }));
            } else {
                clearCompletionFeedback(task.id);
            }
            showTaskCompletedToast(task, now, update);
        } catch (failure) {
            clearCompletionFeedback(task.id);
            setError(
                failure instanceof Error
                    ? failure.message
                    : "Couldn’t save your change. Try again.",
            );
        }
    };
    const changeTasks = async (
        updater: (latest: Task[]) => Task[],
        message?: string,
        added?: Task,
    ) => {
        if (busy) return false;
        setError("");
        try {
            await update(updater, added);
            if (message) toast.success(message);
            return true;
        } catch (failure) {
            setError(
                failure instanceof Error
                    ? failure.message
                    : "Couldn’t save your change. Try again.",
            );
            return false;
        }
    };
    const restore = async (task: Task) => {
        if (
            await changeTasks((latest) => setTaskDeleted(latest, task.id, false), "Task restored")
        ) {
            if (view) close();
        }
    };
    const rename = (task: Task, change: TaskQuickChange) => {
        // Only an explicit empty-title submission reaches here; blur cancels an empty edit.
        if (change.title !== undefined && !change.title.trim()) {
            return changeTasks(
                (latest) => setTaskDeleted(latest, task.id, true),
                "Task moved to Deleted",
            );
        }
        return changeTasks((latest) => changeTaskQuickly(latest, task.id, change));
    };
    const quickChange = (task: Task, change: TaskQuickChange) =>
        changeTasks((latest) => changeTaskQuickly(latest, task.id, change));
    const quickAdd = async (
        title: string,
        date: string | null,
        listId?: string,
        extras?: Parameters<typeof createPlannerTask>[5],
    ) => {
        const task = createPlannerTask(
            title,
            date,
            Date.now(),
            crypto.randomUUID(),
            listId,
            extras,
        );
        const saved = await changeTasks((latest) => [...latest, task], undefined, task);
        if (saved) toast.message("task-added");
        return saved;
    };
    const move = async (id: string, date: string | null, beforeId?: string, listId?: string) => {
        const saved = await changeTasks((latest) => {
            const original = new Map(latest.map((task) => [task.id, task.listId]));
            return movePlannerTask(
                latest.map((task) =>
                    task.listId || !task.startDate
                        ? { ...task, listId: taskListId(task, lists.notebook) }
                        : task,
                ),
                id,
                date,
                beforeId,
                Date.now(),
                listId,
            ).map((task) => (task.id === id ? task : { ...task, listId: original.get(task.id) }));
        }, "Task moved");
        if (saved && sort !== "manual") updateWorkspace({ sort: undefined });
        return saved;
    };
    const saveDraft = async (draft: TaskDraft) => {
        if (busy) return;
        const editing = view !== "create" ? selected : undefined;
        const id = editing?.id ?? crypto.randomUUID();
        const created = editing
            ? undefined
            : taskFromDraft(draft, { mode: "create", catalogs, now: Date.now(), id });
        await commit(
            (latest) => {
                if (created) return [created, ...latest];
                const current = latest.find((task) => task.id === id);
                if (!current || current.deletedAt)
                    throw new Error("This task is no longer available to edit.");
                const next = taskFromDraft(draft, {
                    editing: current,
                    mode: view as TaskDraftMode,
                    catalogs,
                    now: Date.now(),
                    id,
                });
                return latest.map((task) => (task.id === id ? next : task));
            },
            editing
                ? view === "reschedule"
                    ? "Task rescheduled"
                    : view === "reminder"
                      ? "Reminder updated"
                      : "Task updated"
                : "Task created",
            () =>
                // New task: close the panel; the toast confirms it. Edits return to the
                // task's detail view they were opened from.
                updateWorkspace({
                    view: editing ? "detail" : undefined,
                    task: editing ? id : undefined,
                    visitClient: undefined,
                    visitProperty: undefined,
                    visitTitle: undefined,
                }),
            created,
        );
    };
    const filtered = !!(due || linked || search.trim());
    const loadingCreate = view === "create" && !catalogs.ready && !catalogs.loadError;
    const loadingRecord =
        isLoading &&
        !selected &&
        (view === "detail" ||
            view === "edit" ||
            view === "reschedule" ||
            view === "reminder" ||
            view === "delete");
    const panelMissing =
        !isLoading &&
        !loadError &&
        view &&
        !["create", "filters", "reminders"].includes(view) &&
        !selected;
    return (
        <div className={styles.page}>
            <PortalSectionNav>
                <PageHeader
                    title="Tasks"
                    summaryLines={tasksSummary(tasks, tab, now, filtered, visible.length)}
                    summaryLoading={isLoading}
                    summaryPlaceholder="Loading your tasks"
                    summaryError={
                        loadError ? "Couldn’t load your task summary. Try again." : undefined
                    }
                />
            </PortalSectionNav>
            <Tabs
                value={tab}
                onValueChange={(value) =>
                    updateWorkspace({
                        tab: value === "all" ? undefined : String(value),
                        due: undefined,
                    })
                }
                className={styles.workspace}
            >
                <ResponsiveListToolbar
                    selection={
                        <>
                            <FilterChip
                                label="Filters"
                                icon={SlidersHorizontal}
                                count={Number(!!due) + Number(!!linked)}
                                isActive={!!(due || linked)}
                                clearable={!!(due || linked)}
                                onClick={() =>
                                    updateWorkspace({ view: "filters", task: undefined })
                                }
                                onClear={() =>
                                    updateWorkspace({ due: undefined, linked: undefined })
                                }
                            />

                            <ResponsiveListStatus
                                mobileDrawer
                                value={tab}
                                options={tabs}
                                label="Status"
                                isLoading={isLoading}
                                onChange={(value) =>
                                    updateWorkspace({
                                        tab: value === "all" ? undefined : value,
                                        due: undefined,
                                    })
                                }
                            >
                                <StatusTabs
                                    tabs={tabs}
                                    value={tab}
                                    label="Task views"
                                    isLoading={isLoading}
                                />
                            </ResponsiveListStatus>
                        </>
                    }
                    search={
                        <ListSearchField
                            searchHelp={CRM_SEARCH_HELP.tasks}
                            aria-label="Search tasks"
                            placeholder="Search"
                            value={search}
                            onChange={(q) => updateWorkspace({ q: q || undefined })}
                            debounceMs={0}
                            fullWidth
                        />
                    }
                    actions={
                        <ListToolbarSelect
                            className={styles.sortControl}
                            mobileDrawer
                            defaultValue={defaultSort}
                            label="Sort tasks"
                            mobileLabel="Sort"
                            value={sort}
                            options={[
                                ...(tab === "all"
                                    ? [{ value: "manual", label: "Default order" }]
                                    : []),
                                {
                                    value: "due",
                                    label:
                                        tab === "completed"
                                            ? "Completion date"
                                            : tab === "deleted"
                                              ? "Deletion date"
                                              : "Due date",
                                },
                                { value: "priority", label: "Priority" },
                                { value: "newest", label: "Newest first" },
                                { value: "title", label: "Task name" },
                            ]}
                            onChange={(value) =>
                                updateWorkspace({
                                    sort: value === defaultSort ? undefined : value,
                                })
                            }
                        />
                    }
                    primaryAction={
                        <ListAddButton label="Add task" shortcutId="add_task" onClick={create} />
                    }
                />
                <div className={styles.board}>
                    {(due || linked) && (
                        <div className={styles.activeFilters}>
                            {due && (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => updateWorkspace({ due: undefined })}
                                >
                                    {DUE_FILTERS.find((f) => f.value === due)?.label}
                                    <X aria-hidden />
                                    <span className="sr-only">Remove due date filter</span>
                                </Button>
                            )}
                            {linked && (
                                <Button
                                    variant="secondary"
                                    size="sm"
                                    onClick={() => updateWorkspace({ linked: undefined })}
                                >
                                    {LINK_FILTERS.find((f) => f.value === linked)?.label}
                                    <X aria-hidden />
                                    <span className="sr-only">Remove linked record filter</span>
                                </Button>
                            )}
                        </div>
                    )}
                    {loadError && (
                        <EmptyStateCard
                            variant="error"
                            icon={AlertCircle}
                            heading="Couldn’t load your tasks"
                            description={
                                isLive
                                    ? "Check your internet and try again."
                                    : "Allow storage in this browser, or reset the task list to start empty."
                            }
                            action={{
                                label: isLive ? "Try again" : "Reset task list",
                                icon: RefreshCw,
                                disabled: busy,
                                onClick: () =>
                                    void reset().catch(() =>
                                        setError(
                                            isLive
                                                ? "Still couldn’t load your tasks. Check your internet and try again."
                                                : "Allow storage in this browser, then try loading tasks again.",
                                        ),
                                    ),
                            }}
                        />
                    )}
                    {error && !view && (
                        <p className={styles.error} role="alert">
                            {error}
                        </p>
                    )}
                    <TabsContent
                        value={tab}
                        className={styles.content}
                        aria-busy={isLoading || searchPending}
                    >
                        {isLoading || searchPending ? (
                            <TaskResultsSkeleton />
                        ) : loadError ? null : tab === "all" &&
                          !filtered &&
                          tasks.length === 0 &&
                          !adding &&
                          !lists.isLoading &&
                          lists.notebook.tabs.length === 1 &&
                          lists.notebook.lists.length === 1 ? (
                            <EmptyStateCard
                                icon={CheckCircle2}
                                heading="No tasks yet"
                                description="Add a call, follow-up or reminder. Link it to a client, owner or property if needed."
                                action={{
                                    label: "Add task",
                                    icon: Plus,
                                    onClick: create,
                                }}
                            />
                        ) : tab === "all" && !filtered ? (
                            <TaskPlanner
                                notebook={lists.notebook}
                                notebookLoading={lists.isLoading}
                                notebookError={lists.error?.message}
                                notebookBusy={lists.busy}
                                onNotebookChange={async (updater) => {
                                    try {
                                        await lists.update(updater);
                                        return true;
                                    } catch (failure) {
                                        setError(
                                            failure instanceof Error
                                                ? failure.message
                                                : "Couldn’t save your lists. Try again.",
                                        );
                                        return false;
                                    }
                                }}
                                tasks={visible}
                                adding={adding}
                                now={now}
                                sort={sort}
                                catalogs={catalogs}
                                busy={busy}
                                onOpen={(task) => intent(task, "detail")}
                                onComplete={complete}
                                onIntent={intent}
                                onRestore={restore}
                                onRename={rename}
                                onQuickChange={quickChange}
                                onAdd={quickAdd}
                                onMove={move}
                            />
                        ) : visible.length ? (
                            <TaskArchive
                                tasks={visible}
                                tab={tab === "all" ? "results" : tab}
                                now={now}
                                sort={sort}
                                catalogs={catalogs}
                                busy={busy}
                                onOpen={(task) => intent(task, "detail")}
                                onComplete={complete}
                                onIntent={intent}
                                onRestore={restore}
                                onRename={rename}
                                onQuickChange={quickChange}
                            />
                        ) : (
                            <EmptyStateCard
                                variant={filtered ? "filtered" : "default"}
                                icon={filtered ? Search : tab === "deleted" ? Trash2 : CheckCircle2}
                                heading={
                                    filtered
                                        ? "No tasks match these filters"
                                        : tab === "deleted"
                                          ? "No deleted tasks"
                                          : tab === "overdue"
                                            ? "No overdue tasks"
                                            : "No completed tasks"
                                }
                                description={
                                    filtered
                                        ? "Try another search or clear filters."
                                        : tab === "deleted"
                                          ? "Deleted tasks show here. You can restore them anytime."
                                          : tab === "overdue"
                                            ? "You’re all caught up. Tasks show here when their due date passes."
                                            : "Tasks you mark done show here. You can reopen them anytime."
                                }
                                action={{
                                    label: filtered ? "Clear filters" : "Back to To do",
                                    icon: filtered ? Search : List,
                                    onClick: filtered
                                        ? clear
                                        : () => updateWorkspace({ tab: undefined }),
                                }}
                            />
                        )}
                    </TabsContent>
                </div>
            </Tabs>
            {view === "filters" && (
                <TaskFilters
                    due={due}
                    linked={linked}
                    onClose={close}
                    onApply={(values) => updateWorkspace({ ...values, view: undefined })}
                />
            )}
            {view === "reminders" && isLoading && (
                <TaskDrawerSkeleton mode="reminders" onClose={close} />
            )}
            {view === "reminders" && !isLoading && (
                <TaskReminders
                    tasks={tasks}
                    now={now}
                    onClose={close}
                    onOpen={(task) => intent(task, "detail")}
                    onEdit={(task) => intent(task, "reminder")}
                />
            )}
            {loadingCreate && <TaskDrawerSkeleton mode="create" onClose={close} />}
            {loadingRecord && (
                <TaskDrawerSkeleton mode={view === "delete" ? "detail" : view} onClose={close} />
            )}
            {view === "create" && !loadingCreate && (
                <TaskForm
                    key={`create-${params.get("visitClient") ?? ""}-${params.get("visitProperty") ?? ""}-${params.get("visitTitle") ?? ""}`}
                    mode="create"
                    prefill={{
                        title: (params.get("visitTitle") ?? "").slice(0, 160),
                        clientId: catalogs.clients.some(
                            (item) => item.id === params.get("visitClient"),
                        )
                            ? params.get("visitClient")!
                            : "",
                        propertyId: catalogs.properties.some(
                            (item) => item.id === params.get("visitProperty"),
                        )
                            ? params.get("visitProperty")!
                            : "",
                    }}
                    busy={busy}
                    onSave={saveDraft}
                    onClose={close}
                    error={error}
                />
            )}
            {selected &&
                !selected.deletedAt &&
                (view === "edit" || view === "reschedule" || view === "reminder") && (
                    <TaskForm
                        key={`${view}-${selected.id}`}
                        task={selected}
                        mode={view}
                        busy={busy}
                        onSave={saveDraft}
                        onClose={close}
                        error={error}
                    />
                )}
            {selected &&
                (view === "detail" ||
                    (!!selected.deletedAt &&
                        ["edit", "reschedule", "reminder", "delete"].includes(view ?? ""))) && (
                    <TaskDetail
                        task={selected}
                        now={now}
                        busy={busy}
                        error={error}
                        onClose={close}
                        onComplete={() => complete(selected)}
                        onRestore={() => restore(selected)}
                        onIntent={(next) => intent(selected, next)}
                    />
                )}
            {selected && !selected.deletedAt && view === "delete" && (
                <TaskDeleteDialog
                    task={selected}
                    busy={busy}
                    error={error}
                    onClose={close}
                    onConfirm={async () => {
                        if (
                            await changeTasks(
                                (latest) => setTaskDeleted(latest, selected.id, true),
                                "Task moved to Deleted",
                            )
                        )
                            close();
                    }}
                />
            )}
            {panelMissing && (
                <TaskPanel title="Task not found" onClose={close}>
                    <EmptyState
                        size="card"
                        icon={List}
                        heading="Task no longer available"
                        description="It may have been deleted. Choose another task from your list."
                        action={{ label: "Back to tasks", icon: List, onClick: close }}
                    />
                </TaskPanel>
            )}
        </div>
    );
}

function TaskFilters({
    due,
    linked,
    onApply,
    onClose,
}: {
    due: string;
    linked: string;
    onApply: (value: { due: string | undefined; linked: string | undefined }) => void;
    onClose: () => void;
}) {
    const [date, setDate] = useState(due);
    const [link, setLink] = useState(linked);
    return (
        <TaskPanel
            compact
            title="Filter tasks"
            description="Find the follow-ups that need your attention."
            onClose={onClose}
            footer={
                <AppModalFooter
                    secondaryLabel="Reset"
                    onSecondary={() => {
                        setDate("");
                        setLink("");
                    }}
                    primaryLabel="Apply filters"
                    primaryVariant="accent"
                    onPrimary={() => onApply({ due: date || undefined, linked: link || undefined })}
                />
            }
        >
            <DrawerSection title="Due date" description="Choose when the tasks are due.">
                <fieldset className={styles.filterGroup}>
                    <legend className="sr-only">Due date</legend>
                    <div className={styles.filterOptions}>
                        {DUE_FILTERS.map((option) => (
                            <FilterChip
                                key={option.value}
                                label={option.label}
                                isActive={date === option.value}
                                onClick={() => setDate(option.value)}
                            />
                        ))}
                    </div>
                </fieldset>
            </DrawerSection>
            <DrawerSection
                title="Linked records"
                description="Show tasks linked to clients, owners or properties."
            >
                <fieldset className={styles.filterGroup}>
                    <legend className="sr-only">Linked records</legend>
                    <div className={styles.filterOptions}>
                        {LINK_FILTERS.map((option) => (
                            <FilterChip
                                key={option.value}
                                label={option.label}
                                isActive={link === option.value}
                                onClick={() => setLink(option.value)}
                            />
                        ))}
                    </div>
                </fieldset>
            </DrawerSection>
            <p className="body-sm mbs-4 text-ink-muted">
                Filters apply to the selected tab. Tasks can link to clients, owners and properties.
            </p>
        </TaskPanel>
    );
}
