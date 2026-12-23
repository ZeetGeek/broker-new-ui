import {
    placeholderSrcForKind,
    type PropertyPlaceholderKind,
} from "@/lib/media/property-placeholder";
import { pxToRem } from "@/lib/styles/rem";
import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";

import { DesignSystemShell } from "@/features/design-system/design-system-shell";
import {
    PLACEHOLDER_KIND_SPECS,
    PLACEHOLDER_PALETTE,
    PLACEHOLDER_SIZES,
} from "@/features/design-system/theme/placeholder-tokens";

/* Design-system specimens use a plain <img>: the SVGs are static and tiny. */
function PlaceholderSpecimen({
    kind,
    className,
}: {
    kind: PropertyPlaceholderKind;
    className?: string;
}) {
    return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
            src={placeholderSrcForKind(kind)}
            alt=""
            draggable={false}
            className={cn("block object-cover aspect-4/3 inline-full", className)}
        />
    );
}

export function PlaceholderThemePage() {
    return (
        <DesignSystemShell
            eyebrow="Theme"
            title="Placeholder."
            description="What a property shows before it has a photo, or when its photo fails to load. One flat illustration per kind of building, so a grid of photo-less listings still tells a flat from a shop from a plot. Drawings, never stock photos: a photo would pass for the real property."
        >
            <div className="space-y-10">
                <section>
                    <h2 className="h4 text-ink">Set</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Eight illustrations cover every property type. The type picks the art
                        through <code className="body-xs">getPropertyPlaceholderSrc()</code> in{" "}
                        <code className="body-xs">lib/media/property-placeholder.ts</code>; an
                        unknown type gets the house.
                    </p>
                    <div
                        className="
                          mbs-4 grid grid-cols-1 gap-3
                          sm:grid-cols-2
                          md:gap-4
                          lg:grid-cols-4
                        "
                    >
                        {PLACEHOLDER_KIND_SPECS.map((spec) => (
                            <figure
                                key={spec.kind}
                                className="overflow-hidden rounded-card border border-border-warm bg-surface"
                            >
                                <PlaceholderSpecimen kind={spec.kind} />
                                <figcaption className="space-y-1 p-4">
                                    <div className="flex items-baseline justify-between gap-2">
                                        <span className="body font-medium text-ink">
                                            {spec.name}
                                        </span>
                                        <code className="body-xs text-ink-subtle">
                                            {spec.kind}.svg
                                        </code>
                                    </div>
                                    <p className="body-sm text-ink-muted">{spec.covers}</p>
                                </figcaption>
                            </figure>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">In a listing card</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        The top quarter of every drawing is open sky, so status chips and card
                        actions land on a calm field. On a photo-less card the chip glass deepens
                        from ink 30% to 60% so white chip text stays readable on the light art.
                    </p>
                    <div
                        className="
                          mbs-4 grid grid-cols-1 gap-3
                          sm:grid-cols-2
                          md:gap-4
                          lg:grid-cols-4
                        "
                    >
                        {PLACEHOLDER_KIND_SPECS.slice(0, 4).map((spec, index) => (
                            <article
                                key={spec.kind}
                                className="overflow-hidden rounded-card bg-surface shadow-md"
                            >
                                <div className="relative">
                                    <PlaceholderSpecimen kind={spec.kind} />
                                    <div className="absolute inset-0 flex items-start gap-1.5 p-3 [&>*]:bg-ink/60">
                                        <Badge color={index % 2 ? "orange" : "emerald"} blur="dark">
                                            {index % 2 ? "For rent" : "For sale"}
                                        </Badge>
                                        {index === 0 ? (
                                            <Badge color="lime" blur="dark">
                                                New
                                            </Badge>
                                        ) : null}
                                    </div>
                                </div>
                                <div className="p-4">
                                    <p className="body-xs text-ink-subtle">{spec.name}</p>
                                    <div
                                        aria-hidden
                                        className="mbs-2 rounded-full bg-surface-muted block-4 inline-24"
                                    />
                                    <div
                                        aria-hidden
                                        className="mbs-2 rounded-full bg-surface-muted block-3 inline-40"
                                    />
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">Sizes</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Vector, so it is sharp at every size. Shapes are big and few on purpose: the
                        building still reads at a 56px picker thumbnail.
                    </p>
                    <div
                        className="
                          mbs-4 flex flex-wrap items-end gap-6 rounded-card border
                          border-border-warm bg-surface p-5
                          md:p-6
                        "
                    >
                        {PLACEHOLDER_SIZES.map((size, index) => (
                            <div key={size.label} className="flex flex-col items-start gap-2">
                                <div
                                    className={cn(
                                        "overflow-hidden",
                                        size.widthPx >= 200 ? "rounded-card" : "rounded-control",
                                    )}
                                    style={{ inlineSize: pxToRem(size.widthPx) }}
                                >
                                    <PlaceholderSpecimen
                                        kind={PLACEHOLDER_KIND_SPECS[index * 2]?.kind ?? "house"}
                                    />
                                </div>
                                <span className="body-xs tabular text-ink-subtle">
                                    {size.label} · {size.widthPx}px
                                </span>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">Palette</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Warm greys from the cream canvas family, nothing else. Neutral on purpose:
                        the placeholder steps back so real photos, prices and the brand green lead.
                    </p>
                    <ul className="mbs-4 flex flex-wrap gap-3">
                        {PLACEHOLDER_PALETTE.map((swatch) => (
                            <li
                                key={swatch.hex}
                                className="flex items-center gap-3 rounded-card border border-border-warm bg-surface py-2 ps-2 pe-4"
                            >
                                <span
                                    aria-hidden
                                    className="rounded-full border border-border-warm block-8 inline-8"
                                    style={{ backgroundColor: swatch.hex }}
                                />
                                <span>
                                    <span className="body-sm block text-ink">{swatch.role}</span>
                                    <span className="body-xs tabular block text-ink-subtle">
                                        {swatch.hex}
                                    </span>
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-card bg-brand-deep p-5 md:p-6">
                    <p className="eyebrow text-highlight">Rules</p>
                    <ul className="body-sm mbs-3 list-disc space-y-2 ps-5 text-canvas/80">
                        <li>
                            Pass the property type wherever a photo can be missing (
                            <code className="body-xs">propertyType</code> on cards, thumbs, covers
                            and galleries). Without it the house shows.
                        </li>
                        <li>
                            Never an icon plus “No photos” text, never a grey box, never a stock
                            photo.
                        </li>
                        <li>
                            No text inside the art. 4:3, 400 × 300 viewBox, flat fills, no
                            gradients, top quarter left empty for chips.
                        </li>
                        <li>
                            A new property type gets mapped in{" "}
                            <code className="body-xs">lib/media/property-placeholder.ts</code>, not
                            a new drawing, unless it truly looks like none of the eight.
                        </li>
                    </ul>
                </section>
            </div>
        </DesignSystemShell>
    );
}
