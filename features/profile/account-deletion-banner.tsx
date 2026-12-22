"use client";

import { AlertTriangle } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { formatDeletionWhen, useAccountDeletion } from "@/features/profile/use-account-deletion";

/**
 * Shown on every broker page while a deletion is pending, so a broker who
 * signed back in sees at once that the account is about to go, and can keep it.
 */
export function AccountDeletionBanner() {
    const { scheduledAt, busy, error, keepAccount } = useAccountDeletion();

    if (!scheduledAt) return null;

    return (
        <div
            role="status"
            className="
              flex flex-col gap-3 rounded-lg border border-danger-mid bg-danger-soft p-3
              sm:flex-row sm:items-center sm:justify-between sm:p-4
            "
        >
            <div className="flex items-start gap-2 min-inline-0">
                <AlertTriangle
                    aria-hidden
                    className="mbs-0.5 shrink-0 text-danger block-5 inline-5"
                />
                <div className="flex flex-col gap-1 min-inline-0">
                    <p className="body font-semibold text-ink">
                        Your account will be deleted{" "}
                        <time dateTime={scheduledAt.toISOString()}>
                            {formatDeletionWhen(scheduledAt, new Date())}
                        </time>
                    </p>
                    <p className="body-sm text-ink-muted">
                        After that your clients, owners and listings can&apos;t be recovered.
                    </p>
                    {error ? (
                        <p role="alert" className="body-sm text-danger">
                            {error}
                        </p>
                    ) : null}
                </div>
            </div>
            <Button
                type="button"
                variant="secondary"
                size="sm"
                className="shrink-0 self-start sm:self-auto"
                loading={busy}
                disabled={busy}
                onClick={() => void keepAccount()}
            >
                {busy ? "Keeping your account…" : "Keep my account"}
            </Button>
        </div>
    );
}
