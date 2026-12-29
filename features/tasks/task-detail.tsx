"use client";

import { useRef, useState } from "react";

import { isMockMode } from "@/lib/api/mock-mode";
import { formatVisitDate, formatVisitTime } from "@/lib/visits/time";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import { ContactName } from "@/components/shared/contact-name";
import { DangerMenuItem } from "@/components/shared/danger-menu-item";
import { DrawerSection } from "@/components/shared/drawer-section";
import { DrawerLoading, DrawerSkeletonSummary } from "@/components/shared/drawer-skeleton";
import { EmptyState } from "@/components/shared/empty-state";
import { IconButton } from "@/components/shared/icon-button";
import {
    Bell,
    Building,
    CalendarClock,
    CalendarDays,
    Check,
    Clock,
    Flag,
    LockKeyhole,
    MoreHorizontal,
    Pencil,
    Repeat,
    RotateCcw,
    Trash2,
} from "@/components/shared/icons";
import {
    mobileActionClass,
    MobileActionDrawer,
    mobileActionGroupClass,
} from "@/components/shared/mobile-action-drawer";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { nextTaskDates } from "./lifecycle";
import {
    type Task,
    TASK_PRIORITY_LABELS,
    taskDateLabel,
    taskDueLabel,
    taskGroup,
    taskReminderDescription,
    taskReminders,
    taskStartVerb,
    taskTimeLabel,
} from "./model";
import { taskDisplayTitle } from "./quick-add-parse";
import { taskRepeatLabel } from "./recurrence";
import { useTaskCatalogs } from "./task-catalogs";
import { TaskPanel } from "./task-panel";

import panelStyles from "./task-panel.module.css";
import styles from "./tasks.module.css";

const MENU_CONTENT_CLASS =
    "t-dropdown animate-none! rounded-card border border-border-warm bg-surface p-1.5 text-ink shadow-xl ring-0 min-inline-52 before:backdrop-blur-none data-open:animate-none! data-closed:animate-none!";
const MENU_ITEM_CLASS =
    "body-sm cursor-pointer gap-3 rounded-inner px-3 font-medium text-ink min-block-11 focus:bg-surface-muted! focus:text-ink! data-highlighted:bg-surface-muted! data-highlighted:text-ink!";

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
    const nextDates = nextTaskDates(task, now);
    const nextDate = nextDates?.dueDate || nextDates?.startDate;
    const overdue = taskGroup(task, now) === "overdue";
    const startVerb = taskStartVerb(task, now);
    const reminders = taskReminders(task);
    const mobile = useMobileMenu();
    const [menuOpen, setMenuOpen] = useState(false);
    const pendingAction = useRef<(() => void) | null>(null);
    const open = !task.completedAt && !task.deletedAt;
    function selectAction(action: () => void) {
        pendingAction.current = action;
        setMenuOpen(false);
    }
    const menuTrigger = (
        <IconButton size="md" disabled={busy} aria-label="More task actions">
            <MoreHorizontal aria-hidden />
        </IconButton>
    );
    const headerMenu = task.deletedAt ? undefined : mobile ? (
        <MobileActionDrawer
            open={menuOpen}
            onOpenChange={setMenuOpen}
            onOpenChangeComplete={(isOpen) => {
                if (isOpen) return;
                const action = pendingAction.current;
                pendingAction.current = null;
                action?.();
            }}
            title="Task actions"
            description={task.title}
            trigger={menuTrigger}
        >
            {open && (
                <div className={mobileActionGroupClass}>
                    <button
                        type="button"
                        className={mobileActionClass}
                        disabled={busy}
                        onClick={() => selectAction(() => onIntent("reschedule"))}
                    >
                        <CalendarClock aria-hidden />
                        Reschedule
                    </button>
                    <button
                        type="button"
                        className={mobileActionClass}
                        disabled={busy}
                        onClick={() => selectAction(() => onIntent("reminder"))}
                    >
                        <Bell aria-hidden />
                        {reminders.length ? "Manage reminders" : "Add reminder"}
                    </button>
                </div>
            )}
            <div className={mobileActionGroupClass}>
                <button
                    type="button"
                    className={mobileActionClass}
                    data-destructive="true"
                    disabled={busy}
                    onClick={() => selectAction(() => onIntent("delete"))}
                >
                    <Trash2 aria-hidden />
                    Delete task
                </button>
            </div>
        </MobileActionDrawer>
    ) : (
        <DropdownMenu open={menuOpen} onOpenChange={setMenuOpen}>
            <DropdownMenuTrigger disabled={busy} render={menuTrigger} />
            <DropdownMenuContent align="end" className={MENU_CONTENT_CLASS}>
                {open && (
                    <>
                        <DropdownMenuItem
                            className={MENU_ITEM_CLASS}
                            onClick={() => onIntent("reschedule")}
                        >
                            <CalendarClock aria-hidden />
                            Reschedule
                        </DropdownMenuItem>
                        <DropdownMenuItem
                            className={MENU_ITEM_CLASS}
                            onClick={() => onIntent("reminder")}
                        >
                            <Bell aria-hidden />
                            {reminders.length ? "Manage reminders" : "Add reminder"}
                        </DropdownMenuItem>
                        <DropdownMenuSeparator className="my-1" />
                    </>
                )}
                <DangerMenuItem
                    label="Delete task"
                    icon="trash"
                    onSelect={() => {
                        setMenuOpen(false);
                        onIntent("delete");
                    }}
                />
            </DropdownMenuContent>
        </DropdownMenu>
    );
    return (
        <TaskPanel
            title="Task details"
            onClose={onClose}
            busy={busy}
            headerActions={headerMenu}
            footer={
                <AppModalFooter className={styles.detailFooter}>
                    {task.deletedAt ? (
                        <Button
                            variant="accent"
                            size={mobile ? "lg" : "default"}
                            disabled={busy}
                            onClick={onRestore}
                        >
                            <RotateCcw aria-hidden />
                            Restore task
                        </Button>
                    ) : (
                        <>
                            <Button
                                variant="outline"
                                size={mobile ? "lg" : "default"}
                                onClick={() => onIntent("edit")}
                                disabled={busy}
                            >
                                <Pencil aria-hidden />
                                Edit task
                            </Button>
                            <Button
                                variant={task.completedAt ? "outline" : "accent"}
                                size={mobile ? "lg" : "default"}
                                disabled={busy}
                                onClick={onComplete}
                            >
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
            <div className="flex flex-col min-inline-0">
                <div className="flex flex-col min-inline-0">
                    <section className={styles.taskIntro} aria-label="Task">
                        <div className={styles.taskHeadline}>
                            <div>
                                <h2>{taskDisplayTitle(task, catalogs, now)}</h2>
                            </div>
                        </div>
                        {task.details && <p className={styles.taskNote}>{task.details}</p>}
                        {overdue && (
                            <div className={styles.taskPrompt} role="status">
                                <Clock aria-hidden />
                                <div>
                                    <strong>This task is overdue</strong>
                                    <p>Mark it done, or move it to a new date.</p>
                                </div>
                            </div>
                        )}
                    </section>

                    <DrawerSection
                        title="Date and time"
                        description={`Check when this task ${startVerb.toLowerCase()} and when it’s due.`}
                    >
                        <div className="flex flex-col gap-4">
                            <section
                                className={styles.taskSchedule}
                                aria-label="Task date and time"
                            >
                                <div>
                                    <CalendarDays aria-hidden />
                                    <div>
                                        <span>{startVerb}</span>
                                        <p>
                                            {task.startDate
                                                ? taskDateLabel(task.startDate, now)
                                                : "No start date"}
                                            {task.startTime
                                                ? ` · ${taskTimeLabel(task.startTime)}`
                                                : ""}
                                        </p>
                                    </div>
                                </div>
                                <div>
                                    <Clock aria-hidden />
                                    <div>
                                        <span>Due · IST</span>
                                        <p className={overdue ? styles.overdue : undefined}>
                                            {task.dueDate
                                                ? taskDueLabel({ ...task, completedAt: null }, now)
                                                : "No due date"}
                                        </p>
                                    </div>
                                </div>
                            </section>
                            {task.repeat && (
                                <div className={styles.taskLine}>
                                    <span className={styles.taskLineIcon} aria-hidden>
                                        <Repeat />
                                    </span>
                                    <div>
                                        <span>Repeats</span>
                                        <strong>{taskRepeatLabel(task.repeat)}</strong>
                                        {(task.repeat.until || !task.completedAt) && (
                                            <p>
                                                {task.repeat.until
                                                    ? `Ends ${taskDateLabel(task.repeat.until, now)}. `
                                                    : ""}
                                                {!task.completedAt
                                                    ? nextDate
                                                        ? `Complete this task to add the next one for ${taskDateLabel(nextDate, now)}.`
                                                        : "This is the last one in this schedule."
                                                    : ""}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    </DrawerSection>

                    <DrawerSection
                        title="Reminders and priority"
                        description="See when you’ll be reminded and how urgent this is."
                    >
                        <div className={styles.taskGroup}>
                            <div className={styles.taskLine}>
                                <span className={styles.taskLineIcon} aria-hidden>
                                    <Bell />
                                </span>
                                <div>
                                    <span>Reminders</span>
                                    {task.completedAt || task.deletedAt ? (
                                        <strong>
                                            {task.deletedAt
                                                ? "Off · task deleted"
                                                : "Off · task completed"}
                                        </strong>
                                    ) : reminders.length === 0 ? (
                                        <strong>No reminders</strong>
                                    ) : (
                                        <ul className={styles.taskReminders}>
                                            {reminders.map((reminder) => (
                                                <li key={reminder.key}>
                                                    <strong>
                                                        {taskReminderDescription(reminder)}
                                                        {task.deliveredReminderKeys.includes(
                                                            reminder.key,
                                                        )
                                                            ? " · sent"
                                                            : ""}
                                                    </strong>
                                                    <p>
                                                        {reminder.at
                                                            ? `${formatVisitDate(reminder.at)}, ${formatVisitTime(reminder.at)} IST`
                                                            : "Set a start date and time"}
                                                    </p>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            </div>
                            <div className={styles.taskLine}>
                                <span
                                    className={styles.taskLineIcon}
                                    data-priority={task.priority}
                                    aria-hidden
                                >
                                    <Flag />
                                </span>
                                <div>
                                    <span>Priority</span>
                                    <strong
                                        className={styles.priorityText}
                                        data-priority={task.priority}
                                    >
                                        {TASK_PRIORITY_LABELS[task.priority]}
                                    </strong>
                                </div>
                            </div>
                        </div>
                    </DrawerSection>

                    {(client || owner || property || loadingLinks) && (
                        <DrawerSection
                            title="Linked records"
                            description="Clients, owners and property linked to this task."
                        >
                            <div className="flex flex-col gap-4">
                                <div className={styles.taskGroup}>
                                    {client && (
                                        <div className={styles.taskLine}>
                                            <UserAvatar name={client.name} size="sm" />
                                            <div>
                                                <span>
                                                    Client{client.type ? ` · ${client.type}` : ""}
                                                </span>
                                                <strong>
                                                    <ContactName
                                                        name={client.name}
                                                        isDeleted={
                                                            task.client?.id === client.id &&
                                                            task.client.deleted
                                                        }
                                                        contactId={client.id}
                                                        contactType="buyer"
                                                    />
                                                </strong>
                                                {client.requirement && <p>{client.requirement}</p>}
                                            </div>
                                        </div>
                                    )}
                                    {owner && (
                                        <div className={styles.taskLine}>
                                            <UserAvatar name={owner.name} size="sm" />
                                            <div>
                                                <span>Owner</span>
                                                <strong>
                                                    <ContactName
                                                        name={owner.name}
                                                        isDeleted={
                                                            task.owner?.id === owner.id &&
                                                            task.owner.deleted
                                                        }
                                                        contactId={owner.id}
                                                        contactType="owner"
                                                    />
                                                </strong>
                                            </div>
                                        </div>
                                    )}
                                    {property && (
                                        <div
                                            className={`${styles.taskLine} ${styles.taskLineWide}`}
                                        >
                                            <span className={styles.taskLineIcon} aria-hidden>
                                                <Building />
                                            </span>
                                            <div>
                                                <span>Property</span>
                                                <strong>{property.title}</strong>
                                                {(propertyPlace || property.configLabel) && (
                                                    <p>
                                                        {[property.configLabel, propertyPlace]
                                                            .filter(Boolean)
                                                            .join(" · ")}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                                {loadingLinks && (
                                    <DrawerLoading label="Loading linked records">
                                        <DrawerSkeletonSummary avatar />
                                    </DrawerLoading>
                                )}
                                <p className={styles.taskMuted}>
                                    {isMockMode() ? "Linked records are sample data. " : ""}Changes
                                    to this task don’t change these records.
                                </p>
                            </div>
                        </DrawerSection>
                    )}
                </div>
                <div className={`${panelStyles.formNote} mbs-6`}>
                    <span className={panelStyles.formNoteIcon} aria-hidden>
                        <LockKeyhole />
                    </span>
                    <div>
                        <strong>Only you can see this task</strong>
                        <p>
                            Created {formatVisitDate(task.createdAt)},{" "}
                            {formatVisitTime(task.createdAt)} IST
                            {task.completedAt
                                ? ` · Completed ${formatVisitDate(task.completedAt)}, ${formatVisitTime(task.completedAt)} IST`
                                : ""}
                        </p>
                    </div>
                </div>
                {error && (
                    <p className={`${styles.error} mbs-4`} role="alert">
                        {error}
                    </p>
                )}
            </div>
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
