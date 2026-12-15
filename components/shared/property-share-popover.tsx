"use client";

import { useCallback, useState } from "react";

import { addCollection, Icon } from "@iconify/react/offline";

import type { PropertyShareInput } from "@/lib/share/property";
import { cn } from "@/lib/utils";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

import { IconButton } from "@/components/shared/icon-button";
import { Check, Link2, Share2 } from "@/components/shared/icons";
import { InfoTip, InfoTipContent, InfoTipTrigger } from "@/components/shared/info-tip";
import {
    mobileActionClass,
    MobileActionDrawer,
    mobileActionGroupClass,
} from "@/components/shared/mobile-action-drawer";
import {
    type PropertyShareChannel,
    usePropertyShare,
} from "@/components/shared/use-property-share";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import shareBrands from "./thesvg-color-share.json";

addCollection(shareBrands as Parameters<typeof addCollection>[0]);

export type PropertySharePopoverProps = {
    listing: PropertyShareInput;
    /** Icon-only trigger for photo overlays. Style it through `className`. */
    iconOnly?: boolean;
    /** Draft listings have no public page yet — render the trigger disabled. */
    disabled?: boolean;
    /** Tooltip shown on the disabled trigger. */
    disabledReason?: string;
    className?: string;
};

const rowClassName = `
  body-sm flex w-full items-center gap-3 rounded-inner px-2.5 py-2.5 font-medium
  text-ink-muted outline-none transition-colors duration-160
  hover:bg-surface-muted hover:text-ink
  focus-visible:bg-surface-muted focus-visible:text-ink
  focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-inset
`;

/** The square wordmarks read larger than the round ones at the same size. */
const iconSizeFor = (channel: PropertyShareChannel) =>
    channel.id === "instagram" || channel.id === "email" ? 18 : 20;

function ChannelMark({ channel }: { channel: PropertyShareChannel }) {
    if (!channel.icon) {
        return (
            <Share2
                aria-hidden
                className="shrink-0 text-ink-muted block-5 inline-5"
                strokeWidth={1.75}
            />
        );
    }
    return (
        <span className="flex shrink-0 items-center justify-center block-5 inline-5" aria-hidden>
            <Icon icon={channel.icon} width={iconSizeFor(channel)} height={iconSizeFor(channel)} />
        </span>
    );
}

export function PropertySharePopover({
    listing,
    iconOnly = false,
    disabled = false,
    disabledReason = "Publish this property to share it",
    className,
}: PropertySharePopoverProps) {
    const mobile = useMobileMenu();
    const [open, setOpen] = useState(false);
    // Always controlled: flipping `open` between a boolean and undefined makes
    // the tooltip switch controlled/uncontrolled, which React warns about.
    const [tipOpen, setTipOpen] = useState(false);
    const { channels, copied, copyLink, resetCopied, runChannel } = usePropertyShare(listing);

    const handleOpenChange = useCallback(
        (nextOpen: boolean) => {
            setOpen(nextOpen);
            if (!nextOpen) resetCopied();
        },
        [resetCopied],
    );

    const handleChannel = useCallback(
        async (channel: PropertyShareChannel) => {
            if (await runChannel(channel)) setOpen(false);
        },
        [runChannel],
    );

    const renderChannel = (channel: PropertyShareChannel, className: string) => {
        const mark = <ChannelMark channel={channel} />;
        // Links stay real anchors so long-press / middle-click work; mailto
        // stays in this tab.
        if (channel.href) {
            const isEmail = channel.id === "email";
            return (
                <a
                    key={channel.id}
                    href={channel.href}
                    target={isEmail ? undefined : "_blank"}
                    rel={isEmail ? undefined : "noopener noreferrer"}
                    className={className}
                    onClick={() => setOpen(false)}
                >
                    {mark}
                    {channel.label}
                </a>
            );
        }
        return (
            <button
                key={channel.id}
                type="button"
                className={className}
                onClick={() => void handleChannel(channel)}
            >
                {mark}
                {channel.label}
            </button>
        );
    };

    const ActionButton = iconOnly ? IconButton : Button;
    const triggerButton = (
        <ActionButton
            type="button"
            {...(!iconOnly ? { variant: "link" as const } : {})}
            size={iconOnly ? "md" : "sm"}
            aria-label="Share listing"
            aria-haspopup="menu"
            className={cn(!iconOnly && "gap-1.5 p-0 font-medium block-auto", className)}
        >
            <Share2
                aria-hidden
                className={iconOnly ? "block-4 inline-4" : "block-3.5 inline-3.5"}
                strokeWidth={1.75}
            />
            {iconOnly ? null : "Share"}
        </ActionButton>
    );

    if (disabled) {
        // A disabled button fires no pointer events, so the span carries the tooltip.
        return (
            <InfoTip>
                <InfoTipTrigger
                    nativeButton={false}
                    render={<span className="inline-flex" tabIndex={0} />}
                >
                    <ActionButton
                        type="button"
                        {...(!iconOnly ? { variant: "link" as const } : {})}
                        size={iconOnly ? "md" : "sm"}
                        aria-label="Share listing"
                        disabled
                        className={cn(!iconOnly && "gap-1.5 p-0 font-medium block-auto", className)}
                    >
                        <Share2
                            aria-hidden
                            className={iconOnly ? "block-4 inline-4" : "block-3.5 inline-3.5"}
                            strokeWidth={1.75}
                        />
                        {iconOnly ? null : "Share"}
                    </ActionButton>
                </InfoTipTrigger>
                <InfoTipContent side="bottom">{disabledReason}</InfoTipContent>
            </InfoTip>
        );
    }

    if (mobile) {
        return (
            <MobileActionDrawer
                open={open}
                onOpenChange={handleOpenChange}
                title="Share property"
                description={listing.title}
                trigger={triggerButton}
            >
                <div className={mobileActionGroupClass}>
                    {channels.map((channel) => renderChannel(channel, mobileActionClass))}
                </div>
                <div className={mobileActionGroupClass}>
                    <button
                        type="button"
                        onClick={() => void copyLink()}
                        className={cn(mobileActionClass, copied && "text-ink")}
                    >
                        {copied ? (
                            <Check aria-hidden className="shrink-0 text-ink block-5 inline-5" />
                        ) : (
                            <Link2
                                aria-hidden
                                className="shrink-0 text-ink-muted block-5 inline-5"
                            />
                        )}
                        {copied ? "Link copied" : "Copy link"}
                    </button>
                </div>
            </MobileActionDrawer>
        );
    }

    const trigger = <DropdownMenuTrigger render={triggerButton} />;

    return (
        <DropdownMenu open={open} onOpenChange={handleOpenChange}>
            <Tooltip open={tipOpen && !open} onOpenChange={setTipOpen}>
                <TooltipTrigger render={trigger} />
                <TooltipContent side="bottom">Share this listing with a client</TooltipContent>
            </Tooltip>

            <DropdownMenuContent
                align="end"
                side="bottom"
                sideOffset={8}
                className={cn(
                    `
                      t-dropdown animate-none! rounded-inner border border-border-warm bg-surface
                      p-1.5 text-ink shadow-md ring-0 min-inline-52
                    `,
                    "before:backdrop-blur-none",
                    "data-open:animate-none! data-closed:animate-none!",
                )}
            >
                <div className="flex flex-col gap-0.5">
                    {channels.map((channel) => renderChannel(channel, rowClassName))}
                </div>

                <DropdownMenuSeparator className="my-1" />

                <button
                    type="button"
                    onClick={() => void copyLink()}
                    className={cn(rowClassName, copied && "text-ink")}
                >
                    {copied ? (
                        <Check
                            aria-hidden
                            className="shrink-0 text-ink block-5 inline-5"
                            strokeWidth={2}
                        />
                    ) : (
                        <Link2
                            aria-hidden
                            className="shrink-0 text-ink-muted block-5 inline-5"
                            strokeWidth={1.75}
                        />
                    )}
                    {copied ? "Link copied" : "Copy link"}
                </button>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
