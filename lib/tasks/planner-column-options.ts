export const PLANNER_DAY_COUNTS = [1, 3, 5, 7] as const;

/**
 * History offers the usual steps plus "every populated day" when that fits, so a few
 * dates are never hidden behind the arrows. A single choice is not worth a control.
 */
export function plannerColumnPickerOptions(
    populatedDayCount: number,
    viewportMax: number,
    calendar = false,
): number[] {
    if (calendar) {
        const fits = PLANNER_DAY_COUNTS.filter((count) => count <= viewportMax);
        return fits.length > 1 ? [...fits] : [];
    }
    const maxVisible = Math.min(viewportMax, populatedDayCount);
    const counts: number[] = PLANNER_DAY_COUNTS.filter((count) => count <= maxVisible);
    if (populatedDayCount <= viewportMax && !counts.includes(populatedDayCount))
        counts.push(populatedDayCount);
    return counts.length > 1 ? counts : [];
}

export function resolvePlannerVisibleColumns(
    preferredColumns: number,
    populatedDayCount: number,
    viewportMax: number,
    pickerOptions: number[],
    calendar = false,
): number {
    if (calendar) {
        if (!pickerOptions.length) return Math.min(Math.max(preferredColumns, 1), viewportMax);
        const chosen = pickerOptions.includes(preferredColumns)
            ? preferredColumns
            : Math.max(...pickerOptions);
        return Math.min(chosen, viewportMax);
    }
    if (populatedDayCount <= 0) return Math.min(Math.max(preferredColumns, 1), viewportMax);
    const maxVisible = Math.min(viewportMax, populatedDayCount);
    if (!pickerOptions.length) return Math.min(maxVisible, 1);
    const chosen = pickerOptions.includes(preferredColumns)
        ? preferredColumns
        : Math.max(...pickerOptions);
    return Math.min(chosen, maxVisible);
}

export function plannerColumnLabel(count: number): { label: string; ariaLabel: string } {
    return count === 1
        ? { label: "1 col", ariaLabel: "Show one column" }
        : { label: `${count} cols`, ariaLabel: `Show ${count} columns` };
}
