"use client";

import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from "react";

import { copyText } from "@/lib/clipboard";
import {
    buildEmailShareUrl,
    buildFacebookShareUrl,
    buildPropertyShareText,
    buildPropertyShareUrl,
    buildTelegramShareUrl,
    buildWhatsAppShareUrl,
    INSTAGRAM_DIRECT_URL,
    type PropertyShareInput,
} from "@/lib/share/property";

import toast from "@/components/shared/app-toast";

export type ShareBrandIcon =
    | "thesvg-color:whatsapp"
    | "thesvg-color:telegram"
    | "thesvg-color:facebook"
    | "thesvg-color:instagram"
    | "thesvg-color:gmail-2026";

export type PropertyShareChannel = {
    id: "whatsapp" | "facebook" | "telegram" | "instagram" | "email" | "native";
    label: string;
    icon?: ShareBrandIcon;
    /** Present for channels that are a plain link (opened in a new tab, or mailto). */
    href?: string;
    /** Present for channels that run code instead of following a link. */
    action?: "native-share" | "instagram";
};

/** `navigator.share` never changes for the life of a page — nothing to subscribe to. */
function subscribeToNothing(): () => void {
    return () => {};
}
const hasNativeShare = () =>
    typeof navigator !== "undefined" && typeof navigator.share === "function";
const noNativeShareOnServer = () => false;

/**
 * Everything a property share menu needs: the link, the per-channel targets,
 * and the copy / native-share / Instagram handlers. One implementation so the
 * card menu and the detail-page popover cannot drift apart.
 */
export function usePropertyShare(listing: PropertyShareInput) {
    const canNativeShare = useSyncExternalStore(
        subscribeToNothing,
        hasNativeShare,
        noNativeShareOnServer,
    );
    const [copiedAt, setCopiedAt] = useState<number | null>(null);
    const copied = copiedAt !== null;

    const shareUrl = useMemo(() => buildPropertyShareUrl(listing.id), [listing.id]);
    const shareText = useMemo(() => buildPropertyShareText(listing), [listing]);

    useEffect(() => {
        if (copiedAt === null) return;
        const timer = window.setTimeout(() => setCopiedAt(null), 1800);
        return () => window.clearTimeout(timer);
    }, [copiedAt]);

    const resetCopied = useCallback(() => setCopiedAt(null), []);

    /** Copies the link. Resolves `true` only when the text really landed. */
    const copyLink = useCallback(
        async (description?: string): Promise<boolean> => {
            const ok = await copyText(shareUrl);
            if (!ok) {
                toast.error("Couldn't copy the property link. Try again.", {
                    id: "property-link-copy-error",
                });
                return false;
            }
            setCopiedAt(performance.now());
            toast.message("copied", {
                id: "property-link-copied",
                ...(description ? { description } : {}),
            });
            return true;
        },
        [shareUrl],
    );

    /**
     * Instagram has no web share URL. Copy the link first (the clipboard needs
     * this tab focused), then open Instagram Direct so the broker can paste it.
     * On a phone the instagram.com link hands off to the app.
     */
    const shareToInstagram = useCallback(async () => {
        const ok = await copyLink("Paste it in an Instagram message.");
        if (ok) window.open(INSTAGRAM_DIRECT_URL, "_blank", "noopener,noreferrer");
    }, [copyLink]);

    /**
     * Opens the device share sheet. Resolves `true` when the user shared, so
     * the caller can close its menu. A dismissed sheet is not an error; any
     * other failure falls back to copying the link so the tap still does
     * something.
     */
    const nativeShare = useCallback(async (): Promise<boolean> => {
        if (!hasNativeShare()) {
            await copyLink();
            return false;
        }
        try {
            await navigator.share({ title: listing.title, text: shareText, url: shareUrl });
            return true;
        } catch (error) {
            if (error instanceof DOMException && error.name === "AbortError") return false;
            await copyLink();
            return false;
        }
    }, [copyLink, listing.title, shareText, shareUrl]);

    const channels = useMemo<PropertyShareChannel[]>(() => {
        const list: PropertyShareChannel[] = [
            {
                id: "whatsapp",
                label: "WhatsApp",
                icon: "thesvg-color:whatsapp",
                href: buildWhatsAppShareUrl(shareUrl, shareText),
            },
            {
                id: "facebook",
                label: "Facebook",
                icon: "thesvg-color:facebook",
                href: buildFacebookShareUrl(shareUrl),
            },
            {
                id: "telegram",
                label: "Telegram",
                icon: "thesvg-color:telegram",
                href: buildTelegramShareUrl(shareUrl, shareText),
            },
            {
                id: "instagram",
                label: "Instagram",
                icon: "thesvg-color:instagram",
                action: "instagram",
            },
            {
                id: "email",
                label: "Email",
                icon: "thesvg-color:gmail-2026",
                href: buildEmailShareUrl(shareUrl, shareText),
            },
        ];
        // Without a device share sheet this row would only copy the link,
        // which "Copy link" already does — so it is left out.
        if (canNativeShare) {
            list.push({ id: "native", label: "Share via…", action: "native-share" });
        }
        return list;
    }, [canNativeShare, shareText, shareUrl]);

    /** Runs a channel: follows its link or calls its handler. */
    const runChannel = useCallback(
        async (channel: PropertyShareChannel): Promise<boolean> => {
            if (channel.action === "native-share") return nativeShare();
            if (channel.action === "instagram") {
                await shareToInstagram();
                return false;
            }
            if (!channel.href) return false;
            if (channel.id === "email") window.location.href = channel.href;
            else window.open(channel.href, "_blank", "noopener,noreferrer");
            return true;
        },
        [nativeShare, shareToInstagram],
    );

    return { shareUrl, channels, copied, copyLink, resetCopied, runChannel };
}
