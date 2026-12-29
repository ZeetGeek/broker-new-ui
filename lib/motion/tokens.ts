export const spring = {
    snappy: { type: "spring", stiffness: 500, damping: 30 },
    gentle: { type: "spring", stiffness: 260, damping: 26 },
    bouncy: { type: "spring", stiffness: 400, damping: 17 },
} as const;

export const duration = {
    instant: 0.1,
    fast: 0.16,
    base: 0.22,
    /** Tabs / nav underline slide — matches transitions-dev `--tabs-dur` */
    tabs: 0.25,
    /** Tooltip appear — matches transitions-dev `--tt-in-dur` / `--duration-quick` */
    tooltipIn: 0.15,
    /** Tooltip leave — matches transitions-dev `--tt-out-dur` (faster than open) */
    tooltipOut: 0.05,
    slow: 0.32,
} as const;

export const ease = {
    out: [0.16, 1, 0.3, 1],
    in: [0.7, 0, 0.84, 0],
    inOut: [0.65, 0, 0.35, 1],
    /** Surface moves — matches transitions-dev `--tabs-ease` / smooth-out */
    smoothOut: [0.22, 1, 0.36, 1],
} as const;

export const scale = {
    /** Photo zoom inside a clipped card frame — small enough not to read as a layout shift. */
    imageHover: 1.04,
} as const;

/**
 * Landing-page reveals (marketing only, not app chrome).
 * transitions-dev text reveal: 500ms, `--distance-medium` 12px, smooth-out.
 * Stagger 80ms (`--duration-micro`, large items); keep items × stagger under ~300ms.
 */
export const reveal = {
    duration: 0.5,
    distance: 12,
    stagger: 0.08,
    /** Tighter step for short lines (list points, heading parts): 50ms. */
    staggerTight: 0.05,
    /** Start size of a card that settles into place as it rises. */
    settleScale: 0.96,
    /** How far a scroll-linked layer starts below its resting place, in px. */
    drift: 48,
    ease: ease.smoothOut,
} as const;

/**
 * Footer wordmark: letters rise one after another, slower than a normal reveal
 * because it is a one-time closing flourish, not content the reader waits on.
 */
export const wordmark = {
    duration: 1.1,
    stagger: 0.1,
    /** Start offset below the baseline, in viewBox units (font size is 270). */
    rise: 90,
    blur: 12,
    ease: ease.out,
} as const;
