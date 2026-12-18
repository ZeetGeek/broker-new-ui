"use client";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";

export type PropertyDeleteDialogProps = {
    permanent?: boolean;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    busy: boolean;
    onConfirm: () => void;
    /** Why the last attempt failed, shown in the dialog rather than a toast. */
    error?: string | null;
};

/**
 * Destructive confirm. Own footer — primary is danger, not brand.
 */
export function PropertyDeleteDialog({
    permanent = false,
    open,
    onOpenChange,
    title,
    busy,
    onConfirm,
    error,
}: PropertyDeleteDialogProps) {
    return (
        <AppModal
            open={open}
            onOpenChange={onOpenChange}
            size="sm"
            title={permanent ? "Delete this property permanently?" : "Delete this property?"}
            description={
                permanent
                    ? `"${title}" will be removed permanently.`
                    : `"${title}" will move to Deleted.`
            }
            footer={
                <AppModalFooter
                    className="flex flex-row flex-wrap items-center justify-end gap-2 inline-full"
                    secondaryLabel="Keep it"
                    secondaryVariant="ghost"
                    secondaryDisabled={busy}
                    onSecondary={() => onOpenChange(false)}
                    primaryLabel={
                        busy ? "Deleting…" : permanent ? "Delete permanently" : "Delete property"
                    }
                    primaryType="button"
                    primaryVariant="destructive"
                    primarySize="default"
                    primaryDisabled={busy}
                    onPrimary={onConfirm}
                />
            }
        >
            <p className="body text-ink-muted">
                {permanent
                    ? "You can't undo this. The property, its photos, visits and client links will be deleted. Your clients stay."
                    : "It comes off the market right away. Brokers can't find it, pending broker requests are declined and open visit times close. You can restore it as a draft from Deleted."}
            </p>
            {error ? (
                <p role="alert" className="body-sm mbs-3 text-danger">
                    {error}
                </p>
            ) : null}
        </AppModal>
    );
}
