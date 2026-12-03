"use client";

import { cn } from "@/lib/utils";

import { type AppIcon, ChevronDown } from "@/components/shared/icons";

export type OwnerListingsBandSegmentProps = {
    label: string;
    value: string;
    icon: AppIcon;
    className?: string;
    onClick?: () => void;
    isOpen?: boolean;
    /** Non-default filter value — same fill as segment hover. */
    isActive?: boolean;
};

export function OwnerListingsBandDivider({ className }: { className?: string }) {
    return (
        <div
            className={cn("my-auto shrink-0 bg-border-warm/80 block-7 inline-px", className)}
            aria-hidden
        />
    );
}

export function OwnerListingsBandSegment({
    label,
    value,
    icon: Icon,
    className,
    onClick,
    isOpen,
    isActive = false,
}: OwnerListingsBandSegmentProps) {
    return (
        <button
            type="button"
            onClick={onClick}
            className={cn(
                `
                  group flex flex-1 items-center gap-2.5 rounded-inner px-3.5 py-2.5 text-start
                  transition-[background-color,box-shadow] duration-160 min-inline-0
                `,
                isActive ? "bg-surface-muted/70" : "hover:bg-surface-muted/70",
                className,
            )}
            aria-expanded={isOpen}
            data-active={isActive || undefined}
        >
            <Icon aria-hidden className="shrink-0 text-brand block-4 inline-4" strokeWidth={1.75} />
            <span className="flex flex-1 flex-col items-start gap-1 min-inline-0">
                <span className="eyebrow shrink-0 text-ink-muted">{label}</span>
                <span className="flex items-center gap-1 inline-full min-inline-0">
                    <span data-control-value className="truncate text-control font-medium text-ink">
                        {value}
                    </span>
                    <ChevronDown
                        aria-hidden
                        className={cn(
                            `
                              ms-auto shrink-0 text-ink-subtle transition-transform duration-160 block-3.5
                              inline-3.5
                              group-aria-expanded:rotate-180
                            `,
                            isOpen && "rotate-180",
                        )}
                        strokeWidth={1.75}
                    />
                </span>
            </span>
        </button>
    );
}
