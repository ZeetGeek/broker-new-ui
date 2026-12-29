import {
    type Currency,
    getActiveCurrency,
    usesIndianNumbering,
    withCurrencySymbol,
} from "@/lib/format/currency";

function formatIndianCommission(amount: number, compact: boolean): string {
    if (Math.abs(amount) >= 100_000) {
        const divisor = Math.abs(amount) >= 10_000_000 ? 10_000_000 : 100_000;
        const unit = divisor === 10_000_000 ? "crore" : "lakh";
        return `${(amount / divisor).toFixed(2)}${compact ? (unit === "crore" ? "Cr" : "L") : ` ${unit}`}`;
    }
    if (compact && Math.abs(amount) >= 1_000) {
        return `${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(amount / 1_000)}k`;
    }
    return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(amount);
}

/** Full digits, or K / M / B when compact. Thousands keep one decimal, millions two. */
function formatInternationalCommission(amount: number, compact: boolean): string {
    if (!compact)
        return new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 }).format(amount);
    // Below 1,000 there is no suffix to shorten, so show whole units.
    const abs = Math.abs(amount);
    const maximumFractionDigits = abs >= 1_000_000 ? 2 : abs >= 1_000 ? 1 : 0;
    return new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits }).format(
        amount,
    );
}

/**
 * Earned brokerage totals, distinct from a property's listing ask price.
 * INR: `₹1.25 lakh` / `₹1.25L`. Other currencies: `$125,000` / `$125K`.
 */
export function formatCommission(
    amount: number,
    compact = false,
    currency: Currency = getActiveCurrency(),
): string {
    if (!Number.isFinite(amount)) return "—";
    return withCurrencySymbol(
        currency,
        usesIndianNumbering(currency)
            ? formatIndianCommission(amount, compact)
            : formatInternationalCommission(amount, compact),
    );
}

/** Chart-axis label: `₹6L`, `₹1.5Cr`, `₹50k`, `₹0`, `$50K`. Trailing zeros dropped. */
export function formatCommissionTick(
    amount: number,
    currency: Currency = getActiveCurrency(),
): string {
    return formatCommission(amount, true, currency).replace(
        /\.0+(?=L|Cr)|(\.\d*?[1-9])0+(?=L|Cr)/,
        "$1",
    );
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
