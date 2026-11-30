"use client";

import { ReminderPicker } from "@/components/shared/reminder-picker";

import { MAX_TASK_REMINDERS, TASK_REMINDERS, taskReminderAt, taskReminderLabel } from "./model";

export function TaskReminderPicker({
    dueDate,
    dueTime,
    ...props
}: {
    reminders: number[];
    dueDate: string;
    dueTime: string;
    now: number;
    onChange: (reminders: number[]) => void;
    disabled?: boolean;
}) {
    return (
        <ReminderPicker
            {...props}
            maxReminders={MAX_TASK_REMINDERS}
            getReminderAt={(minutes) => taskReminderAt({ dueDate, dueTime }, minutes)}
            getReminderLabel={taskReminderLabel}
            presets={TASK_REMINDERS}
            subjectLabel="task"
            scheduleLabel="due date"
            hint="You always get a reminder at task start. Extra reminders go off before the due time while the app is open. Times are in IST."
        />
    );
}
