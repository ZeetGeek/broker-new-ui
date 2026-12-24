"use client";

import { useState, useSyncExternalStore } from "react";

import { disablePush, enablePush, getPushStatus, subscribeToPushStatus } from "@/lib/push/device";
import type { PushStatus } from "@/lib/push/support";
import { cn } from "@/lib/utils";

import { BellRing } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/config";
import { useAppSelector } from "@/store/hooks";

const COPY: Record<Exclude<PushStatus, "checking" | "unavailable">, [string, string]> = {
    off: [
        "Get reminders on this device",
        `See visit and task reminders even when ${APP_NAME} is closed.`,
    ],
    on: ["Notifications are on for this device", `They arrive even when ${APP_NAME} is closed.`],
    "needs-install": [
        `Add ${APP_NAME} to your home screen`,
        "iPhone and iPad only send reminders from there. Tap Share, choose Add to Home Screen, then open the app and turn notifications on.",
    ],
    blocked: [
        "Notifications are blocked",
        `Allow notifications for ${APP_NAME} in your phone or browser settings, then reload this page.`,
    ],
};

/** Turns push on or off for this device. Renders nothing where push can't work. */
export function PushNotificationsCard({ compact = false }: { compact?: boolean }) {
    const status = useSyncExternalStore(
        subscribeToPushStatus,
        getPushStatus,
        (): PushStatus => "checking",
    );
    const accessToken = useAppSelector((state) => state.auth.accessToken);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState<string | null>(null);

    if (status === "checking" || status === "unavailable") return null;
    // The bell menu only prompts; the Notifications page also lets you turn it off.
    if (compact && (status === "on" || status === "blocked")) return null;

    const run = async (action: () => Promise<unknown>, message: string) => {
        setSaving(true);
        setError(null);
        try {
            await action();
        } catch {
            setError(message);
        } finally {
            setSaving(false);
        }
    };

    const [title, detail] = COPY[status];

    return (
        <section
            aria-label="Notifications on this device"
            className={cn(
                "flex shrink-0 flex-wrap items-center gap-3",
                compact
                    ? "border-be border-border-warm bg-brand-soft px-4 py-3"
                    : "rounded-card bg-surface p-4 shadow-sm",
            )}
        >
            <BellRing aria-hidden className="shrink-0 text-brand block-5 inline-5" />
            <div className="flex-1 basis-48 min-inline-0">
                <p className="body-sm font-semibold text-ink">{title}</p>
                <p className="body-xs text-ink-muted">{detail}</p>
                {error ? (
                    <p role="alert" className="body-xs text-danger">
                        {error}
                    </p>
                ) : null}
            </div>
            {status === "off" ? (
                <Button
                    size="md"
                    variant="accent"
                    loading={saving}
                    disabled={saving}
                    onClick={() =>
                        void run(
                            enablePush,
                            "Couldn't turn on notifications. Check your internet and try again.",
                        )
                    }
                >
                    Turn on
                </Button>
            ) : null}
            {status === "on" && accessToken ? (
                <Button
                    size="md"
                    variant="outline"
                    loading={saving}
                    disabled={saving}
                    onClick={() =>
                        void run(
                            () => disablePush(accessToken),
                            "Couldn't turn off notifications. Try again.",
                        )
                    }
                >
                    Turn off
                </Button>
            ) : null}
        </section>
    );
}
