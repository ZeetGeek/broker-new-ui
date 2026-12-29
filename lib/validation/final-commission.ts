import { percentOfInr } from "@/lib/calc/percent-of";

export type FinalCommissionType = "percent" | "amount";

/**
 * The commission the broker entered when marking a deal sold. The API locks
 * it in place of the listing's commission, so Earnings counts what was agreed.
 */
export type FinalCommission = { percent: number } | { amountInr: number };

export function resolveFinalCommission(
    type: FinalCommissionType,
    value: string | null,
    finalPrice: number,
) {
    // Smart inputs use null for invalid text; an empty string means omitted.
    if (value == null)
        return { amount: null, error: "Enter a valid commission, or leave it blank." };
    if (!value.trim()) return { amount: null, error: null };
    const number = Number(value);
    if (!/^\d+(?:\.\d{1,2})?$/.test(value) || !Number.isFinite(number) || number < 0) {
        return { amount: null, error: "Enter a valid commission, or leave it blank." };
    }
    if (type === "percent" && number > 100) {
        return { amount: null, error: "Enter a commission between 0 and 100%." };
    }
    if (type === "amount" && (!Number.isSafeInteger(number) || number > 99_999_999_999)) {
        return { amount: null, error: "Enter the commission as a whole number, up to 11 digits." };
    }
    if (type === "amount" && finalPrice > 0 && number > finalPrice) {
        return {
            amount: null,
            error: "The commission can't be more than the final price. Check the number of zeros.",
        };
    }
    return {
        amount: type === "percent" ? percentOfInr(finalPrice, number) : number,
        error: null,
    };
}
