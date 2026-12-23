"use client";

import { useCallback, useRef } from "react";

import { cn } from "@/lib/utils";
import { useInfiniteScrollTrigger } from "@/hooks/use-infinite-scroll-trigger";
import { useNeedsScroll } from "@/hooks/use-needs-scroll";

import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Button } from "@/components/ui/button";

/**
 * Closing line for a long list. Hidden when everything already fits on screen:
 * "You've reached the end" under one or two cards reads as noise.
 */
export function EndOfListMessage({ className }: { className?: string }) {
    const ref = useRef<HTMLParagraphElement>(null);
    const needsScroll = useNeedsScroll(ref);
    return (
        <p
            ref={ref}
            className={cn(
                "items-center justify-center gap-3 text-sm font-semibold text-ink-muted",
                needsScroll ? "flex" : "hidden",
                className,
            )}
        >
            <span aria-hidden className="shrink-0 bg-ink-subtle/70 block-px inline-8" />
            You’ve reached the end
            <span aria-hidden className="shrink-0 bg-ink-subtle/70 block-px inline-8" />
        </p>
    );
}

export function InfiniteListStatus({
    hasNextPage,
    isFetchingNextPage,
    error,
    onLoadMore,
    placement = "page",
}: {
    hasNextPage: boolean;
    isFetchingNextPage: boolean;
    error?: Error | null;
    onLoadMore: () => void;
    /** `page` is the last thing in the portal main. `embedded` sits inside a card that already spaces its children. */
    placement?: "page" | "embedded";
}) {
    const loadMore = useCallback(() => {
        if (hasNextPage && !isFetchingNextPage) onLoadMore();
    }, [hasNextPage, isFetchingNextPage, onLoadMore]);
    const triggerRef = useInfiniteScrollTrigger({
        enabled: hasNextPage && !isFetchingNextPage && !error,
        onLoadMore: loadMore,
    });
    const reachedEnd = !error && !isFetchingNextPage && !hasNextPage;
    // Portal main already pads the bottom (nav clearance on phones, pbe-10 on
    // desktop). Match that above the line only — extra padding-bottom makes
    // the gap under the message look deeper than the gap above it.
    const endSpacing = placement === "page" ? "pt-8 pb-0 md:pt-10" : "py-2";

    return (
        <div
            ref={triggerRef}
            className={cn(
                "flex items-center justify-center text-center",
                reachedEnd ? undefined : isFetchingNextPage ? "pbs-10 pbe-4" : "py-3 min-block-12",
            )}
            aria-live="polite"
            aria-busy={isFetchingNextPage}
        >
            {error ? (
                <div className="flex flex-col items-center gap-2">
                    <p className="body-sm text-urgent">
                        Couldn’t load more. Check your internet and try again.
                    </p>
                    <Button type="button" variant="outline" size="sm" onClick={loadMore}>
                        Try again
                    </Button>
                </div>
            ) : isFetchingNextPage ? (
                <div className="flex items-center justify-center gap-2.5">
                    <LoadingSpinner size="sm" label="Loading more" />
                    <p className="body-sm text-ink-muted">Loading more…</p>
                </div>
            ) : hasNextPage ? (
                <span className="sr-only">More results load as you scroll.</span>
            ) : (
                <EndOfListMessage className={cn("inline-full", endSpacing)} />
            )}
        </div>
    );
}
