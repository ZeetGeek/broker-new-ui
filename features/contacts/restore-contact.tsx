"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { contactsApi } from "@/lib/api/contacts";
import { isPhoneInUse } from "@/lib/contacts/contact-conflict";
import { refreshContactData } from "@/lib/contacts/refresh-contact-data";
import { formatPersonName } from "@/lib/format/person-name";
import {
    clientCallingCode,
    clientPhoneForStorage,
    parseClientMobile,
} from "@/lib/validation/client-phone";
import { useMarket } from "@/hooks/use-market";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { CallIcon } from "@/components/shared/icons";

import { TextField } from "@/features/contacts/contact-form-ui";
import { dismissContactDeletedToast } from "@/features/contacts/contact-toast";
import type { DeletedContact } from "@/features/contacts/types";

export type ContactRef = Pick<DeletedContact, "id" | "type" | "name">;

const errorText = (error: unknown, fallback: string) =>
    error instanceof Error && error.message ? error.message : fallback;

/**
 * Restore a client or owner from anywhere. When someone else has their number
 * now, `dialog` asks for another one and finishes the restore; render it once.
 */
export function useRestoreContact() {
    const queryClient = useQueryClient();
    const [restoringId, setRestoringId] = useState<string | null>(null);
    const [needsPhone, setNeedsPhone] = useState<{
        contact: ContactRef;
        onRestored?: () => void;
    } | null>(null);

    const restore = async (contact: ContactRef, onRestored?: () => void) => {
        setRestoringId(contact.id);
        try {
            await contactsApi.restore(contact.type, contact.id);
            dismissContactDeletedToast(contact.id);
            refreshContactData(queryClient);
            toast.success(`${formatPersonName(contact.name)} restored`);
            onRestored?.();
        } catch (error) {
            if (isPhoneInUse(error)) setNeedsPhone({ contact, onRestored });
            else toast.error(errorText(error, "Couldn’t restore them. Try again."));
        } finally {
            setRestoringId(null);
        }
    };

    const dialog = needsPhone ? (
        <NewPhoneDialog
            contact={needsPhone.contact}
            onClose={() => setNeedsPhone(null)}
            onRestored={() => {
                dismissContactDeletedToast(needsPhone.contact.id);
                refreshContactData(queryClient);
                toast.success(`${formatPersonName(needsPhone.contact.name)} restored`);
                setNeedsPhone(null);
                needsPhone.onRestored?.();
            }}
        />
    ) : null;

    return { restore, restoringId, dialog };
}

function NewPhoneDialog({
    contact,
    onClose,
    onRestored,
}: {
    contact: ContactRef;
    onClose: () => void;
    onRestored: () => void;
}) {
    const market = useMarket();
    // Owner contacts are saved with Indian numbers, as in the owner form.
    const countryIso2 = contact.type === "owner" ? "IN" : (market?.iso2 ?? "IN");
    const [phone, setPhone] = useState("");
    const [error, setError] = useState<string>();
    const [busy, setBusy] = useState(false);
    const name = formatPersonName(contact.name);

    const save = async () => {
        if (!parseClientMobile(phone, countryIso2)) {
            setError(
                countryIso2 === "IN"
                    ? "Enter a 10-digit mobile number."
                    : "Enter a valid mobile number.",
            );
            return;
        }
        setBusy(true);
        setError(undefined);
        try {
            await contactsApi.restore(
                contact.type,
                contact.id,
                clientPhoneForStorage(phone, countryIso2),
            );
            onRestored();
        } catch (failure) {
            setError(
                isPhoneInUse(failure)
                    ? "Another contact uses this number too. Enter a different one."
                    : errorText(failure, `Couldn’t restore ${name}. Try again.`),
            );
            setBusy(false);
        }
    };

    return (
        <AppModal
            open
            onOpenChange={(open) => {
                if (!open && !busy) onClose();
            }}
            size="sm"
            title={`Enter a new number for ${name}`}
            description="Someone else in your contacts uses their old number now."
            footer={
                <AppModalFooter
                    className="flex flex-row flex-wrap items-center justify-end gap-2 inline-full"
                    secondaryLabel="Cancel"
                    secondaryDisabled={busy}
                    onSecondary={onClose}
                    primaryType="submit"
                    primaryFormId="restore-contact-phone"
                    primaryLabel={`Restore ${name}`}
                    primaryDisabled={busy}
                    primaryLoading={busy}
                />
            }
        >
            <form
                id="restore-contact-phone"
                noValidate
                onSubmit={(event) => {
                    // The dialog can sit over another form; only this one submits.
                    event.preventDefault();
                    event.stopPropagation();
                    void save();
                }}
            >
                <TextField
                    label="Mobile"
                    id="restore-contact-mobile"
                    startIcon={CallIcon}
                    required
                    type="tel"
                    inputMode="tel"
                    autoComplete="off"
                    value={phone}
                    disabled={busy}
                    onValueChange={(value) => {
                        setPhone(value);
                        setError(undefined);
                    }}
                    error={error}
                    hint={`Country code ${clientCallingCode(countryIso2) ?? ""}`.trim()}
                />
            </form>
        </AppModal>
    );
}
