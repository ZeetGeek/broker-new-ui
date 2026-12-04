import { daysSince } from "@/lib/api/pipeline";
import { formatPrice, formatRent } from "@/lib/format/price";

import type { DealItem } from "@/features/pipeline/types";
import { isLiveStage, SLOW_AFTER_DAYS, STALLED_AFTER_DAYS } from "@/features/pipeline/types";

/** `unknown` when the deal has no usable date — never guessed as fresh. */
export type AttentionTone = "healthy" | "slow" | "quiet" | "unknown";

/** Whole days, or null when the date is missing, unparseable or in the future (clock skew). */
function knownDays(iso: string | null): number | null {
    const days = daysSince(iso || null);
    return days == null || !Number.isFinite(days) || days < 0 ? null : days;
}

export function daysWithoutMovement(deal: DealItem): number | null {
    return knownDays(deal.lastContactedAt ?? deal.stageEnteredAt);
}

export function daysInStage(deal: DealItem): number | null {
    return knownDays(deal.stageEnteredAt);
}

export function dealAttention(deal: DealItem): AttentionTone {
    if (!isLiveStage(deal.status)) return "healthy";
    const days = daysWithoutMovement(deal);
    if (days == null) return "unknown";
    if (days >= STALLED_AFTER_DAYS) return "quiet";
    if (days >= SLOW_AFTER_DAYS) return "slow";
    return "healthy";
}

export type ColumnValue = {
    sale: string | null;
    rent: string | null;
};

export function columnValue(deals: DealItem[]): ColumnValue {
    const sale = deals
        .filter((deal) => !deal.property.isRent)
        .reduce((sum, deal) => sum + deal.property.amountInr, 0);
    const rent = deals
        .filter((deal) => deal.property.isRent)
        .reduce((sum, deal) => sum + deal.property.amountInr, 0);

    return {
        sale: sale > 0 ? formatPrice(sale) : null,
        rent: rent > 0 ? formatRent(rent) : null,
    };
}
