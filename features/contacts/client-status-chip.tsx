"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { clientsApi } from "@/lib/api/clients";
import { refreshContactData } from "@/lib/contacts/refresh-contact-data";
import { formatPersonName } from "@/lib/format/person-name";
import { cn } from "@/lib/utils";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

import toast from "@/components/shared/app-toast";
import { Check, ChevronDown } from "@/components/shared/icons";
import {
    mobileActionClass,
    MobileActionDrawer,
    mobileActionGroupClass,
} from "@/components/shared/mobile-action-drawer";
import { clientStatusBadge } from "@/components/shared/people-person-meta";
import { Badge } from "@/components/ui/badge";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import type { ClientLookingFor } from "@/features/clients/types";
import { CONTACT_MENU_CLASS, CONTACT_MENU_ITEM_CLASS } from "@/features/contacts/contact-menu";
import type { BuyerRow } from "@/features/contacts/types";

const OPTIONS: { value: ClientLookingFor; label: string }[] = [
    { value: "buy", label: "Looking to buy" },
    { value: "rent", label: "Looking to rent" },
    { value: "both", label: "Looking to buy or rent" },
];

type ChipClient = Pick<BuyerRow, "id" | "name" | "lookingFor" | "dealStatus" | "hasRecordedIntent">;

/**
 * Where a client stands: Buying, Renting, Bought or Rented. Tap it to say what
 * they are looking for now. Bought and Rented come only from a won deal, so
 * they are never choices here.
 */
export function ClientStatusChip({
    client,
    className,
}: {
    client: ChipClient;
    className?: string;
}) {
    const queryClient = useQueryClient();
    const mobile = useMobileMenu();
    const [isOpen, setIsOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    /** The saved choice, shown until fresh client data arrives. */
    const [saved, setSaved] = useState<{ from: ChipClient; value: ClientLookingFor } | null>(null);

    const justSaved = saved?.from === client ? saved.value : null;
    const dealStatus = justSaved ? null : client.dealStatus;
    const lookingFor = justSaved ?? (client.hasRecordedIntent === false ? null : client.lookingFor);
    const badge = clientStatusBadge({ lookingFor, dealStatus });
    const label = badge?.label ?? "Set status";
    /** A Bought or Rented client isn't looking, so nothing is ticked. */
    const current = dealStatus ? null : lookingFor;
    const name = formatPersonName(client.name);

    const choose = async (value: ClientLookingFor) => {
        setIsOpen(false);
        if (value === current || isSaving) return;
        setIsSaving(true);
        try {
            await clientsApi.setLookingFor(client.id, value);
            setSaved({ from: client, value });
            const option = OPTIONS.find((item) => item.value === value)!;
            toast.success(`${name} is ${option.label.toLowerCase()}`);
            refreshContactData(queryClient);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Couldn’t change the status. Try again.",
            );
        } finally {
            setIsSaving(false);
        }
    };

    const trigger = (
        <button
            type="button"
            disabled={isSaving}
            aria-label={`${name}: ${label}. Change status`}
            onClick={(event) => event.stopPropagation()}
            className={cn(
                // The chip stays small; the invisible edge makes it easy to tap.
                "relative inline-flex cursor-pointer rounded-full transition-opacity outline-none min-inline-0 after:absolute after:-inset-2 focus-visible:ring-2 focus-visible:ring-ring/50 disabled:opacity-60",
                className,
            )}
        >
            <Badge
                color={badge?.color ?? "stone"}
                className="wrap-anywhere whitespace-normal min-inline-0"
            >
                {label}
                <ChevronDown aria-hidden className="shrink-0 opacity-70 block-3 inline-3" />
            </Badge>
        </button>
    );

    if (mobile) {
        return (
            <MobileActionDrawer
                open={isOpen}
                onOpenChange={setIsOpen}
                title="Client status"
                description={name}
                trigger={trigger}
            >
                <div className={mobileActionGroupClass}>
                    {OPTIONS.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            className={mobileActionClass}
                            aria-pressed={option.value === current}
                            onClick={() => void choose(option.value)}
                        >
                            {option.label}
                            {option.value === current ? (
                                <Check aria-hidden className="ms-auto" />
                            ) : null}
                        </button>
                    ))}
                </div>
            </MobileActionDrawer>
        );
    }

    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger render={trigger} />
            <DropdownMenuContent
                align="start"
                onClick={(event) => event.stopPropagation()}
                className={cn(CONTACT_MENU_CLASS, "min-inline-56")}
            >
                {OPTIONS.map((option) => (
                    <DropdownMenuItem
                        key={option.value}
                        className={CONTACT_MENU_ITEM_CLASS}
                        onClick={() => void choose(option.value)}
                    >
                        {option.label}
                        {option.value === current ? (
                            <Check aria-label="Current" className="ms-auto" />
                        ) : null}
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
