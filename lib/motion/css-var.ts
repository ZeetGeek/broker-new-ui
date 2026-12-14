export function readRootVar(name: string): string {
    return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

/** Time tokens may be minified from `1000ms` to `1s`, so seconds convert to ms.
    Unitless tokens (ratios, opacities) pass through unchanged. */
export function readRootMs(name: string, fallback: number): number {
    const raw = readRootVar(name);
    const value = parseFloat(raw);
    if (!Number.isFinite(value)) return fallback;
    if (raw.endsWith("s") && !raw.endsWith("ms")) return value * 1000;
    return value;
}

/** Length tokens have already passed through PostCSS and may now be in rem. */
export function readRootPx(name: string, fallback: number): number {
    const raw = readRootVar(name);
    const value = parseFloat(raw);
    if (!Number.isFinite(value)) return fallback;
    if (raw.endsWith("rem")) {
        const rootSize = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return value * (Number.isFinite(rootSize) && rootSize > 0 ? rootSize : 16);
    }
    return value;
}
