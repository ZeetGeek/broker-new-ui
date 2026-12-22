import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

type ProfileCardProps = {
    title: ReactNode;
    description?: ReactNode;
    /** Sits at the end of the header row — a badge or a small text action. */
    aside?: ReactNode;
    children: ReactNode;
    className?: string;
    /** `quiet` drops the shadow for low-stakes cards such as Delete account. */
    tone?: "default" | "quiet";
};

/**
 * One flat white card per profile topic — the dashboard card frame, without
 * the collapsible chrome the listing form needs.
 */
export function ProfileCard({
    title,
    description,
    aside,
    children,
    className,
    tone = "default",
}: ProfileCardProps) {
    return (
        <section
            className={cn(
                "flex flex-col gap-4 rounded-card border border-border-warm bg-surface p-4 min-inline-0 sm:gap-5 sm:p-6",
                tone === "default" ? "shadow-sm" : "bg-surface/70",
                className,
            )}
        >
            <header className="flex items-start justify-between gap-3 min-inline-0">
                <div className="flex flex-col gap-1 min-inline-0">
                    <h2 className="h6 text-ink">{title}</h2>
                    {description ? (
                        <p className="body-sm text-pretty text-ink-muted">{description}</p>
                    ) : null}
                </div>
                {aside ? <div className="shrink-0">{aside}</div> : null}
            </header>
            {children}
        </section>
    );
}
