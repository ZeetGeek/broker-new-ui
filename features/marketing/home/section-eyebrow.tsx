import { cn } from "@/lib/utils";

type SectionEyebrowProps = {
    children: React.ReactNode;
    /** `light` on cream and white sections, `dark` on brand-ink sections. */
    tone?: "light" | "dark";
    className?: string;
};

/**
 * Section label above a landing heading. A small chip with a dot, from the same
 * family as the hero's audience chip, so every section opens the same way.
 */
export function SectionEyebrow({ children, tone = "light", className }: SectionEyebrowProps) {
    const dark = tone === "dark";
    return (
        <p
            className={cn(
                `
                  body-sm inline-flex items-center gap-2 self-start rounded-full border px-3 py-1
                  font-semibold
                `,
                dark
                    ? "border-canvas/20 bg-canvas/10 text-canvas"
                    : "border-brand/15 bg-brand-soft text-brand-text",
                className,
            )}
        >
            <span
                aria-hidden="true"
                className={cn(
                    "shrink-0 rounded-full block-2 inline-2",
                    dark ? "bg-highlight" : "bg-brand",
                )}
            />
            {children}
        </p>
    );
}
