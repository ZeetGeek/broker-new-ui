"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";

import { motion } from "motion/react";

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

/** Light bar, so the focus ring is the usual brand green, inset to stay inside the bar. */
const tabClass = `
  group relative flex flex-col items-center justify-center gap-1 text-center outline-none
  block-16 inline-full min-inline-0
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
            <span
                className={cn(
                    `
                      relative grid place-items-center transition-[color,transform] duration-160
                      block-8 inline-14
                      group-active:scale-90
                    `,
                    isActive ? "text-brand" : "text-ink-muted",
                )}
            >
                {/* One shared tile glides to whichever tab is active (transform only). */}
                {isActive ? (
                    <motion.span
                        aria-hidden
                        layoutId="portal-mobile-nav-active"
                        className="absolute inset-0 rounded-inner bg-brand-soft"
                        transition={{ duration: duration.tabs, ease: ease.smoothOut }}
                    />
                ) : null}
                <span className="relative">
                    <NavIcon href={href} icon={icon} isActive={isActive} />
                </span>
            </span>
            <span
                className={cn(
                    "body-xs truncate px-1 transition-colors duration-160 inline-full",
                    isActive ? "font-semibold text-brand-text" : "font-medium text-ink-muted",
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

/** Centre slot of the bar: the one solid control, so the main action reads first. */
const fabClassName = `
  grid shrink-0 place-items-center rounded-full bg-brand text-surface shadow-brand-glow ring-2 ring-surface min-[360px]:ring-4
  transition-[transform,filter] duration-160 block-11 inline-11
  min-[360px]:block-12 min-[360px]:inline-12
  hover:brightness-105
  focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2
  focus-visible:ring-offset-surface focus-visible:outline-none
  active:scale-95 active:brightness-95
`;

function SideFab({ action }: { action: PortalMobileCenterAction }) {
    const [open, setOpen] = useState(false);
    // 44px (touch minimum) under 360px wide, 48px from 360px up.
    const icon = (
        <Plus
            aria-hidden
            className="block-5 inline-5 min-[360px]:block-6 min-[360px]:inline-6"
            strokeWidth={2.25}
        />
    );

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
    /** On a page from the More menu, the last tab shows that page's icon and name. */
    const moreIcon = (activeOverflow && NAV_ICONS[activeOverflow.href]) || MoreHorizontal;

    const moreSlot = hasMore ? (
        <li key="more" className="min-inline-0">
            <MobileActionDrawer
                open={moreOpen}
                onOpenChange={setMoreOpen}
                title="More"
                trigger={
                    <button type="button" className={tabClass} aria-label="More pages">
                        <TabContent
                            href="more"
                            icon={moreIcon}
                            label={activeOverflow?.mobileLabel ?? activeOverflow?.label ?? "More"}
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
                            onNavigate={(event) => navigateFromMore(item.href, event)}
                            className={cn(
                                mobileActionClass,
                                item.href === activeHref && "bg-brand-soft text-brand-text",
                            )}
                            aria-current={item.href === activeHref ? "page" : undefined}
                        >
                            <NavIcon href={item.href} size="md" />
                            {item.mobileLabel ?? item.label}
                        </Link>
                    ))}
                    {profileHref ? (
                        <Link
                            href={profileHref}
                            onNavigate={(event) => navigateFromMore(profileHref, event)}
                            className={cn(
                                mobileActionClass,
                                profileActive && "bg-brand-soft text-brand-text",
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
    ) : null;

    const tabSlots = primary.map((item) => (
        <li key={item.href} className="min-inline-0">
            <TabLink item={item} isActive={item.href === activeHref} />
        </li>
    ));
    // Home · Contacts · [+] · Pipeline · More — the add action sits dead centre.
    const half = Math.ceil(tabSlots.length / 2);
    const slots = centerAction
        ? [
              ...tabSlots.slice(0, half),
              <li key="add" className="grid place-items-center min-inline-0">
                  <SideFab action={centerAction} />
              </li>,
              ...tabSlots.slice(half),
              moreSlot,
          ]
        : [...tabSlots, moreSlot];
    const slotCount = slots.filter(Boolean).length;

    return (
        // Full-bleed, flush to the screen edge: a light frosted bar with a
        // hairline top edge, like a native phone tab bar.
        <nav
            className="
              fixed inset-x-0 inset-be-0 z-40 border-bs border-border-warm bg-surface/95
              pbe-[env(safe-area-inset-bottom)]
              backdrop-blur-md
              md:hidden
            "
            aria-label="Portal"
        >
            <ul
                className="grid p-1"
                style={{ gridTemplateColumns: `repeat(${slotCount}, minmax(0, 1fr))` }}
            >
                {slots}
            </ul>
        </nav>
    );
}
