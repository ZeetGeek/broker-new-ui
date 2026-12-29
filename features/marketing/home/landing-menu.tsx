"use client";

import { useState } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import { MenuIcon, X } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { LOGIN_HREF, SECTION_LINKS } from "./links";

/**
 * The header's menu on phones, where the section links do not fit in the bar.
 * Lists every section, then Log in. Hidden from `md` up, where the bar shows them.
 */
export function LandingMenu({ solid, active }: { solid: boolean; active: string }) {
    const [open, setOpen] = useState(false);
    const Icon = open ? X : MenuIcon;

    return (
        <DropdownMenu open={open} onOpenChange={setOpen}>
            <DropdownMenuTrigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label={open ? "Close menu" : "Open menu"}
                        className={cn(
                            "md:hidden",
                            solid
                                ? "text-ink hover:bg-ink/5 hover:text-ink aria-expanded:bg-ink/5"
                                : "text-canvas hover:bg-canvas/10 hover:text-canvas aria-expanded:bg-canvas/10 aria-expanded:text-canvas",
                        )}
                    />
                }
            >
                <Icon aria-hidden="true" className="block-5 inline-5" />
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end" className="min-inline-56">
                {SECTION_LINKS.map(({ label, id }) => (
                    <DropdownMenuItem
                        key={id}
                        render={
                            <a
                                href={`#${id}`}
                                aria-current={active === id ? "location" : undefined}
                            />
                        }
                        className="aria-[current]:text-brand-text"
                    >
                        {label}
                    </DropdownMenuItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuItem render={<Link href={LOGIN_HREF} prefetch={false} />}>
                    Log in
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
