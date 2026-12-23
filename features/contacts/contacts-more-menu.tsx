"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

import { IconButton } from "@/components/shared/icon-button";
import { MoreHorizontal, Trash2 } from "@/components/shared/icons";
import { mobileActionClass, MobileActionDrawer } from "@/components/shared/mobile-action-drawer";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { CONTACT_MENU_CLASS, CONTACT_MENU_ITEM_CLASS } from "@/features/contacts/contact-menu";

/** The toolbar "⋯": things needed now and then, such as restoring someone. */
export function ContactsMoreMenu({
    people,
    onOpenDeleted,
}: {
    people: "clients" | "owners";
    onOpenDeleted: () => void;
}) {
    const mobile = useMobileMenu();
    const [isOpen, setIsOpen] = useState(false);
    const trigger = (
        <IconButton type="button" aria-label={`More options for ${people}`}>
            <MoreHorizontal aria-hidden className="block-4.5 inline-4.5" strokeWidth={1.75} />
        </IconButton>
    );

    if (mobile) {
        return (
            <MobileActionDrawer
                open={isOpen}
                onOpenChange={setIsOpen}
                title="More options"
                trigger={trigger}
            >
                <button
                    type="button"
                    className={mobileActionClass}
                    onClick={() => {
                        setIsOpen(false);
                        onOpenDeleted();
                    }}
                >
                    <Trash2 aria-hidden />
                    Deleted {people}
                </button>
            </MobileActionDrawer>
        );
    }
    return (
        <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenuTrigger render={trigger} />
            <DropdownMenuContent align="end" className={cn(CONTACT_MENU_CLASS, "min-inline-48")}>
                <DropdownMenuItem className={CONTACT_MENU_ITEM_CLASS} onClick={onOpenDeleted}>
                    <Trash2 aria-hidden /> Deleted {people}
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
