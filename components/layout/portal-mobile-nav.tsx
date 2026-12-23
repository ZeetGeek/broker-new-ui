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

/** White bump that lifts the active tab's lime bubble above the bar. */
const BUMP_RISE_PX = 24;

function NavIcon({
    href,
    size = "sm",
    icon,
}: {
    href: string;
    size?: "sm" | "md";
    icon?: AppIcon;
}) {
    const Icon = icon ?? NAV_ICONS[href] ?? LayoutDashboard;

    return (
        <Icon
            aria-hidden
            className={size === "md" ? "block-6 inline-6" : "block-5 inline-5"}
            strokeWidth={1.75}
        />
    );
}

const tabClass = `
  flex flex-col items-center justify-end gap-1 rounded-inner px-0.5 pbe-2 text-center
  outline-none block-16 inline-full min-inline-0
  focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset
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
            {/* The bubble shows the active icon; keep this one for layout only. */}
            <span
                className={cn(
                    "transition-opacity duration-160",
                    isActive ? "opacity-0" : "text-ink-subtle",
                )}
            >
                <NavIcon href={href} icon={icon} />
            </span>
            <span
                className={cn(
                    "body-xs truncate inline-full",
                    isActive ? "font-semibold text-brand-ink" : "font-medium text-ink-subtle",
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
  grid shrink-0 place-items-center rounded-full bg-brand text-surface shadow-brand-glow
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

/** Lime bubble over the active tab. Glides between tabs with transform only. */
function useActiveBubble(activeIndex: number) {
    const reduceMotion = useReducedMotion();
    const bubbleX = useMotionValue(Math.max(activeIndex, 0) * 100);

    useEffect(() => {
        if (activeIndex < 0) return;
        const controls = animate(
            bubbleX,
            activeIndex * 100,
            reduceMotion ? { duration: 0 } : { duration: duration.tabs, ease: ease.smoothOut },
        );
        return () => controls.stop();
    }, [activeIndex, bubbleX, reduceMotion]);

    return useMotionTemplate`translateX(${bubbleX}%)`;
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
    const bubbleTransform = useActiveBubble(activeIndex);
    const ActiveIcon =
        activeIndex < 0
            ? null
            : activeIndex < primary.length
              ? (NAV_ICONS[primary[activeIndex].href] ?? LayoutDashboard)
              : activeOverflow
                ? (NAV_ICONS[activeOverflow.href] ?? MoreHorizontal)
                : MoreHorizontal;

    return (
        <nav
            className="
              pointer-events-none fixed inset-x-0 inset-be-0 z-40 px-3
              pbe-[max(0.75rem,env(safe-area-inset-bottom))]
              md:hidden
            "
            aria-label="Portal"
        >
            <div className="flex items-end gap-2">
                <div className="pointer-events-auto relative flex-1 block-16 min-inline-0">
                    <div
                        aria-hidden
                        className="absolute inset-0 rounded-full border border-border-warm bg-surface shadow-lg"
                    />
                    {ActiveIcon ? (
                        <motion.div
                            aria-hidden
                            className="pointer-events-none absolute inset-s-0 z-10 flex justify-center"
                            style={{
                                inlineSize: `${100 / slotCount}%`,
                                insetBlockStart: -BUMP_RISE_PX,
                                transform: bubbleTransform,
                            }}
                        >
                            <span className="grid rounded-full bg-surface p-1.5">
                                <motion.span
                                    key={activeIndex}
                                    initial={{ scale: 0.7, opacity: 0 }}
                                    animate={{ scale: 1, opacity: 1 }}
                                    transition={{ duration: duration.base, ease: ease.out }}
                                    className="grid place-items-center rounded-full bg-highlight text-highlight-ink shadow-sm block-12 inline-12"
                                >
                                    <ActiveIcon
                                        aria-hidden
                                        className="block-5 inline-5"
                                        strokeWidth={2}
                                    />
                                </motion.span>
                            </span>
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
                                                icon={MoreHorizontal}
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
                                                    item.href === activeHref ? "page" : undefined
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
                                                aria-current={profileActive ? "page" : undefined}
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
                {centerAction ? (
                    <div className="pointer-events-auto">
                        <SideFab action={centerAction} />
                    </div>
                ) : null}
            </div>
        </nav>
    );
}
