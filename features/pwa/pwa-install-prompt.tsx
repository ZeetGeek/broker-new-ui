"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";

import {
    PWA_PROMPT_DELAY_MS,
    PWA_PROMPT_EXCLUDED_PREFIXES,
    PWA_PROMPT_SNOOZE_DAYS,
    PWA_PROMPT_SNOOZE_KEY,
} from "@/lib/pwa/config";
import {
    type BeforeInstallPromptEvent,
    isIosDevice,
    isMobileViewport,
    isStandaloneDisplay,
    readSnoozedUntil,
    writeSnoozedUntil,
} from "@/lib/pwa/platform";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import {
    AddToHomeScreenIcon,
    DeviceMobileIcon,
    IosShareIcon,
    Zap,
} from "@/components/shared/icons";

import { APP_NAME } from "@/config/index";

import { setInstallAvailable } from "./install-store";

import styles from "./pwa-install-prompt.module.css";

type InstallMode = "android" | "ios";
type SheetView = "offer" | "ios-steps";

const DAY_MS = 86_400_000;

const BENEFITS = [
    { icon: DeviceMobileIcon, text: "Opens from your home screen in one tap" },
    { icon: AddToHomeScreenIcon, text: "Full screen, no browser bars in the way" },
    { icon: Zap, text: "Loads fast, even on slow mobile data" },
] as const;

const IOS_STEPS = [
    {
        icon: IosShareIcon,
        title: "Tap the Share button",
        detail: "In Safari it is in the bar at the bottom of the screen.",
    },
    {
        icon: AddToHomeScreenIcon,
        title: "Choose “Add to Home Screen”",
        detail: "Scroll down the share menu if you don't see it.",
    },
    {
        icon: null,
        title: "Tap “Add”",
        detail: `${APP_NAME} appears on your home screen like any other app.`,
    },
] as const;

function isExcluded(pathname: string): boolean {
    return PWA_PROMPT_EXCLUDED_PREFIXES.some(
        (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    );
}

/**
 * Phone-only sheet offering to install the app. Android and other Chromium
 * browsers get the native install prompt; iOS, which has no install API, gets
 * the three Safari steps. Hidden once installed, and for a week after "Not now".
 */
export function PwaInstallPrompt() {
    const pathname = usePathname() ?? "/";
    const [mode, setMode] = useState<InstallMode | null>(null);
    const [view, setView] = useState<SheetView>("offer");
    const [open, setOpen] = useState(false);
    const [installing, setInstalling] = useState(false);
    const deferredPrompt = useRef<BeforeInstallPromptEvent | null>(null);
    const excluded = isExcluded(pathname);

    // Work out whether this device can install, once.
    useEffect(() => {
        if (isStandaloneDisplay()) return;

        const onBeforeInstall = (event: Event) => {
            // Keep Chrome's mini-infobar away; our sheet asks at a better moment.
            event.preventDefault();
            deferredPrompt.current = event as BeforeInstallPromptEvent;
            setMode("android");
        };
        const onInstalled = () => {
            deferredPrompt.current = null;
            setMode(null);
            setOpen(false);
        };

        window.addEventListener("beforeinstallprompt", onBeforeInstall);
        window.addEventListener("appinstalled", onInstalled);
        if (isIosDevice()) setMode("ios");

        return () => {
            window.removeEventListener("beforeinstallprompt", onBeforeInstall);
            window.removeEventListener("appinstalled", onInstalled);
        };
    }, []);

    // Let the landing menu offer "Install" whenever this device can install.
    useEffect(() => {
        setInstallAvailable(mode !== null, () => {
            setView("offer");
            setOpen(true);
        });
        return () => setInstallAvailable(false, null);
    }, [mode]);

    // Offer it a moment after a phone-width page settles, unless snoozed.
    useEffect(() => {
        if (!mode || excluded || open) return;
        if (!isMobileViewport()) return;
        if (readSnoozedUntil(PWA_PROMPT_SNOOZE_KEY) > Date.now()) return;
        const timer = window.setTimeout(() => {
            setView("offer");
            setOpen(true);
        }, PWA_PROMPT_DELAY_MS);
        return () => window.clearTimeout(timer);
        // `open` is read only as a guard; re-running on close would re-offer at once.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [mode, excluded]);

    const snooze = useCallback(() => {
        writeSnoozedUntil(PWA_PROMPT_SNOOZE_KEY, Date.now() + PWA_PROMPT_SNOOZE_DAYS * DAY_MS);
        setOpen(false);
    }, []);

    const install = useCallback(async () => {
        if (mode === "ios") {
            setView("ios-steps");
            return;
        }
        const promptEvent = deferredPrompt.current;
        if (!promptEvent) {
            setOpen(false);
            return;
        }
        setInstalling(true);
        try {
            await promptEvent.prompt();
            const { outcome } = await promptEvent.userChoice;
            // The event is single use either way.
            deferredPrompt.current = null;
            if (outcome === "accepted") setMode(null);
            else snooze();
            setOpen(false);
        } finally {
            setInstalling(false);
        }
    }, [mode, snooze]);

    if (!mode) return null;

    const showingSteps = view === "ios-steps";

    return (
        <AppModal
            open={open}
            onOpenChange={(next) => {
                if (!next) snooze();
            }}
            size="sm"
            className={styles.sheet}
            title={showingSteps ? "Add to your home screen" : `Install the ${APP_NAME} app`}
            description={
                showingSteps
                    ? "Three taps in Safari. It takes ten seconds."
                    : "Get to your listings, clients and visits faster."
            }
            footer={
                showingSteps ? (
                    <AppModalFooter
                        primaryLabel="Got it"
                        onPrimary={snooze}
                        secondaryLabel="Back"
                        onSecondary={() => setView("offer")}
                        className={styles.actions}
                    />
                ) : (
                    <AppModalFooter
                        primaryLabel={installing ? "Installing…" : "Install app"}
                        onPrimary={install}
                        primaryLoading={installing}
                        primaryDisabled={installing}
                        secondaryLabel="Not now"
                        onSecondary={snooze}
                        className={styles.actions}
                    />
                )
            }
        >
            {showingSteps ? (
                <ol className="flex flex-col gap-4">
                    {IOS_STEPS.map((step, index) => {
                        const Icon = step.icon;
                        return (
                            <li key={step.title} className="flex items-start gap-3">
                                <span
                                    aria-hidden
                                    className="tabular body-sm flex shrink-0 items-center justify-center rounded-full bg-brand-soft font-semibold text-brand-text block-8 inline-8"
                                >
                                    {index + 1}
                                </span>
                                <div className="flex-1 min-inline-0">
                                    <p className="body flex items-center gap-1.5 font-semibold text-ink">
                                        {step.title}
                                        {Icon ? (
                                            <Icon
                                                aria-hidden
                                                className="shrink-0 text-brand-text block-5 inline-5"
                                            />
                                        ) : null}
                                    </p>
                                    <p className="body-sm mbs-0.5 text-ink-muted">{step.detail}</p>
                                </div>
                            </li>
                        );
                    })}
                </ol>
            ) : (
                <div className="flex flex-col gap-5">
                    <div className="flex items-center gap-4">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                            src="/pwa/icon-192.png"
                            alt=""
                            width={64}
                            height={64}
                            className="shrink-0 rounded-card shadow-md block-16 inline-16"
                        />
                        <div className="min-inline-0">
                            <p className="h4 text-ink">{APP_NAME}</p>
                            <p className="body-sm text-ink-muted">
                                No app store, installs in seconds
                            </p>
                        </div>
                    </div>
                    <ul className="flex flex-col gap-3">
                        {BENEFITS.map(({ icon: Icon, text }) => (
                            <li key={text} className="flex items-center gap-3">
                                <span
                                    aria-hidden
                                    className="flex shrink-0 items-center justify-center rounded-full border border-brand/20 bg-brand-soft text-brand-text block-9 inline-9"
                                >
                                    <Icon className="block-4.5 inline-4.5" />
                                </span>
                                <span className="body text-ink">{text}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </AppModal>
    );
}
