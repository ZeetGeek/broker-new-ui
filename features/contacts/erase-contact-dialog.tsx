"use client";

import { formatPersonName } from "@/lib/format/person-name";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";

import type { DeletedContact } from "@/features/contacts/types";

export function EraseContactDialog({
    contact,
    busy,
    onOpenChange,
    onConfirm,
}: {
    contact: DeletedContact;
    busy: boolean;
    onOpenChange: (open: boolean) => void;
    onConfirm: () => void;
}) {
    return (
        <AppModal
            open
            onOpenChange={onOpenChange}
            size="sm"
            title={`Erase ${formatPersonName(contact.name)}’s details?`}
            description="This can’t be undone."
            footer={
                <AppModalFooter
                    className="flex flex-row flex-wrap items-center justify-end gap-2 inline-full"
                    secondaryLabel="Cancel"
                    secondaryVariant="ghost"
                    secondaryDisabled={busy}
                    onSecondary={() => onOpenChange(false)}
                    primaryLabel="Erase details"
                    primaryType="button"
                    primaryVariant="destructive"
                    primaryDisabled={busy}
                    primaryLoading={busy}
                    onPrimary={onConfirm}
                />
            }
        >
            <p className="body text-ink-muted">
                {contact.type === "buyer"
                    ? "Their name, phone, email, photo and notes are removed. Deal amounts and dates stay in your reports."
                    : "Their name, phone, email, address, photo and notes are removed. Their listings stay in My listings."}{" "}
                Text you typed in tasks isn’t changed.
            </p>
        </AppModal>
    );
}
