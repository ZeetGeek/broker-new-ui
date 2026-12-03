/**
 * Orders select options for a typed search: an exact name first, then names
 * that start with the search (shorter, closer names first), then everything
 * else in its original order.
 * Filtering is left to the combobox; this only changes the order.
 */
export function rankOptionsByQuery<T>(
    items: readonly T[],
    labelOf: (item: T) => string,
    query: string,
): T[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return [...items];
    const rank = (item: T) => {
        const label = labelOf(item).trim().toLowerCase();
        if (label === needle) return 0;
        if (label.startsWith(needle)) return 1;
        return 2;
    };
    return items
        .map((item, index) => ({ item, index, rank: rank(item), length: labelOf(item).length }))
        .sort(
            (a, b) =>
                a.rank - b.rank || (a.rank === 1 ? a.length - b.length : 0) || a.index - b.index,
        )
        .map(({ item }) => item);
}
