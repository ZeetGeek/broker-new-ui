"use client";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";

export function DeleteOwnerDialog({
    open,
    onOpenChange,
    name,
    busy,
    onConfirm,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    name: string;
    busy: boolean;
    onConfirm: () => void;
}) {
    return (
        <AppModal
            open={open}
            onOpenChange={onOpenChange}
            size="sm"
            title={`Delete ${name}?`}
            description="They will be removed from your owners."
            footer={
                <AppModalFooter
                    className="flex flex-row flex-wrap items-center justify-end gap-2 inline-full"
                    secondaryLabel="Keep owner"
                    secondaryVariant="ghost"
                    secondaryDisabled={busy}
                    onSecondary={() => onOpenChange(false)}
                    primaryLabel="Delete owner"
                    primaryType="button"
                    primaryVariant="destructive"
                    primaryDisabled={busy}
                    primaryLoading={busy}
                    onPrimary={onConfirm}
                />
            }
        >
            <p className="body text-ink-muted">
                This can’t be undone. Their listings stay in My listings without an owner attached.
            </p>
        </AppModal>
    );
}
