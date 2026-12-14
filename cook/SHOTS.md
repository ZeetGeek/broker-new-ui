# Shots

## S01 — Light browser UI, dark artwork

Camera: 16px and 32px tile centred on a light tab strip (`#F1F3F4`),
1x and 2x. Reference: R01 (existing app icon, brand-deep + highlight).
Take: must read as a dark green tile with a house notch at 16px; mark
fills more of the tile than R01 does (R01 leaves 51% of the tile to the
mark, too small at 16px).

## S02 — Dark browser UI, light artwork

Camera: 16px and 32px tile on a dark tab strip (`#202124`), 1x and 2x.
Reference: R02 (bare mark). Take: cream field must not glare, brand
green mark must clear 4.5:1 on cream, and the tile must separate from
the dark strip without a border.

## S03 — Safari / iOS touch icon

Camera: 180px, no transparency, rounded by the OS. Take: field must
bleed to the edge; no corner radius drawn that the OS will double.

## S04 — Head markup

Camera: served HTML of `/` and `/design-system/logo`. Take: exactly one
`rel="icon"` per scheme, each with the right `media`, plus `apple`.
No `/favicon.ico` from the file convention, no Vercel icon.
