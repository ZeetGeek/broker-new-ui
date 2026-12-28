"use client";

import Link, { useLinkStatus } from "next/link";

import { type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { buttonVariants } from "@/components/ui/button";

type ActionLinkProps = VariantProps<typeof buttonVariants> & {
    href: string;
    /** Leading icon element. While the next page loads, the spinner takes its place. */
    icon?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
};

/**
 * A button-styled link to another page (sign up, log in) that shows it was
 * pressed. These pages are not prefetched (see `docs/SEO.md`), so on slow mobile
 * data a tap would otherwise look like nothing happened.
 */
export function ActionLink({ href, icon, variant, size, className, children }: ActionLinkProps) {
    return (
        <Link
            href={href}
            prefetch={false}
            className={cn(buttonVariants({ variant, size }), className)}
        >
            <PendingContent icon={icon}>{children}</PendingContent>
        </Link>
    );
}

/** Hides only once the wait passes 100ms, so a fast page change never flashes a spinner. */
const FADE = "transition-opacity duration-150 motion-reduce:transition-none";
const FADE_OUT = "opacity-0 delay-100";

function PendingContent({ icon, children }: Pick<ActionLinkProps, "icon" | "children">) {
    const { pending } = useLinkStatus();

    const spinner = pending && (
        <span
            aria-hidden="true"
            className={cn(
                "absolute inset-0 grid place-items-center delay-100 starting:opacity-0",
                FADE,
            )}
        >
            <LoadingSpinner size="sm" className="text-current" />
        </span>
    );
    const status = (
        <span role="status" className="sr-only">
            {pending ? "Opening the page" : ""}
        </span>
    );

    // With an icon, the spinner swaps into the icon's fixed slot and the label stays.
    if (icon) {
        return (
            <>
                <span
                    data-icon="inline-start"
                    className="relative grid shrink-0 place-items-center block-4 inline-4"
                >
                    <span className={cn("grid", FADE, pending && FADE_OUT)}>{icon}</span>
                    {spinner}
                </span>
                {children}
                {status}
            </>
        );
    }

    // Without one, the spinner sits over the label, so the button keeps its width.
    return (
        <span className="relative grid place-items-center">
            <span className={cn(FADE, pending && FADE_OUT)}>{children}</span>
            {spinner}
            {status}
        </span>
    );
}
