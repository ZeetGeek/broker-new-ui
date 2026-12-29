import { z } from "zod";

import { isSavableMobile, mobileErrorMessage } from "@/lib/validation/client-phone";
import { isValidPostalCode, POSTAL_CODE_MESSAGE } from "@/lib/validation/postal-code";
import { MAX_CHARS } from "@/lib/validation/text-limits";

export const exclusiveOwnerTypeSchema = z.enum(["individual", "builder", "company"]);
export const exclusiveOwnerSourceSchema = z.enum([
    "referral",
    "walk_in",
    "portal",
    "social",
    "repeat",
    "other",
]);

export function createExclusiveOwnerFormSchema(
    countryIso2: string | undefined,
    countryName?: string,
    savedPhone?: string,
) {
    return z.object({
        fullName: z.string().trim().min(2, "Enter the owner's full name"),
        phone: z
            .string()
            .trim()
            .refine((value) => isSavableMobile(value, countryIso2, savedPhone), {
                message: mobileErrorMessage(countryName),
            }),
        email: z
            .string()
            .trim()
            .refine((value) => !value || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value), {
                message: "Enter a valid email address",
            }),
        ownerType: exclusiveOwnerTypeSchema,
        /** Optional — society is no longer collected on Add owner. */
        society: z.string().trim().optional().or(z.literal("")),
        area: z.string().trim().optional().or(z.literal("")),
        country: z.string().trim().min(1, "Pick a country"),
        state: z.string().trim().min(1, "Pick a state"),
        city: z.string().trim().min(1, "Pick a city"),
        pincode: z
            .string()
            .trim()
            .optional()
            .or(z.literal(""))
            .refine((value) => !value || isValidPostalCode(value), {
                message: POSTAL_CODE_MESSAGE,
            }),
        fullAddress: z.string().trim().optional().or(z.literal("")),
        reraNumber: z.string().trim().optional().or(z.literal("")),
        source: exclusiveOwnerSourceSchema.or(z.literal("")).optional(),
        notes: z
            .string()
            .trim()
            .max(MAX_CHARS.contactNote, `Keep the notes under ${MAX_CHARS.contactNote} characters`)
            .optional()
            .or(z.literal("")),
    });
}

export type ExclusiveOwnerFormValues = z.infer<ReturnType<typeof createExclusiveOwnerFormSchema>>;
