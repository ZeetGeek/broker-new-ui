"use client";

import { useState } from "react";

import { isMockMode } from "@/lib/api/mock-mode";
import { formatVisitDate, formatVisitTime } from "@/lib/visits/time";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import { ContactName } from "@/components/shared/contact-name";
import { DrawerSection } from "@/components/shared/drawer-section";
import { DrawerLoading, DrawerSkeletonSummary } from "@/components/shared/drawer-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import {
    Bell,
    Building,
    CalendarClock,
    Check,
    CheckCircle2,
    ChevronDown,
    Clock,
    LockKeyhole,
    Pencil,
    Repeat,
    RotateCcw,
    Trash2,
    User,
} from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { nextTaskDates } from "./lifecycle";
import {
    type Task,
    TASK_PRIORITY_LABELS,
    taskDateLabel,
    taskDueLabel,
    taskGroup,
    taskReminderDescription,
    taskReminders,
    taskTimeLabel,
} from "./model";
import { taskDisplayTitle } from "./quick-add-parse";
import { taskRepeatLabel } from "./recurrence";
import { useTaskCatalogs } from "./task-catalogs";
import { TaskPanel } from "./task-panel";

import styles from "./tasks.module.css";

export function TaskDetail({
    task,
    now,
    busy,
    error,
    onClose,
    onComplete,
    onRestore,
    onIntent,
}: {
    task: Task;
    now: number;
    busy: boolean;
    error: string;
    onClose: () => void;
    onComplete: () => void;
    onRestore: () => void;
    onIntent: (view: string) => void;
}) {
    const catalogs = useTaskCatalogs();
    const client =
        catalogs.clients.find((c) => c.id === task.clientId) ??
        (task.clientId && task.client
            ? { ...task.client, type: "", requirement: "", phoneDigits: "" }
            : undefined);
    const property =
        catalogs.properties.find((p) => p.id === task.propertyId) ??
        (task.propertyId && task.property
            ? { ...task.property, locality: "", city: "", configLabel: "", address: "" }
            : undefined);
    const owner =
        catalogs.owners.find((o) => o.id === task.ownerId) ??
        (task.ownerId && task.owner ? task.owner : undefined);
    const loadingLinks =
        !catalogs.ready &&
        !catalogs.loadError &&
        Boolean(
            (task.clientId && !client) ||
            (task.ownerId && !owner) ||
            (task.propertyId && !property),
        );
    const propertyPlace = property
        ? [property.locality, property.city].filter(Boolean).join(", ")
        : "";
    const propertyFacts = property
        ? [property.configLabel, property.address].filter(Boolean).join(" · ")
        : "";
    const nextDates = nextTaskDates(task, now);
    const nextDate = nextDates?.dueDate || nextDates?.startDate;
    const overdue = taskGroup(task, now) === "overdue";
    const reminders = taskReminders(task);
    return (
        <TaskPanel
            title="Task details"
            description="Schedule, reminders and linked records."
            onClose={onClose}
            busy={busy}
            footer={
                <AppModalFooter className={styles.detailFooter}>
                    {task.deletedAt ? (
                        <Button variant="accent" disabled={busy} onClick={onRestore}>
                            <RotateCcw aria-hidden />
                            Restore task
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="ghost"
                                className={styles.deleteAction}
                                onClick={() => onIntent("delete")}
                                disabled={busy}
                            >
                                <Trash2 aria-hidden />
                                Delete task
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => onIntent("edit")}
                                disabled={busy}
                            >
                                <Pencil aria-hidden />
                                Edit task
                            </Button>
                            <Button variant="accent" disabled={busy} onClick={onComplete}>
                                {task.completedAt ? (
                                    <RotateCcw aria-hidden />
                                ) : (
                                    <Check aria-hidden />
                                )}
                                {task.completedAt ? "Reopen task" : "Mark done"}
                            </Button>
                        </>
                    )}
                </AppModalFooter>
            }
        >
            <span className={`${styles.statusBadge} ${overdue ? styles.overdueBadge : ""}`}>
                {task.deletedAt ? (
                    <Trash2 aria-hidden />
                ) : task.completedAt ? (
                    <CheckCircle2 aria-hidden />
                ) : (
                    <Clock aria-hidden />
                )}
                {task.deletedAt
                    ? "Deleted"
                    : task.completedAt
                      ? "Completed"
                      : overdue
                        ? "Overdue"
                        : "To do"}
            </span>
            <h2 className={styles.detailTitle}>{taskDisplayTitle(task, catalogs, now)}</h2>
            {task.details && <p className={styles.detailDescription}>{task.details}</p>}
            <DrawerSection
                title="Schedule and reminders"
                description="Review the dates, repeat schedule, reminders and priority."
            >
                <dl>
                    <div className={styles.detailLine}>
                        <CalendarClock aria-hidden />
                        <div>
                            <dt>Start date</dt>
                            <dd>
                                {task.startDate
                                    ? taskDateLabel(task.startDate, now)
                                    : "No start date"}
                                {task.startTime ? ` · ${taskTimeLabel(task.startTime)} IST` : ""}
                            </dd>
                        </div>
                    </div>
                    <div className={styles.detailLine}>
                        <CalendarClock aria-hidden />
                        <div>
                            <dt>Due date</dt>
                            <dd className={overdue ? styles.overdue : undefined}>
                                {task.dueDate
                                    ? `${taskDueLabel({ ...task, completedAt: null }, now)} · IST`
                                    : "No due date"}
                            </dd>
                        </div>
                        {!task.completedAt && !task.deletedAt && (
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onIntent("reschedule")}
                            >
                                Reschedule
                            </Button>
                        )}
                    </div>
                    {task.repeat && (
                        <div className={styles.detailLine}>
                            <Repeat aria-hidden />
                            <div>
                                <dt>Repeat</dt>
                                <dd>{taskRepeatLabel(task.repeat)}</dd>
                                {task.repeat.until && (
                                    <p className="body-xs mbs-1 text-ink-subtle">
                                        Ends {taskDateLabel(task.repeat.until, now)}
                                    </p>
                                )}
                                {!task.completedAt && (
                                    <p className="body-xs mbs-1 text-ink-subtle">
                                        {nextDate
                                            ? `Complete this task to create the next occurrence for ${taskDateLabel(nextDate, now)}.`
                                            : "This is the last occurrence in this schedule."}
                                    </p>
                                )}
                            </div>
                        </div>
                    )}
                    <div className={styles.detailLine}>
                        <Bell aria-hidden />
                        <div>
                            <dt>Reminders</dt>
                            <dd>
                                {task.completedAt || task.deletedAt ? (
                                    task.deletedAt ? (
                                        "Off · task deleted"
                                    ) : (
                                        "Off · task completed"
                                    )
                                ) : reminders.length === 0 ? (
                                    "No reminders"
                                ) : (
                                    <ul className={styles.detailReminders}>
                                        {reminders.map((reminder) => (
                                            <li key={reminder.key}>
                                                <span>
                                                    {taskReminderDescription(reminder)}
                                                    {task.deliveredReminderKeys.includes(
                                                        reminder.key,
                                                    ) ? (
                                                        <span className="text-ink-subtle">
                                                            {" "}
                                                            · delivered
                                                        </span>
                                                    ) : null}
                                                </span>
                                                <span className="body-xs text-ink-subtle">
                                                    {reminder.at
                                                        ? `${formatVisitDate(reminder.at)}, ${formatVisitTime(reminder.at)} IST`
                                                        : "Set a start date and time"}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </dd>
                        </div>
                        {!task.completedAt && !task.deletedAt && (
                            <Button variant="ghost" size="sm" onClick={() => onIntent("reminder")}>
                                {reminders.length ? "Manage" : "Add"}
                            </Button>
                        )}
                    </div>
                    <div className={styles.detailLine}>
                        <Clock aria-hidden />
                        <div>
                            <dt>Priority</dt>
                            <dd>{TASK_PRIORITY_LABELS[task.priority]}</dd>
                        </div>
                    </div>
                </dl>
            </DrawerSection>
            {(client || owner || property || loadingLinks) && (
                <DrawerSection
                    title="Linked records"
                    description="Clients, owners and property linked to this task."
                >
                    {client && (
                        <details className={styles.record}>
                            <summary>
                                <User aria-hidden />
                                <span>
                                    <ContactName
                                        name={client.name}
                                        contactId={client.id}
                                        contactType="buyer"
                                    />
                                    <small>Client{client.type ? ` · ${client.type}` : ""}</small>
                                </span>
                                <ChevronDown aria-hidden />
                            </summary>
                            {client.requirement && <p>{client.requirement}</p>}
                            {client.phoneDigits && <p>+{client.phoneDigits}</p>}
                        </details>
                    )}
                    {owner && (
                        <details className={styles.record}>
                            <summary>
                                <User aria-hidden />
                                <span>
                                    <ContactName
                                        name={owner.name}
                                        contactId={owner.id}
                                        contactType="owner"
                                    />
                                    <small>Owner{isMockMode() ? " · Sample CRM record" : ""}</small>
                                </span>
                                <ChevronDown aria-hidden />
                            </summary>
                            <p>
                                Attached to this private task. The owner’s record stays unchanged.
                            </p>
                        </details>
                    )}
                    {property && (
                        <details className={styles.record}>
                            <summary>
                                <Building aria-hidden />
                                <span>
                                    {property.title}
                                    <small>
                                        Property{propertyPlace ? ` · ${propertyPlace}` : ""}
                                    </small>
                                </span>
                                <ChevronDown aria-hidden />
                            </summary>
                            {propertyFacts && <p>{propertyFacts}</p>}
                        </details>
                    )}
                    {loadingLinks && (
                        <DrawerLoading label="Loading linked records">
                            <DrawerSkeletonSummary avatar />
                        </DrawerLoading>
                    )}
                    <p className="body-xs mbs-3 text-ink-subtle">
                        {isMockMode() ? "Linked records are sample data. " : ""}Changes to this task
                        don’t change these records.
                    </p>
                </DrawerSection>
            )}
            <div className={styles.detailFootnote}>
                <p className="flex items-center gap-1.5">
                    <LockKeyhole className="block-3.5 inline-3.5" aria-hidden />
                    Only you can see this task
                </p>
                <p>
                    Created {formatVisitDate(task.createdAt)}, {formatVisitTime(task.createdAt)} IST
                </p>
                {task.completedAt && (
                    <p>
                        Completed {formatVisitDate(task.completedAt)},{" "}
                        {formatVisitTime(task.completedAt)} IST
                    </p>
                )}
            </div>
            {error && (
                <p className={`${styles.error} mbs-4`} role="alert">
                    {error}
                </p>
            )}
        </TaskPanel>
    );
}

export function TaskDeleteDialog({
    task,
    busy,
    error,
    onClose,
    onConfirm,
}: {
    task: Task;
    busy: boolean;
    error: string;
    onClose: () => void;
    onConfirm: () => void;
}) {
    const catalogs = useTaskCatalogs();
    const [openedAt] = useState(() => Date.now());
    return (
        <AppModal
            open
            size="sm"
            padding="md"
            title="Delete task?"
            showCloseButton={false}
            description="Reminders will stop. You can restore it from Deleted."
            onOpenChange={(open) => !open && !busy && onClose()}
            footer={
                <AppModalFooter
                    className={styles.deleteActions}
                    secondaryLabel="Cancel"
                    secondaryVariant="outline"
                    secondaryDisabled={busy}
                    onSecondary={onClose}
                    primaryLabel="Delete task"
                    primaryVariant="destructive"
                    primaryDisabled={busy}
                    primaryLoading={busy}
                    onPrimary={onConfirm}
                />
            }
        >
            <p className={styles.deleteTaskName}>{taskDisplayTitle(task, catalogs, openedAt)}</p>
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
        </AppModal>
    );
}

export function TaskReminders({
    tasks,
    now,
    onClose,
    onOpen,
    onEdit,
}: {
    tasks: Task[];
    now: number;
    onClose: () => void;
    onOpen: (task: Task) => void;
    onEdit: (task: Task) => void;
}) {
    const catalogs = useTaskCatalogs();
    const reminders = tasks
        .filter((task) => !task.completedAt && !task.deletedAt)
        .flatMap((task) => taskReminders(task).map((reminder) => ({ task, ...reminder })))
        .sort((a, b) => (a.at ?? "9999").localeCompare(b.at ?? "9999"));
    const pending = reminders.filter(
        (reminder) => !reminder.task.deliveredReminderKeys.includes(reminder.key),
    );
    const delivered = reminders
        .filter((reminder) => reminder.task.deliveredReminderKeys.includes(reminder.key))
        .reverse();
    return (
        <TaskPanel
            title="Your reminders"
            description="Upcoming and past reminders for your tasks."
            onClose={onClose}
            footer={
                <AppModalFooter>
                    <Button variant="outline" className="inline-full" onClick={onClose}>
                        Back to tasks
                    </Button>
                </AppModalFooter>
            }
        >
            <p className={styles.reminderIntro}>
                Reminders appear here and as an in-app notification while the app is open.
                Completing or deleting a task stops its reminders.
            </p>
            {reminders.length === 0 && (
                <EmptyState
                    className="py-10"
                    icon={Bell}
                    heading="No reminders yet"
                    description="Add a date and time to a task, then choose when you’d like a reminder."
                />
            )}
            {[
                { label: "Scheduled", tasks: pending },
                { label: "Delivered", tasks: delivered },
            ]
                .filter((group) => group.tasks.length)
                .map((group) => (
                    <DrawerSection
                        key={group.label}
                        title={group.label}
                        description={
                            group.label === "Scheduled"
                                ? "Upcoming reminders for your tasks."
                                : "Reminders you’ve already received."
                        }
                    >
                        {group.tasks.map(({ task, at, minutes, key, kind }) => {
                            return (
                                <article key={`${task.id}-${key}`} className={styles.reminderItem}>
                                    <Bell aria-hidden />
                                    <div>
                                        <button
                                            className={styles.taskTitle}
                                            onClick={() => onOpen(task)}
                                        >
                                            {taskDisplayTitle(task, catalogs, now)}
                                        </button>
                                        <p>
                                            {at
                                                ? `${formatVisitDate(at)}, ${formatVisitTime(at)} IST`
                                                : "Set a start date and time"}
                                            {at &&
                                            Date.parse(at) <= now &&
                                            group.label === "Scheduled"
                                                ? " · Due now"
                                                : ""}
                                        </p>
                                        <p>{taskReminderDescription({ kind, minutes })}</p>
                                    </div>
                                    <Button variant="ghost" size="sm" onClick={() => onEdit(task)}>
                                        Change
                                    </Button>
                                </article>
                            );
                        })}
                    </DrawerSection>
                ))}
        </TaskPanel>
    );
}
