import { ApiError } from "@/lib/api/client";

/** The API's reason for refusing a phone number, read from a 409. */
function conflictBody(error: unknown): Record<string, unknown> | null {
    if (!(error instanceof ApiError) || error.status !== 409) return null;
    const body = error.body as { message?: unknown } | null | undefined;
    // The API wraps the reason it threw under `message`.
    const reason = body && typeof body.message === "object" ? body.message : body;
    return reason && typeof reason === "object" ? (reason as Record<string, unknown>) : null;
}

/** A deleted contact that still holds the number the broker typed. */
export type DeletedPhoneHolder = {
    /** Missing when the contact belongs to a teammate and can't be shown. */
    contact: { id: string; name: string } | null;
};

/** The number belongs to a deleted contact: offer Restore or "different person". */
export function deletedPhoneHolderFrom(error: unknown): DeletedPhoneHolder | null {
    const reason = conflictBody(error);
    if (reason?.code !== "contact_deleted") return null;
    const contact = reason.contact as { id?: unknown; name?: unknown } | null | undefined;
    return {
        contact:
            typeof contact?.id === "string"
                ? { id: contact.id, name: typeof contact.name === "string" ? contact.name : "" }
                : null,
    };
}

/** Restoring failed because another contact has the number now. */
export function isPhoneInUse(error: unknown): boolean {
    return conflictBody(error)?.code === "phone_in_use";
}
