import { clientsApi } from "@/lib/api/clients";
import { contactsApi } from "@/lib/api/contacts";
import { exclusiveOwnersApi } from "@/lib/api/exclusive-owners";

import {
    type BuyerContactForm,
    emptyOwnerForm,
    type OwnerContactForm,
} from "@/features/contacts/contact-form-model";
import type { BuyerRow, OwnerRow } from "@/features/contacts/types";

/** Shared by the Contacts page and the sidebar opened over other pages. */
export async function updateBuyerContact(
    buyer: BuyerRow,
    patch: Partial<BuyerContactForm>,
): Promise<BuyerRow> {
    const notes = patch.notes ?? buyer.notes ?? null;
    // Quick edits only change notes. Send just that field: re-sending the whole
    // row would overwrite intent/source defaults and any newer edits.
    await clientsApi.updateNotes(buyer.id, notes);
    return {
        ...buyer,
        notes,
        lastContactedAt: patch.lastSpokeAt || buyer.lastContactedAt,
        details: buyer.details ? { ...buyer.details, ...patch } : buyer.details,
    };
}

export async function updateOwnerContact(
    owner: OwnerRow,
    patch: Partial<OwnerContactForm>,
): Promise<OwnerRow> {
    // A broker-added owner's quick edit is notes only. Send just that field:
    // rebuilding the full form from a list row would blank fields it lacks.
    const onlyNotes = Object.keys(patch).every((key) => key === "notes");
    if (owner.origin === "custom" && onlyNotes && patch.notes !== undefined) {
        const notes = patch.notes.trim() || null;
        await exclusiveOwnersApi.updateNotes(owner.id, notes);
        return {
            ...owner,
            notes: notes ?? undefined,
            details: owner.details ? { ...owner.details, notes: notes ?? "" } : owner.details,
        };
    }
    return contactsApi.saveOwner(
        {
            ...emptyOwnerForm(),
            name: owner.name,
            phone: owner.phoneDigits ?? "",
            status: owner.status ?? "active",
            lastSpokeAt: owner.lastSpokeAt?.slice(0, 10) ?? "",
            tags: owner.tags ?? [],
            notes: owner.notes ?? "",
            ...owner.details,
            ...patch,
        },
        owner.id,
        owner.origin,
    );
}
