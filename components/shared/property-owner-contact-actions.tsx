"use client";

import type { ReactNode } from "react";

import {
    formatPhoneIn,
    formatTelUrl,
    formatWhatsAppUrl,
    hasDialablePhone,
} from "@/lib/format/phone";
import { cn } from "@/lib/utils";

import { CallIcon, WhatsAppIcon } from "@/components/shared/icons";
import { InfoTip, InfoTipContent, InfoTipTrigger } from "@/components/shared/info-tip";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

import styles from "./property-card.module.css";

/**
 * A disabled button does nothing on tap, so the reason opens on tap as well as
 * hover — otherwise a phone user sees a dead button with no explanation. The
 * wrapper carries the hint because a disabled button swallows pointer events.
 */
function DisabledContactHint({ tip, children }: { tip: string; children: ReactNode }) {
    return (
        <InfoTip>
            <InfoTipTrigger nativeButton={false} render={<span className="flex min-inline-0" />}>
                {children}
            </InfoTipTrigger>
            <InfoTipContent side="top">{tip}</InfoTipContent>
        </InfoTip>
    );
}

/** Bottom bar for broker inventory: WhatsApp (outline) + Call (brand). */
export function PropertyOwnerContactActions({
    ownerName,
    ownerPhoneDigits,
}: {
    ownerName: string;
    ownerPhoneDigits?: string | null;
}) {
    const digits = ownerPhoneDigits ?? "";
    const canContact = hasDialablePhone(digits);
    const phoneLabel = canContact ? formatPhoneIn(digits) : null;
    const tip = phoneLabel ?? "Attach an owner with a phone number first";

    return (
        <div
            className={cn("pointer-events-auto", styles.contactActions)}
            onClick={(event) => event.stopPropagation()}
        >
            {canContact ? (
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <Button
                                data-cta="whatsapp"
                                variant="outline"
                                size="md"
                                nativeButton={false}
                                className={styles.contactButton}
                                render={
                                    <a
                                        href={formatWhatsAppUrl(digits)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        aria-label={`WhatsApp ${ownerName} at ${phoneLabel}`}
                                    />
                                }
                            />
                        }
                    >
                        <WhatsAppIcon
                            aria-hidden
                            strokeWidth={1.75}
                            className="shrink-0 block-4.5 inline-4.5"
                        />
                        WhatsApp
                    </TooltipTrigger>
                    <TooltipContent side="top">{tip}</TooltipContent>
                </Tooltip>
            ) : (
                <DisabledContactHint tip={tip}>
                    <Button
                        data-cta="whatsapp"
                        variant="outline"
                        size="md"
                        type="button"
                        disabled
                        className={cn(styles.contactButton, "inline-full")}
                        aria-label="WhatsApp unavailable. Attach an owner first."
                    >
                        <WhatsAppIcon
                            aria-hidden
                            strokeWidth={1.75}
                            className="shrink-0 block-4.5 inline-4.5"
                        />
                        WhatsApp
                    </Button>
                </DisabledContactHint>
            )}

            {canContact ? (
                <Tooltip>
                    <TooltipTrigger
                        render={
                            <Button
                                data-cta="call"
                                variant="outline"
                                size="md"
                                nativeButton={false}
                                className={styles.contactButton}
                                render={
                                    <a
                                        href={formatTelUrl(digits)}
                                        aria-label={`Call owner ${ownerName} at ${phoneLabel}`}
                                    />
                                }
                            />
                        }
                    >
                        <CallIcon
                            aria-hidden
                            strokeWidth={1.75}
                            className="shrink-0 block-4.5 inline-4.5"
                        />
                        Call owner
                    </TooltipTrigger>
                    <TooltipContent side="top">{tip}</TooltipContent>
                </Tooltip>
            ) : (
                <DisabledContactHint tip={tip}>
                    <Button
                        data-cta="call"
                        variant="outline"
                        size="md"
                        type="button"
                        disabled
                        className={cn(styles.contactButton, "inline-full")}
                        aria-label="Call unavailable. Attach an owner first."
                    >
                        <CallIcon
                            aria-hidden
                            strokeWidth={1.75}
                            className="shrink-0 block-4.5 inline-4.5"
                        />
                        Call owner
                    </Button>
                </DisabledContactHint>
            )}
        </div>
    );
}
