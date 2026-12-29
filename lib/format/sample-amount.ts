import { type Currency, usesIndianNumbering } from "@/lib/format/currency";
import { formatBudgetAmount } from "@/lib/format/price";

/**
 * Sample amounts (landing-page mockups, "e.g." placeholders) are written in rupees. For any other
 * currency they keep their scale in local style rather than being converted:
 * 1 crore reads as 1 million, so `₹4.8 Cr` → `$4.8M` and `₹95 L` → `$950K`.
 * They are illustrations, so they should look like a premium listing in the
 * visitor's market, not a live exchange rate that goes stale.
 */
const CRORE_TO_MILLION = 10;

export function sampleAmount(amountInr: number, currency: Currency): number {
    return usesIndianNumbering(currency) ? amountInr : amountInr / CRORE_TO_MILLION;
}

export function formatSampleAmount(amountInr: number, currency: Currency): string {
    return formatBudgetAmount(sampleAmount(amountInr, currency), currency);
}

/** `₹4 Cr to ₹5 Cr` / `$4M to $5M`. */
export function formatSampleRange(fromInr: number, toInr: number, currency: Currency): string {
    return `${formatSampleAmount(fromInr, currency)} to ${formatSampleAmount(toInr, currency)}`;
}
