import { cn } from "@/lib/utils";

import { Reveal, RevealPart } from "./reveal";
import { SectionEyebrow } from "./section-eyebrow";

type SectionHeaderProps = {
    id: string;
    eyebrow: string;
    lead: string;
    accent: string;
    lede?: React.ReactNode;
    align?: "start" | "center";
    /** Wider heading for sections with room beside it, so the title wraps in two lines. */
    wide?: boolean;
    /** `dark` on brand-ink sections: light text and a lime accent. */
    tone?: "light" | "dark";
    className?: string;
};

/** Eyebrow, two-tone display heading and an optional lede. Used by every landing section. */
export function SectionHeader({
    id,
    eyebrow,
    lead,
    accent,
    lede,
    align = "start",
    wide = false,
    tone = "light",
    className,
}: SectionHeaderProps) {
    const centered = align === "center";
    const dark = tone === "dark";
    return (
        <Reveal
            as="header"
            stagger="tight"
            className={cn(
                "flex flex-col gap-4",
                centered && "mx-auto items-center text-center max-inline-3xl",
                !centered && (wide ? "max-inline-5xl" : "max-inline-3xl"),
                className,
            )}
        >
            <RevealPart className={cn("flex", centered && "justify-center")}>
                <SectionEyebrow tone={tone}>{eyebrow}</SectionEyebrow>
            </RevealPart>
            <RevealPart as="h2" id={id} className="display-3 text-balance">
                <span className={dark ? "text-canvas" : "text-ink"}>{lead}</span>{" "}
                <span className={dark ? "text-highlight" : "text-brand"}>{accent}</span>
            </RevealPart>
            {lede && (
                <RevealPart
                    as="p"
                    className={cn(
                        "body-lg text-pretty",
                        dark ? "text-canvas/70" : "text-ink-muted",
                        wide ? "max-inline-3xl" : "max-inline-2xl",
                    )}
                >
                    {lede}
                </RevealPart>
            )}
        </Reveal>
    );
}
