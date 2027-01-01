"use client";

import type { MouseEvent } from "react";
import { useRef, useState } from "react";

import { Dialog } from "@base-ui/react/dialog";

import { cn } from "@/lib/utils";

import { ArrowRight, Download, MenuIcon, X } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/config";
import { TRIAL_DAYS } from "@/config/pricing";
import { openInstallSheet, useInstallAvailable } from "@/features/pwa/install-store";

import { ActionLink } from "./action-link";
import { LandingLogo } from "./landing-logo";
import { BROKER_SIGNUP_HREF, LOGIN_HREF, SECTION_LINKS } from "./links";
import { clearSectionHash } from "./use-clean-section-links";

/** Stagger step for the CSS `animate-landing-rise` entrance. */
function riseDelay(ms: number) {
    return { "--rise-delay": `${ms}ms` } as React.CSSProperties;
}

/**
 * The header's menu on phones, where the section links do not fit in the bar.
 * Opens a full-screen dark sheet: every section as a large numbered row, then
 * Log in and Start free at the bottom, in thumb reach. Hidden from `md` up,
 * where the bar shows the links.
 */
export function LandingMenu({ solid, active }: { solid: boolean; active: string }) {
    const [open, setOpen] = useState(false);
    // The page is scroll-locked while the sheet is open, so a section jump waits until it closes.
    const pendingTarget = useRef<string | null>(null);
    // Focus the close button on open, not the logo, so no ring flashes on the first link.
    const closeRef = useRef<HTMLButtonElement>(null);
    // Shown only where the browser can install the app and it is not installed yet.
    const canInstall = useInstallAvailable();
    const pendingInstall = useRef(false);

    function startInstall() {
        pendingInstall.current = true;
        setOpen(false);
    }

    function goTo(event: MouseEvent<HTMLAnchorElement>, id: string) {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        pendingTarget.current = id;
        setOpen(false);
    }

    function handleOpenChangeComplete(isOpen: boolean) {
        if (isOpen) return;
        // Open the install sheet once this one has gone, so the two never stack.
        if (pendingInstall.current) {
            pendingInstall.current = false;
            openInstallSheet();
            return;
        }
        if (!pendingTarget.current) return;
        const id = pendingTarget.current;
        pendingTarget.current = null;
        document.getElementById(id)?.scrollIntoView();
        clearSectionHash();
    }

    return (
        <Dialog.Root
            open={open}
            onOpenChange={setOpen}
            onOpenChangeComplete={handleOpenChangeComplete}
        >
            <Dialog.Trigger
                render={
                    <Button
                        variant="ghost"
                        size="icon"
                        aria-label="Open menu"
                        className={cn(
                            "md:hidden",
                            solid
                                ? "bg-ink/5 text-ink hover:bg-ink/10 hover:text-ink"
                                : "bg-canvas/10 text-canvas hover:bg-canvas/15 hover:text-canvas",
                        )}
                    />
                }
            >
                <MenuIcon aria-hidden="true" className="block-5 inline-5" />
            </Dialog.Trigger>

            <Dialog.Portal>
                <Dialog.Popup
                    initialFocus={closeRef}
                    className="
                      fixed inset-0 z-50 flex flex-col overflow-y-auto overscroll-contain bg-brand-ink text-canvas
                      transition-[opacity,translate] duration-300 ease-out
                      data-ending-style:-translate-y-3 data-ending-style:opacity-0
                      data-starting-style:-translate-y-3 data-starting-style:opacity-0
                      motion-reduce:transition-none md:hidden
                    "
                >
                    {/* Soft glow low in the sheet, so the dark is not flat. */}
                    <span
                        aria-hidden="true"
                        className="pointer-events-none absolute -inset-e-24 -inset-be-24 -z-10 rounded-full bg-highlight/15 blur-3xl block-80 inline-80"
                    />

                    <Dialog.Title className="sr-only">Menu</Dialog.Title>

                    {/* Same place and size as the bar, so the logo and the button do not jump. */}
                    <div className="px-4 py-2">
                        <div className="flex translate-y-2 items-center justify-between gap-2 py-1.5 ps-3 pe-1.5">
                            <div onClick={() => setOpen(false)}>
                                <LandingLogo
                                    variant="accent"
                                    className="touch-target min-block-11"
                                />
                            </div>
                            <Dialog.Close
                                ref={closeRef}
                                render={
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        aria-label="Close menu"
                                        className="bg-canvas/10 text-canvas hover:bg-canvas/15 hover:text-canvas"
                                    />
                                }
                            >
                                <X aria-hidden="true" className="block-5 inline-5" />
                            </Dialog.Close>
                        </div>
                    </div>

                    <nav aria-label="Sections" className="px-4 pbs-8">
                        <ol className="border-bs border-canvas/10">
                            {SECTION_LINKS.map(({ label, id }, index) => {
                                const current = active === id;
                                return (
                                    <li
                                        key={id}
                                        style={riseDelay(60 + index * 40)}
                                        className="animate-landing-rise border-be border-canvas/10"
                                    >
                                        <a
                                            href={`#${id}`}
                                            onClick={(event) => goTo(event, id)}
                                            aria-current={current ? "location" : undefined}
                                            className="
                                              group flex items-center gap-4 rounded-inner px-1 py-4
                                              focus-visible:outline-2 focus-visible:outline-highlight
                                            "
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={cn(
                                                    "body-xs font-semibold tabular-nums inline-6",
                                                    current ? "text-highlight" : "text-canvas/40",
                                                )}
                                            >
                                                {String(index + 1).padStart(2, "0")}
                                            </span>
                                            <span
                                                className={cn(
                                                    "h4 flex-1 font-semibold transition-colors duration-150",
                                                    current
                                                        ? "text-highlight"
                                                        : "text-canvas group-hover:text-highlight",
                                                )}
                                            >
                                                {label}
                                            </span>
                                            <ArrowRight
                                                aria-hidden="true"
                                                className={cn(
                                                    "transition-transform duration-150 block-5 inline-5 group-hover:translate-x-0.5",
                                                    current ? "text-highlight" : "text-canvas/40",
                                                )}
                                            />
                                        </a>
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>

                    <div
                        style={riseDelay(60 + SECTION_LINKS.length * 40)}
                        className="mbs-auto animate-landing-rise px-4 pbs-10 pbe-6"
                    >
                        {canInstall ? (
                            <button
                                type="button"
                                onClick={startInstall}
                                className="
                                  group mbe-6 flex items-center gap-3 rounded-card border border-canvas/10 bg-canvas/5 p-3 text-start inline-full
                                  focus-visible:outline-2 focus-visible:outline-highlight
                                "
                            >
                                <span
                                    aria-hidden="true"
                                    className="flex shrink-0 items-center justify-center rounded-inner bg-highlight/15 text-highlight block-11 inline-11"
                                >
                                    <Download className="block-5 inline-5" />
                                </span>
                                <span className="flex-1 min-inline-0">
                                    <span className="body block font-semibold text-canvas">
                                        Install {APP_NAME}
                                    </span>
                                    <span className="body-sm block text-canvas/70">
                                        Open it from your home screen
                                    </span>
                                </span>
                                <ArrowRight
                                    aria-hidden="true"
                                    className="text-canvas/40 transition-transform duration-150 block-5 inline-5 group-hover:translate-x-0.5"
                                />
                            </button>
                        ) : null}
                        <p className="body-sm mbe-4 text-center text-canvas/70">
                            {TRIAL_DAYS} days free. No card needed.
                        </p>
                        <div className="grid grid-cols-2 gap-2">
                            <ActionLink href={LOGIN_HREF} size="lg" variant="highlight-outline">
                                Log in
                            </ActionLink>
                            <ActionLink href={BROKER_SIGNUP_HREF} size="lg" variant="highlight">
                                Start free
                            </ActionLink>
                        </div>
                    </div>
                </Dialog.Popup>
            </Dialog.Portal>
        </Dialog.Root>
    );
}
