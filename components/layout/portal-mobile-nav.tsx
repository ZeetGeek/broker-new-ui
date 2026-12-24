"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";

import { animate, motion, useMotionTemplate, useMotionValue, useReducedMotion } from "motion/react";

import { duration, ease } from "@/lib/motion/tokens";
import { useRouter } from "@/lib/navigation";
import { cn } from "@/lib/utils";
import type { WorkflowNavigationEvent } from "@/lib/workflows/navigation";

import { resolveActiveNavHref } from "@/components/layout/resolve-active-nav";
import type { AppIcon } from "@/components/shared/icons";
import {
    Briefcase,
    Building2,
    Calendar,
    CheckCircle2,
    Contact,
    Gift,
    LayoutDashboard,
    MoreHorizontal,
    Plus,
    Send,
    UserRound,
    UserRoundSearch,
    Users,
} from "@/components/shared/icons";
import {
    mobileActionClass,
    MobileActionDrawer,
    mobileActionGroupClass,
} from "@/components/shared/mobile-action-drawer";
import { useWorkflowState } from "@/components/shared/workflow-context";
import { WorkflowLink as Link } from "@/components/shared/workflow-link";

import type { NavItem } from "@/config/nav";

export type PortalMobileCenterAction = {
    href: string;
    /** Accessible name for the raised center control. */
    label: string;
    actions?: readonly [
        PortalMobileQuickAction,
        PortalMobileQuickAction,
        PortalMobileQuickAction,
        PortalMobileQuickAction,
    ];
};

type PortalMobileQuickAction = {
    href: string;
    label: string;
    icon: AppIcon;
};

export type PortalMobileNavProps = {
    items: NavItem[];
    /**
     * Primary tab hrefs, in bar order. Everything else lands under More.
     * Defaults to the first three nav items when omitted.
     */
    primaryHrefs?: readonly [string, string, string];
    /** Green + that sits beside the floating bar — phone app chrome. */
    centerAction?: PortalMobileCenterAction;
    /** Account page — shown at the bottom of the More menu. */
    profileHref?: string;
};

const NAV_ICONS: Record<string, AppIcon> = {
    "/broker/dashboard": LayoutDashboard,
    "/broker/owner-listings": Building2,
    "/broker/my-deals": Send,
    "/broker/my-listings": Briefcase,
    "/broker/pipeline": Users,
    "/broker/contacts": Contact,
    "/broker/visits": Calendar,
    "/broker/tasks": CheckCircle2,
    "/broker/referrals": Gift,
    "/broker/earnings": Briefcase,
    "/broker/profile": UserRound,
    "/owner": LayoutDashboard,
    "/owner/properties": Building2,
    "/owner/brokers": UserRoundSearch,
    "/owner/requests": Send,
    "/owner/visits": Calendar,
    "/owner/leads": Briefcase,
    "/owner/profile": UserRound,
};

function NavIcon({
    href,
    size = "sm",
    icon,
    isActive = false,
}: {
    href: string;
    size?: "sm" | "md";
    icon?: AppIcon;
    isActive?: boolean;
}) {
    const Icon = icon ?? NAV_ICONS[href] ?? LayoutDashboard;

    return (
        <Icon
            aria-hidden
            className={size === "md" ? "block-6 inline-6" : "block-5 inline-5"}
            strokeWidth={isActive ? 2 : 1.75}
        />
    );
}

/**
 * The dock is dark (`brand-ink`), so the focus ring is lime — a `brand` ring
 * would not show against it.
 */
const tabClass = `
  group flex flex-col items-center gap-0.5 rounded-inner pbs-2 text-center outline-none
  block-16 inline-full min-inline-0
  focus-visible:ring-2 focus-visible:ring-highlight focus-visible:ring-inset
`;

function TabContent({
    href,
    label,
    isActive,
    icon,
}: {
    href: string;
    label: string;
    isActive: boolean;
    icon?: AppIcon;
}) {
    return (
        <>
            {/* Same box as the lime indicator behind it, so the icon sits dead centre. */}
            <span
                className={cn(
                    `
                      grid place-items-center transition-[color,transform] duration-160 block-8
                      inline-full
                      group-active:scale-90
                    `,
                    isActive ? "text-highlight-ink" : "text-surface/70",
                )}
            >
                <NavIcon href={href} icon={icon} isActive={isActive} />
            </span>
            <span
                className={cn(
                    "body-xs truncate transition-colors duration-160 inline-full",
                    isActive ? "font-semibold text-surface" : "font-medium text-surface/70",
                )}
            >
                {label}
            </span>
        </>
    );
}

function TabLink({ item, isActive }: { item: NavItem; isActive: boolean }) {
    return (
        <Link href={item.href} aria-current={isActive ? "page" : undefined} className={tabClass}>
            <TabContent
                href={item.href}
                label={item.mobileLabel ?? item.label}
                isActive={isActive}
            />
        </Link>
    );
}

const fabClassName = `
  grid shrink-0 place-items-center rounded-card bg-brand text-surface shadow-brand-glow
  transition-[transform,filter] duration-160 block-16 inline-16
  hover:brightness-105
  focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2
  focus-visible:ring-offset-canvas focus-visible:outline-none
  active:scale-95 active:brightness-95
`;

function SideFab({ action }: { action: PortalMobileCenterAction }) {
    const [open, setOpen] = useState(false);
    const icon = <Plus aria-hidden className="block-7 inline-7" strokeWidth={2.25} />;

    if (action.actions) {
        return (
            <MobileActionDrawer
                open={open}
                onOpenChange={setOpen}
                title="Quick add"
                description="Choose what to add"
                trigger={
                    <button
                        type="button"
                        aria-label="Open quick add"
                        aria-expanded={open}
                        className={fabClassName}
                    >
                        {icon}
                    </button>
                }
            >
                <div className={mobileActionGroupClass}>
                    {action.actions.map(({ href, label, icon: Icon }) => (
                        <Link
                            key={href}
                            href={href}
                            className={mobileActionClass}
                            onClick={() => setOpen(false)}
                        >
                            <Icon aria-hidden strokeWidth={1.75} />
                            <span>{label}</span>
                        </Link>
                    ))}
                </div>
            </MobileActionDrawer>
        );
    }

    return (
        <Link href={action.href} aria-label={action.label} className={fabClassName}>
            {icon}
        </Link>
    );
}

function pickPrimaryItems(
    items: NavItem[],
    primaryHrefs: readonly [string, string, string] | undefined,
): { primary: NavItem[]; overflow: NavItem[] } {
    if (primaryHrefs) {
        const byHref = new Map(items.map((item) => [item.href, item]));
        const primary = primaryHrefs
            .map((href) => byHref.get(href))
            .filter((item): item is NavItem => Boolean(item));
        const primarySet = new Set<string>(primaryHrefs);
        return { primary, overflow: items.filter((item) => !primarySet.has(item.href)) };
    }
    return { primary: items.slice(0, 3), overflow: items.slice(3) };
}

/** Lime indicator behind the active tab's icon. Glides between tabs with transform only. */
function useActiveIndicator(activeIndex: number) {
    const reduceMotion = useReducedMotion();
    const indicatorX = useMotionValue(Math.max(activeIndex, 0) * 100);

    useEffect(() => {
        if (activeIndex < 0) return;
        const controls = animate(
            indicatorX,
            activeIndex * 100,
            reduceMotion ? { duration: 0 } : { duration: duration.tabs, ease: ease.smoothOut },
        );
        return () => controls.stop();
    }, [activeIndex, indicatorX, reduceMotion]);

    return useMotionTemplate`translateX(${indicatorX}%)`;
}

export function PortalMobileNav({
    items,
    primaryHrefs,
    centerAction,
    profileHref,
}: PortalMobileNavProps) {
    const pathname = usePathname();
    const router = useRouter();
    const takeNavigationEntry = useWorkflowState()?.takeNavigationEntry;
    const activeHref = resolveActiveNavHref(pathname, items);
    const { primary, overflow } = pickPrimaryItems(items, primaryHrefs);
    const profileActive = Boolean(profileHref && pathname.startsWith(profileHref));
    const [moreOpen, setMoreOpen] = useState(false);

    function navigateFromMore(href: string, event: WorkflowNavigationEvent) {
        const currentHref = `${pathname}${window.location.search}${window.location.hash}`;
        if (href === currentHref) {
            event.preventDefault();
        } else if (takeNavigationEntry?.()) {
            event.preventDefault();
            router.replace(href);
        }
        setMoreOpen(false);
    }

    const activeOverflow =
        overflow.find((item) => item.href === activeHref) ??
        (profileActive && profileHref ? { label: "Profile", href: profileHref } : undefined);
    const hasMore = overflow.length > 0 || Boolean(profileHref);
    const slotCount = primary.length + (hasMore ? 1 : 0);
    const primaryIndex = primary.findIndex((item) => item.href === activeHref);
    const activeIndex =
        primaryIndex >= 0 ? primaryIndex : activeOverflow && hasMore ? primary.length : -1;
    const indicatorTransform = useActiveIndicator(activeIndex);
    /** On a page from the More menu, the last tab shows that page's icon and name. */
    const moreIcon = (activeOverflow && NAV_ICONS[activeOverflow.href]) || MoreHorizontal;

    return (
        <nav
            className="
              pointer-events-none fixed inset-x-0 inset-be-0 z-40 bg-linear-to-t from-canvas
              via-canvas/85 to-transparent px-3 pbs-6
              pbe-[max(0.75rem,env(safe-area-inset-bottom))]
              md:hidden
            "
            aria-label="Portal"
        >
            <div className="flex items-end gap-2">
                <div
                    className="
                      pointer-events-auto relative flex-1 rounded-card bg-brand-ink px-1 shadow-lg
                      block-16 min-inline-0
                    "
                >
                    {/* Tabs and indicator share this box, so slot widths line up. */}
                    <div className="relative block-full">
                        {activeIndex >= 0 ? (
                            <motion.div
                                aria-hidden
                                className="
                              pointer-events-none absolute inset-s-0 inset-bs-0 flex justify-center
                              px-1 pbs-2
                            "
                                style={{
                                    inlineSize: `${100 / slotCount}%`,
                                    transform: indicatorTransform,
                                }}
                            >
                                <span className="rounded-inner bg-highlight block-8 inline-full max-inline-14" />
                            </motion.div>
                        ) : null}
                        <ul
                            className="relative grid block-full"
                            style={{ gridTemplateColumns: `repeat(${slotCount}, minmax(0, 1fr))` }}
                        >
                            {primary.map((item) => (
                                <li key={item.href} className="min-inline-0">
                                    <TabLink item={item} isActive={item.href === activeHref} />
                                </li>
                            ))}
                            {hasMore ? (
                                <li className="min-inline-0">
                                    <MobileActionDrawer
                                        open={moreOpen}
                                        onOpenChange={setMoreOpen}
                                        title="More"
                                        trigger={
                                            <button
                                                type="button"
                                                className={tabClass}
                                                aria-label="More pages"
                                            >
                                                <TabContent
                                                    href="more"
                                                    icon={moreIcon}
                                                    label={
                                                        activeOverflow?.mobileLabel ??
                                                        activeOverflow?.label ??
                                                        "More"
                                                    }
                                                    isActive={Boolean(activeOverflow)}
                                                />
                                            </button>
                                        }
                                    >
                                        <div className={mobileActionGroupClass}>
                                            {overflow.map((item) => (
                                                <Link
                                                    key={item.href}
                                                    href={item.href}
                                                    onNavigate={(event) =>
                                                        navigateFromMore(item.href, event)
                                                    }
                                                    className={cn(
                                                        mobileActionClass,
                                                        item.href === activeHref &&
                                                            "bg-brand-soft text-brand-text",
                                                    )}
                                                    aria-current={
                                                        item.href === activeHref
                                                            ? "page"
                                                            : undefined
                                                    }
                                                >
                                                    <NavIcon href={item.href} size="md" />
                                                    {item.mobileLabel ?? item.label}
                                                </Link>
                                            ))}
                                            {profileHref ? (
                                                <Link
                                                    href={profileHref}
                                                    onNavigate={(event) =>
                                                        navigateFromMore(profileHref, event)
                                                    }
                                                    className={cn(
                                                        mobileActionClass,
                                                        profileActive &&
                                                            "bg-brand-soft text-brand-text",
                                                    )}
                                                    aria-current={
                                                        profileActive ? "page" : undefined
                                                    }
                                                >
                                                    <NavIcon href={profileHref} size="md" />
                                                    Profile
                                                </Link>
                                            ) : null}
                                        </div>
                                    </MobileActionDrawer>
                                </li>
                            ) : null}
                        </ul>
                    </div>
                </div>
                {centerAction ? (
                    <div className="pointer-events-auto">
                        <SideFab action={centerAction} />
                    </div>
                ) : null}
            </div>
        </nav>
    );
}
