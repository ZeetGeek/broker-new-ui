"use client";

import type { ComponentProps } from "react";

import { useProgress } from "@/lib/navigation";

import { WorkflowLink as Link } from "@/components/shared/workflow-link";

type CardLinkProps = Omit<ComponentProps<typeof Link>, "children"> & {
    label: string;
    /** Keep an existing detail panel on ordinary clicks; modified clicks follow href. */
    onOpen?: () => void;
};

/** A sibling link, never a wrapper around the card's buttons or other links. */
export function CardLink({ label, onOpen, onNavigate, ...props }: CardLinkProps) {
    const { stop } = useProgress();
    return (
        <Link
            {...props}
            data-card-link
            aria-label={label}
            prefetch={false}
            draggable={false}
            onNavigate={(event) => {
                onNavigate?.(event);
                if (onOpen) {
                    event.preventDefault();
                    // Opens a panel instead of a page, so finish the click's progress bar.
                    stop();
                    onOpen();
                }
            }}
        />
    );
}
