import { z } from "zod";

import { isSavableMobile, mobileErrorMessage } from "@/lib/validation/client-phone";

/** How much of the broker's own words fits in a WhatsApp opener. */
export const REFERRAL_NOTE_MAX = 200;

/**
 * Validation only — no output transforms, so react-hook-form's generic keeps
 * agreeing with the form values. Normalising happens explicitly on submit.
 * Same reasoning as `lib/validation/buyer.ts`.
 */
export function createReferralInviteSchema(countryIso2: string | undefined, countryName?: string) {
    return z.object({
        name: z.string().trim().min(2, "Enter their name").max(80, "Use 80 characters or fewer"),
        phone: z.string().refine(
            // A landline here would mean the WhatsApp invite silently goes nowhere.
            (value) => isSavableMobile(value, countryIso2),
            mobileErrorMessage(countryName),
        ),
        /** Optional. Empty means the default pitch is used. */
        note: z.string().max(REFERRAL_NOTE_MAX, "Use 200 characters or fewer"),
    });
}

export type ReferralInviteFormValues = z.infer<ReturnType<typeof createReferralInviteSchema>>;

export const EMPTY_REFERRAL_INVITE: ReferralInviteFormValues = {
    name: "",
    phone: "",
    note: "",
};
