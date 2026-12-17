import type { QueryClient } from "@tanstack/react-query";

import { contactsApi } from "@/lib/api/contacts";
import { refreshContactData } from "@/lib/contacts/refresh-contact-data";
import { formatPersonName } from "@/lib/format/person-name";

import toast from "@/components/shared/app-toast";

import type { ContactRef } from "@/features/contacts/restore-contact";

const toastId = (contactId: string) => `contact-deleted-${contactId}`;

/** Once they are restored or erased, the delete can't be undone from the toast. */
export function dismissContactDeletedToast(contactId: string) {
    toast.dismiss(toastId(contactId));
}

/** Undo is a normal restore, so visits cancelled by the delete stay cancelled. */
export function showContactDeletedToast(contact: ContactRef, queryClient: QueryClient) {
    const name = formatPersonName(contact.name);
    return toast.success(`${name} moved to Deleted`, {
        id: toastId(contact.id),
        description: "You can restore them later.",
        action: {
            label: "Undo",
            onClick: () => {
                void contactsApi.restore(contact.type, contact.id).then(
                    () => {
                        refreshContactData(queryClient);
                        toast.success(`${name} restored`);
                    },
                    () =>
                        toast.error(`Couldn’t restore ${name}`, {
                            description: "Open Deleted in Clients and try again.",
                        }),
                );
            },
        },
    });
}
