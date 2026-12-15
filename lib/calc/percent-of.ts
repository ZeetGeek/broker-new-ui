/**
 * `percent`% of a whole-rupee amount, rounded half up to whole rupees.
 *
 * Integer maths, no float drift: 1.15% of ₹15,55,000 is exactly ₹17,882.50,
 * which `Math.round(amount * percent / 100)` turns into ₹17,882. The API locks
 * a sold deal's commission with this same rule (`lead-close-snapshot.ts`), so
 * every estimate the app shows matches the number saved at close.
 *
 * Percent is held to 4 decimal places, as the API does.
 */
export function percentOfInr(amountInr: number, percent: number): number {
    if (!Number.isFinite(amountInr) || !Number.isFinite(percent)) return 0;
    if (amountInr <= 0 || percent <= 0) return 0;
    const amount = BigInt(Math.round(amountInr));
    const scaled = BigInt(Math.round(percent * 10_000));
    return Number((amount * scaled + BigInt(500_000)) / BigInt(1_000_000));
}
