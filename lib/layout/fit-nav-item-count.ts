export type FitNavItemCountInput = {
    /** Width the nav row may fill. */
    availableWidthPx: number;
    /** Gap between two neighbours in the nav row. */
    gapPx: number;
    /** Width of every nav link, in nav order. */
    itemWidthsPx: number[];
    /** Width of the "More" trigger with its default label. */
    moreWidthPx: number;
    /** Index of the active item, or -1 when no item is active. */
    activeIndex: number;
    /** Width of the trigger when it names the active item instead of "More". */
    activeMoreWidthPx: number;
};

/** Sub-pixel slack so a row that fits exactly is not folded by rounding. */
const ROUNDING_SLACK_PX = 0.5;

/**
 * How many nav links fit inline before the rest fold under "More".
 * Returns the full count when every link fits (no trigger needed), and never
 * less than 1 so the row is not reduced to a lone trigger.
 */
export function fitNavItemCount({
    availableWidthPx,
    gapPx,
    itemWidthsPx,
    moreWidthPx,
    activeIndex,
    activeMoreWidthPx,
}: FitNavItemCountInput): number {
    const total = itemWidthsPx.length;
    const limit = availableWidthPx + ROUNDING_SLACK_PX;

    /** widthOfFirst[k] — the first k links plus the gaps between them. */
    const widthOfFirst = [0];
    for (let index = 0; index < total; index += 1) {
        const gap = index === 0 ? 0 : gapPx;
        widthOfFirst.push(widthOfFirst[index] + gap + itemWidthsPx[index]);
    }

    if (widthOfFirst[total] <= limit) {
        return total;
    }

    for (let count = total - 1; count >= 1; count -= 1) {
        const triggerWidthPx = activeIndex >= count ? activeMoreWidthPx : moreWidthPx;
        if (widthOfFirst[count] + gapPx + triggerWidthPx <= limit) {
            return count;
        }
    }

    return Math.min(1, total);
}
