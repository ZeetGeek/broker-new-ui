import { cn } from "@/lib/utils";

import { Reveal } from "./reveal";

type SectionHeaderProps = {
    id: string;
    eyebrow: string;
    lead: string;
    accent: string;
    lede?: React.ReactNode;
    align?: "start" | "center";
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
    className,
}: SectionHeaderProps) {
    const centered = align === "center";
    return (
        <Reveal
            as="header"
            className={cn(
                "flex flex-col gap-4",
                centered && "mx-auto items-center text-center max-inline-3xl",
                !centered && "max-inline-3xl",
                className,
            )}
        >
            <p className="eyebrow">{eyebrow}</p>
            <h2 id={id} className="display-2 text-balance">
                <span className="text-ink">{lead}</span>{" "}
                <span className="text-brand">{accent}</span>
            </h2>
            {lede && <p className="body-lg text-ink-muted max-inline-2xl">{lede}</p>}
        </Reveal>
    );
}
