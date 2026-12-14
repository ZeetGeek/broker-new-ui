import { cn } from "@/lib/utils";

import { Logo, LogoMark } from "@/components/shared/logo";

import { SITE_NAME } from "@/config/site";
import { DesignSystemShell } from "@/features/design-system/design-system-shell";
import { LogoAppIcon } from "@/features/design-system/theme/logo-mark";
import {
    LOGO_APP_ICONS,
    LOGO_COLOR_VARIANTS,
    LOGO_COMPONENT_VARIANTS,
    LOGO_MIN_SIZE_PX,
    LOGO_SIZES_PX,
    LOGO_SOURCE_FILES,
} from "@/features/design-system/theme/logo-tokens";
import { LogoVariantCard } from "@/features/design-system/theme/logo-variant-card";

export function LogoThemePage() {
    return (
        <DesignSystemShell
            eyebrow="Theme"
            title="Logo."
            description="One mark, one fill, currentColor. The source art is blue gradient; here it is the theme greens only. Colour comes from the surface it sits on. Never urgent, never danger, never lime on cream. See docs/DESIGN.md §4.9."
        >
            <div className="space-y-10">
                <section className="rounded-card bg-surface p-8 md:p-12">
                    <p className="eyebrow">Preferred</p>
                    <div
                        className="
                          mbs-6 flex flex-col items-center gap-6
                          md:flex-row md:items-end md:gap-8
                        "
                    >
                        <LogoMark size={200} className="text-brand" />
                        <div className="text-center md:text-start">
                            <p className="h1 text-ink">{SITE_NAME}</p>
                            <p className="body-sm mbs-2 text-ink-muted max-inline-[40ch]">
                                Brand green on canvas — the same green as prices and nav. This is
                                the mark on every light surface: headers, auth, and the wordmark.
                                Never brand-ink on light.
                            </p>
                        </div>
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">Colour</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Five fills, all from the existing palette. The house is a cutout: the
                        surface shows through it and the four windows float inside. That is the
                        second colour. Do not paint it. The diagonal is white at low opacity over
                        the fill — a lighter tone of the same colour, not a second hue.
                    </p>
                    <div
                        className="
                          mbs-4 grid grid-cols-1 gap-3
                          sm:grid-cols-2
                          md:gap-4
                          lg:grid-cols-3
                        "
                    >
                        {LOGO_COLOR_VARIANTS.map((variant) => (
                            <LogoVariantCard key={variant.name} variant={variant} />
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">App icon</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Square field, card radius. Highlight on brand-deep is the default. Lime on
                        cream fails contrast, so that pairing does not exist.
                    </p>
                    <div className="mbs-4 flex flex-wrap gap-4">
                        {LOGO_APP_ICONS.map((icon) => (
                            <div
                                key={icon.name}
                                className="
                                  flex flex-col items-center gap-3 rounded-card border
                                  border-border-warm bg-surface p-5
                                "
                            >
                                <LogoAppIcon
                                    size={96}
                                    className={icon.surfaceClass}
                                    fillClassName={icon.fillClass}
                                />
                                <div className="text-center">
                                    <p className="body font-medium text-ink">{icon.name}</p>
                                    <p className="body-xs mbs-1 text-ink-muted max-inline-[18ch]">
                                        {icon.usage}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">Size</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Floor is {LOGO_MIN_SIZE_PX}px. Below that the windows merge into the house.
                        Nav and header use 32. Auth uses 64 or larger.
                    </p>
                    <div
                        className="
                          mbs-4 flex flex-wrap items-end gap-6 rounded-card border
                          border-border-warm bg-surface p-5
                          md:p-6
                        "
                    >
                        {LOGO_SIZES_PX.map((size) => (
                            <div key={size} className="flex flex-col items-center gap-2">
                                <LogoMark size={size} className="text-brand" decorative />
                                <span className="body-xs tabular text-ink-subtle">{size}</span>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">Component</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        <code className="body-xs">components/shared/logo.tsx</code>. Change colour
                        with <code className="body-xs">variant</code>. Inverse is the quiet dark
                        option. Accent is the one that leads on dark chrome.
                    </p>
                    <div className="mbs-4 grid grid-cols-1 gap-3 md:grid-cols-3">
                        {LOGO_COMPONENT_VARIANTS.map((item) => (
                            <div key={item.name} className="flex flex-col gap-3">
                                <div
                                    className={cn(
                                        "flex items-center rounded-card px-5 py-6",
                                        item.surfaceClass,
                                    )}
                                >
                                    <Logo variant={item.name} size="lg" decorative />
                                </div>
                                <div className="space-y-1">
                                    <code className="body-sm text-ink">
                                        variant=&quot;{item.name}&quot;
                                    </code>
                                    <p className="body-sm text-ink-muted">{item.note}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                <section>
                    <h2 className="h4 text-ink">Source</h2>
                    <p className="body-sm mbs-1 text-ink-muted max-inline-[65ch]">
                        Static SVGs for <code className="body-xs">&lt;img&gt;</code> and favicons.
                        Prefer{" "}
                        <code className="body-xs">&lt;Logo variant=&quot;default&quot; /&gt;</code>{" "}
                        from <code className="body-xs">components/shared/logo.tsx</code>.
                    </p>
                    <ul
                        className="
                          mbs-4 divide-y divide-border-warm overflow-hidden rounded-card border
                          border-border-warm bg-surface
                        "
                    >
                        {LOGO_SOURCE_FILES.map((source) => (
                            <li key={source.file} className="px-5 py-4">
                                <code className="body-sm text-ink">{source.file}</code>
                                <p className="body-sm mbs-1 text-ink-muted">
                                    {source.fill}. {source.usage}
                                </p>
                            </li>
                        ))}
                    </ul>
                </section>

                <section className="rounded-card bg-brand-deep p-5 md:p-6">
                    <p className="eyebrow text-highlight">Rules</p>
                    <ul className="body-sm mbs-3 list-disc space-y-2 ps-5 text-[#B8CFC4]">
                        <li>
                            One fill. The house is negative space, not a second colour. The diagonal
                            is white over the fill, never a second hue — and never the source blue.
                        </li>
                        <li>
                            Brand on light surfaces, always. Never brand-ink for the mark on light.
                            Highlight or canvas only on brand-deep or brand-ink (dark surfaces).
                        </li>
                        <li>Never urgent or danger. Those colours mean a deadline or a destroy.</li>
                        <li>Never rotate, outline, add a drop shadow, or sit it on a gradient.</li>
                        <li>
                            Minimum {LOGO_MIN_SIZE_PX}px. Wordmark name lives in config/site.ts,
                            nowhere else.
                        </li>
                    </ul>
                </section>
            </div>
        </DesignSystemShell>
    );
}
