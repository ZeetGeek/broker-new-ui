"use client";

import { useState } from "react";

import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { Trash2 } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import {
    canDeleteAccount,
    formatDeletionWhen,
    useAccountDeletion,
} from "@/features/profile/use-account-deletion";
import { WizardSection } from "@/features/properties/property-form/form-fields";

/**
 * The last section of a broker's profile: delete the account, or keep it
 * while a deletion is pending. Deletion waits 24 hours before it is final.
 */
export function DeleteAccountSection() {
    const { profile, scheduledAt, busy, error, setError, requestDeletion, keepAccount } =
        useAccountDeletion();
    const [confirmOpen, setConfirmOpen] = useState(false);

    if (!canDeleteAccount(profile)) return null;

    if (scheduledAt) {
        return (
            <WizardSection title="Delete account">
                <div className="flex flex-col gap-3 min-inline-0">
                    <p className="body text-ink">
                        Your account will be deleted{" "}
                        <time dateTime={scheduledAt.toISOString()} className="font-semibold">
                            {formatDeletionWhen(scheduledAt, new Date())}
                        </time>
                        . After that it can&apos;t be recovered.
                    </p>
                    {error ? (
                        <p role="alert" className="body-sm text-danger">
                            {error}
                        </p>
                    ) : null}
                    <Button
                        type="button"
                        variant="secondary"
                        className="self-start"
                        loading={busy}
                        disabled={busy}
                        onClick={() => void keepAccount()}
                    >
                        {busy ? "Keeping your account…" : "Keep my account"}
                    </Button>
                </div>
            </WizardSection>
        );
    }

    return (
        <WizardSection title="Delete account">
            <div className="flex flex-col gap-3 min-inline-0">
                <p className="body text-ink-muted">
                    Your account is deleted 24 hours after you ask. Until then you can sign in and
                    keep it. After that your clients, owners and listings are removed for good.
                </p>
                <Button
                    type="button"
                    variant="destructive"
                    className="self-start"
                    onClick={() => {
                        setError(null);
                        setConfirmOpen(true);
                    }}
                >
                    <Trash2 aria-hidden />
                    Delete account
                </Button>
            </div>

            <ConfirmDialog
                open={confirmOpen}
                onOpenChange={setConfirmOpen}
                title="Delete your account?"
                description="Your account will be deleted in 24 hours, and you'll be signed out on every device now."
                confirmLabel={busy ? "Deleting…" : "Delete account"}
                cancelLabel="Keep account"
                busy={busy}
                onConfirm={() => void requestDeletion()}
            >
                <div className="flex flex-col gap-2">
                    <p className="body-sm text-ink-muted">
                        Changed your mind? Sign in within 24 hours and choose Keep my account.
                    </p>
                    <p className="body-sm text-ink-muted">
                        After 24 hours your clients, owners, listings and deals are removed for good
                        and can&apos;t be recovered. Your listings stop showing to other brokers.
                    </p>
                    {error ? (
                        <p role="alert" className="body-sm text-danger">
                            {error}
                        </p>
                    ) : null}
                </div>
            </ConfirmDialog>
        </WizardSection>
    );
}
