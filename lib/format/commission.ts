import {
    type Currency,
    getActiveCurrency,
    usesIndianNumbering,
    withCurrencySymbol,
} from "@/lib/format/currency";

const intlGrouped = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const intlThousands = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
});
const intlMillions = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 2,
});

/** Every currency but INR: `$94,110` in full, `$94.1K` / `$1.36M` when compact. */
function formatInternationalCommission(
    amount: number,
    compact: boolean,
    currency: Currency,
): string {
    const abs = Math.abs(amount);
    const text =
        abs >= 1_000_000
            ? intlMillions.format(abs)
            : compact && abs >= 1_000
              ? intlThousands.format(abs)
              : intlGrouped.format(abs);
    return `${amount < 0 ? "-" : ""}${withCurrencySymbol(currency, text)}`;
}

/**
 * Earned brokerage totals, distinct from a property's listing ask price. Shown
 * in the account's market currency: lakh / crore for INR, K / M for the rest.
 */
export function formatCommission(
    amountInr: number,
    compact = false,
    currency: Currency = getActiveCurrency(),
): string {
    if (!Number.isFinite(amountInr)) return "—";
    if (!usesIndianNumbering(currency)) {
        return formatInternationalCommission(amountInr, compact, currency);
    }
    if (Math.abs(amountInr) >= 100_000) {
        const divisor = Math.abs(amountInr) >= 10_000_000 ? 10_000_000 : 100_000;
        const unit = divisor === 10_000_000 ? "crore" : "lakh";
        return `₹${(amountInr / divisor).toFixed(2)}${compact ? (unit === "crore" ? "Cr" : "L") : ` ${unit}`}`;
    }
    if (compact && Math.abs(amountInr) >= 1_000) {
        return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(amountInr / 1_000)}k`;
    }
    return `₹${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amountInr)}`;
}

/** Chart-axis label: `₹6L`, `₹1.5Cr`, `₹50k`, `₹0` (`$20K` outside INR). Trailing zeros dropped. */
export function formatCommissionTick(amountInr: number): string {
    return formatCommission(amountInr, true).replace(/\.0+(?=L|Cr)|(\.\d*?[1-9])0+(?=L|Cr)/, "$1");
}

/** Month keys are calendar months (YYYY-MM), independent of browser timezone. */
export function formatCommissionMonth(monthKey: string, style: "short" | "long" = "long"): string {
    return new Intl.DateTimeFormat("en-IN", {
        month: style,
        year: "numeric",
        timeZone: "UTC",
    }).format(new Date(`${monthKey}-01T00:00:00Z`));
}

export function formatCommissionPeriod(
    first: string,
    last: string,
    style: "short" | "long" = "long",
): string {
    if (first === last) return formatCommissionMonth(first, style);
    const firstLabel =
        first.slice(0, 4) === last.slice(0, 4)
            ? new Intl.DateTimeFormat("en-IN", { month: style, timeZone: "UTC" }).format(
                  new Date(`${first}-01T00:00:00Z`),
              )
            : formatCommissionMonth(first, style);
    return `${firstLabel}–${formatCommissionMonth(last, style)}`;
}
