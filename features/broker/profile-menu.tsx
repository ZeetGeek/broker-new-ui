"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useTouchLayout } from "@/hooks/use-touch-layout";

import {
    PortalProfileMenu,
    PortalProfileMenuGroup as DropdownMenuGroup,
    PortalProfileMenuItem as DropdownMenuItem,
    portalProfileMenuItemClass,
    PortalProfileMenuSeparator,
    PortalProfileShortcutHint,
} from "@/components/layout/portal-profile-menu";
import { Activity, Bell, PropertyMenuIcon as AccountMenuIcon } from "@/components/shared/icons";

import { FEATURE_SAVED_PROPERTIES } from "@/config";
import { FEATURE_RERA_VERIFICATION } from "@/config/index";
import { FEATURE_PLATFORM_OWNER } from "@/config/index";
import type { BrokerVerificationState } from "@/features/broker/map-profile-menu";

export type BrokerProfileMenuBroker = {
    name: string;
    phone: string;
    email?: string;
    avatarUrl?: string;
    verificationState: BrokerVerificationState;
    profileCompletion: number;
    publicSlug?: string | null;
};

export type BrokerProfileMenuProps = {
    broker: BrokerProfileMenuBroker;
    onShortcutsOpen?: () => void;
    tooltipLabel?: string;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
};

const PROFILE_HREF = "/broker/profile";
const SAVED_PROPERTIES_HREF = "/broker/saved-properties";
const REFERRALS_HREF = "/broker/referrals";
const SUPPORT_HREF = "/broker/support";
const VERIFICATION_HREF = "/broker/profile#profile-rera";

export function BrokerProfileMenu({
    broker,
    onShortcutsOpen,
    tooltipLabel,
    open,
    onOpenChange,
}: BrokerProfileMenuProps) {
    const touchLayout = useTouchLayout();
    const pathname = usePathname();
    const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
    return (
        <PortalProfileMenu
            userName={broker.name}
            userAvatarUrl={broker.avatarUrl}
            profileHref={PROFILE_HREF}
            roleLabel="Broker"
            tooltipLabel={tooltipLabel}
            open={open}
            onOpenChange={onOpenChange}
        >
            <DropdownMenuGroup>
                <DropdownMenuItem
                    className={portalProfileMenuItemClass}
                    render={<Link href={PROFILE_HREF} />}
                    active={isActive(PROFILE_HREF)}
                >
                    <AccountMenuIcon
                        name="account"
                        aria-hidden
                        className="shrink-0 text-ink! block-4.5! inline-4.5!"
                    />
                    <span className="flex-1 min-inline-0">My profile</span>
                    <PortalProfileShortcutHint shortcutId="profile" />
                </DropdownMenuItem>

                {FEATURE_SAVED_PROPERTIES ? (
                    <DropdownMenuItem
                        className={portalProfileMenuItemClass}
                        render={<Link href={SAVED_PROPERTIES_HREF} />}
                    >
                        <AccountMenuIcon
                            name="bookmark"
                            aria-hidden
                            className="shrink-0 text-ink! block-4.5! inline-4.5!"
                        />
                        <span className="flex-1 min-inline-0">Saved properties</span>
                        <PortalProfileShortcutHint shortcutId="saved_properties" />
                    </DropdownMenuItem>
                ) : null}

                {/* Verification & RERA temporarily hidden; retain menu action for later. */}
                {FEATURE_RERA_VERIFICATION && broker.verificationState !== "VERIFIED" ? (
                    <DropdownMenuItem
                        className={portalProfileMenuItemClass}
                        render={<Link href={VERIFICATION_HREF} />}
                    >
                        <AccountMenuIcon
                            name="shield"
                            aria-hidden
                            className="shrink-0 text-ink! block-4.5! inline-4.5!"
                        />
                        <span className="flex-1 min-inline-0">Verification & RERA</span>
                    </DropdownMenuItem>
                ) : null}
            </DropdownMenuGroup>

            <PortalProfileMenuSeparator />

            <DropdownMenuGroup>
                <DropdownMenuItem
                    className={portalProfileMenuItemClass}
                    render={<Link href="/broker/notifications" />}
                    active={isActive("/broker/notifications")}
                >
                    <Bell aria-hidden className="shrink-0 text-ink! block-4.5! inline-4.5!" />
                    <span className="flex-1 min-inline-0">Notification history</span>
                    <PortalProfileShortcutHint shortcutId="notifications" />
                </DropdownMenuItem>
                <DropdownMenuItem
                    className={portalProfileMenuItemClass}
                    render={<Link href="/broker/recent-updates" />}
                    active={isActive("/broker/recent-updates")}
                >
                    <Activity aria-hidden className="shrink-0 text-ink! block-4.5! inline-4.5!" />
                    <span className="flex-1 whitespace-nowrap min-inline-0">Recent updates</span>
                    <PortalProfileShortcutHint shortcutId="recent_updates" />
                </DropdownMenuItem>
            </DropdownMenuGroup>

            <PortalProfileMenuSeparator />

            {FEATURE_PLATFORM_OWNER ? (
                <DropdownMenuGroup>
                    <DropdownMenuItem
                        className={portalProfileMenuItemClass}
                        render={<Link href={REFERRALS_HREF} />}
                    >
                        <AccountMenuIcon
                            name="gift"
                            aria-hidden
                            className="shrink-0 text-ink! block-4.5! inline-4.5!"
                        />
                        <span className="flex-1 min-inline-0">Referrals</span>
                        <PortalProfileShortcutHint shortcutId="referrals" />
                    </DropdownMenuItem>
                </DropdownMenuGroup>
            ) : null}

            {FEATURE_PLATFORM_OWNER ? <PortalProfileMenuSeparator /> : null}

            <DropdownMenuGroup>
                {/* Shortcuts need a keyboard; phones and tablets never have one. */}
                {touchLayout ? null : (
                    <DropdownMenuItem
                        className={portalProfileMenuItemClass}
                        onClick={() => onShortcutsOpen?.()}
                    >
                        <AccountMenuIcon
                            name="keyboard"
                            aria-hidden
                            className="shrink-0 text-ink! block-4.5! inline-4.5!"
                        />
                        <span className="flex-1 min-inline-0">Keyboard shortcuts</span>
                        <PortalProfileShortcutHint shortcutId="shortcuts_cheatsheet" />
                    </DropdownMenuItem>
                )}

                <DropdownMenuItem
                    className={portalProfileMenuItemClass}
                    render={<Link href={SUPPORT_HREF} />}
                    active={isActive(SUPPORT_HREF)}
                >
                    <AccountMenuIcon
                        name="support"
                        aria-hidden
                        className="shrink-0 text-ink! block-4.5! inline-4.5!"
                    />
                    <span className="flex-1 min-inline-0">Help & support</span>
                    <PortalProfileShortcutHint shortcutId="support" />
                </DropdownMenuItem>
            </DropdownMenuGroup>
        </PortalProfileMenu>
    );
}
