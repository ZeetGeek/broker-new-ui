"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { LayoutGroup, motion, useReducedMotion } from "motion/react";

import { fitNavItemCount } from "@/lib/layout/fit-nav-item-count";
import { duration, ease } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import {
    portalProfileMenuItemClass,
    portalProfileMenuSurfaceClass,
    PortalProfileShortcutHint,
} from "@/components/layout/portal-profile-menu";
import { resolveActiveNavHref } from "@/components/layout/resolve-active-nav";
import { ChevronDown } from "@/components/shared/icons";
import { ShortcutTooltip } from "@/components/shared/shortcut-tooltip";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { NavItem } from "@/config/nav";

export type PortalNavProps = {
    items: NavItem[];
};

/**
 * Links shown inline below `xl` until the row is measured (server render and
 * first paint). After that the nav shows as many as fit.
 */
const FALLBACK_INLINE_COUNT = 3;

/** Shared by the real controls and their measuring copies — keep them in step. */
const navLinkBoxClass = "body-sm px-0.5 py-1 font-semibold";
const moreTriggerBoxClass = "body-sm inline-flex items-center gap-1 px-1 font-semibold";

function moreTriggerLabel(activeFoldedItem: NavItem | undefined): string {
    return activeFoldedItem?.mobileLabel ?? activeFoldedItem?.label ?? "More";
}

function widthPx(element: Element | null): number {
    return element?.getBoundingClientRect().width ?? 0;
}

export function PortalNav({ items }: PortalNavProps) {
    const pathname = usePathname();
    const activeHref = resolveActiveNavHref(pathname, items);
    const reduceMotion = useReducedMotion();
    const activeIndex = items.findIndex((item) => item.href === activeHref);

    const navRef = useRef<HTMLElement>(null);
    const measureRef = useRef<HTMLDivElement>(null);
    /** `null` until measured — CSS breakpoints decide what shows meanwhile. */
    const [measuredInlineCount, setMeasuredInlineCount] = useState<number | null>(null);

    useEffect(() => {
        const nav = navRef.current;
        const measureRow = measureRef.current;
        if (!nav || !measureRow) {
            return;
        }

        const measure = () => {
            const availableWidthPx = widthPx(nav);
            // Hidden below `md` — nothing to fit.
            if (availableWidthPx === 0) {
                return;
            }

            setMeasuredInlineCount(
                fitNavItemCount({
                    availableWidthPx,
                    gapPx: Number.parseFloat(getComputedStyle(nav).columnGap) || 0,
                    itemWidthsPx: Array.from(
                        measureRow.querySelectorAll("[data-measure='item']"),
                        widthPx,
                    ),
                    moreWidthPx: widthPx(measureRow.querySelector("[data-measure='more']")),
                    activeIndex,
                    activeMoreWidthPx: widthPx(
                        measureRow.querySelector("[data-measure='active-more']"),
                    ),
                }),
            );
        };

        // Fires once on observe, then on every header resize or font swap.
        const observer = new ResizeObserver(measure);
        observer.observe(nav);
        observer.observe(measureRow);

        return () => observer.disconnect();
    }, [activeIndex, items]);

    const isMeasured = measuredInlineCount !== null;
    const inlineCount = measuredInlineCount ?? FALLBACK_INLINE_COUNT;
    const foldedItems = items.slice(inlineCount);
    const activeFoldedItem = activeIndex >= inlineCount ? items[activeIndex] : undefined;

    return (
        <LayoutGroup id="portal-nav">
            <nav
                ref={navRef}
                className="
                  relative hidden flex-1 items-center gap-6 whitespace-nowrap min-inline-0
                  md:flex
                  lg:gap-8
                "
                aria-label="Portal"
            >
                {items.map((item, index) => {
                    const isActive = item.href === activeHref;
                    const link = (
                        <Link
                            key={item.href}
                            href={item.href}
                            aria-current={isActive ? "page" : undefined}
                            className={cn(
                                navLinkBoxClass,
                                `
                                  relative transition-colors duration-160 outline-none
                                  focus-visible:outline-none
                                `,
                                isActive
                                    ? "text-ink"
                                    : "text-ink-muted hover:text-ink focus-visible:text-ink",
                                index >= inlineCount &&
                                    (isMeasured ? "hidden" : "hidden xl:inline-flex"),
                            )}
                        >
                            {item.label}
                            {isActive ? (
                                <motion.span
                                    layoutId="portal-nav-underline"
                                    aria-hidden
                                    className="
                                      absolute inset-x-0 -inset-be-0.5 mx-auto rounded-full bg-ink
                                      block-0.5 inline-5
                                    "
                                    transition={
                                        reduceMotion
                                            ? { duration: 0 }
                                            : {
                                                  duration: duration.tabs,
                                                  ease: ease.smoothOut,
                                              }
                                    }
                                />
                            ) : null}
                        </Link>
                    );

                    if (!item.shortcutId) {
                        return link;
                    }

                    return (
                        <ShortcutTooltip
                            key={item.href}
                            shortcutId={item.shortcutId}
                            label={item.label}
                        >
                            {link}
                        </ShortcutTooltip>
                    );
                })}
                {foldedItems.length > 0 && (
                    <div className={cn("shrink-0", !isMeasured && "xl:hidden")}>
                        <DropdownMenu>
                            <DropdownMenuTrigger
                                className={cn(
                                    moreTriggerBoxClass,
                                    "rounded-control outline-none min-block-11 focus-visible:ring-2 focus-visible:ring-ring",
                                    activeFoldedItem ? "text-brand" : "text-ink-muted",
                                )}
                                aria-label="More pages"
                            >
                                {moreTriggerLabel(activeFoldedItem)}
                                <ChevronDown aria-hidden className="block-4 inline-4" />
                            </DropdownMenuTrigger>
                            <DropdownMenuContent
                                align="end"
                                className={cn(
                                    portalProfileMenuSurfaceClass,
                                    "inline-auto min-inline-40",
                                )}
                            >
                                {foldedItems.map((item) => (
                                    <DropdownMenuItem
                                        key={item.href}
                                        render={<Link href={item.href} />}
                                        aria-current={item.href === activeHref ? "page" : undefined}
                                        className={cn(
                                            portalProfileMenuItemClass,
                                            item.href === activeHref && "bg-surface-muted",
                                        )}
                                    >
                                        <span className="flex-1 min-inline-0">{item.label}</span>
                                        {item.shortcutId ? (
                                            <PortalProfileShortcutHint
                                                shortcutId={item.shortcutId}
                                                showWhenAvailable
                                            />
                                        ) : null}
                                    </DropdownMenuItem>
                                ))}
                            </DropdownMenuContent>
                        </DropdownMenu>
                    </div>
                )}

                {/* Off-screen copies of every control, so widths are known even
                    for links that are currently folded away. */}
                <div
                    aria-hidden
                    className="
                      inset-is-0 pointer-events-none invisible absolute inset-bs-0 overflow-hidden
                      block-0 inline-0
                    "
                >
                    <div ref={measureRef} className="flex inline-max">
                        {items.map((item) => (
                            <span
                                key={item.href}
                                data-measure="item"
                                className={cn(navLinkBoxClass, "shrink-0")}
                            >
                                {item.label}
                            </span>
                        ))}
                        <span data-measure="more" className={cn(moreTriggerBoxClass, "shrink-0")}>
                            {moreTriggerLabel(undefined)}
                            <ChevronDown className="block-4 inline-4" />
                        </span>
                        {activeIndex >= 0 ? (
                            <span
                                data-measure="active-more"
                                className={cn(moreTriggerBoxClass, "shrink-0")}
                            >
                                {moreTriggerLabel(items[activeIndex])}
                                <ChevronDown className="block-4 inline-4" />
                            </span>
                        ) : null}
                    </div>
                </div>
            </nav>
        </LayoutGroup>
    );
}
