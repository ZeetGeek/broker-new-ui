import { cn } from "@/lib/utils";

import { Reveal } from "./reveal";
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
    className,
}: SectionHeaderProps) {
    const centered = align === "center";
    return (
        <Reveal
            as="header"
            className={cn(
                "flex flex-col gap-4",
                centered && "mx-auto items-center text-center max-inline-3xl",
                !centered && (wide ? "max-inline-5xl" : "max-inline-3xl"),
                className,
            )}
        >
            <SectionEyebrow className={cn(centered && "self-center")}>{eyebrow}</SectionEyebrow>
            <h2 id={id} className="display-3 text-balance">
                <span className="text-ink">{lead}</span>{" "}
                <span className="text-brand">{accent}</span>
            </h2>
            {lede && (
                <p
                    className={cn(
                        "body-lg text-pretty text-ink-muted",
                        wide ? "max-inline-3xl" : "max-inline-2xl",
                    )}
                >
                    {lede}
                </p>
            )}
        </Reveal>
    );
}
