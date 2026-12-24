"use client";

import { useState } from "react";
import Link from "next/link";

import { Check, FacebookIcon, Link2, LinkedInIcon, WhatsAppIcon } from "@/components/shared/icons";

import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";

const SHARE_TEXT = `I'm using ${APP_NAME} to keep my property listings, clients and viewings in one place. A free CRM for real estate agents and brokers that works on any phone:`;

// Terms and Privacy pages do not exist yet; "#" keeps their place until they do.
const LINKS = [
    { label: "Log in", href: "/login" },
    { label: "Terms", href: "#" },
    { label: "Privacy", href: "#" },
    { label: SUPPORT_EMAIL, href: `mailto:${SUPPORT_EMAIL}` },
];

/** Share targets. Instagram has no web share link, so it is not offered. */
const SHARE_TARGETS: {
    label: string;
    icon: React.ComponentType<{ className?: string; "aria-hidden"?: "true" }>;
    build: (url: string) => string;
}[] = [
    {
        label: "WhatsApp",
        icon: WhatsAppIcon,
        build: (url) => `https://wa.me/?text=${encodeURIComponent(`${SHARE_TEXT} ${url}`)}`,
    },
    {
        label: "Facebook",
        icon: FacebookIcon,
        build: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    },
    {
        label: "LinkedIn",
        icon: LinkedInIcon,
        build: (url) =>
            `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    },
];

const ICON_BUTTON = `
  grid place-items-center rounded-control text-canvas transition-colors duration-150
  block-11 inline-11 hover:bg-canvas/10
  focus-visible:outline-2 focus-visible:outline-highlight
`;

/** Site URL at click time, so shares point at whichever domain the page is served from. */
function siteUrl() {
    return `${window.location.origin}/`;
}

export function LandingFooter() {
    const [copied, setCopied] = useState(false);

    function share(build: (url: string) => string) {
        window.open(build(siteUrl()), "_blank", "noopener,noreferrer");
    }

    async function copyLink() {
        try {
            await navigator.clipboard.writeText(`${SHARE_TEXT} ${siteUrl()}`);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch {
            // Clipboard blocked: the three share buttons still work.
        }
    }

    return (
        <footer className="bg-brand-ink text-canvas">
            <div
                className="
                  mx-auto flex flex-col items-center gap-4 px-4 py-6 inline-full max-inline-7xl
                  md:flex-row md:justify-between md:px-8
                "
            >
                <p className="body-sm text-canvas/80">
                    © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
                </p>

                <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-6">
                    <nav aria-label="Footer" className="flex items-center gap-1">
                        {LINKS.map((link) => (
                            <Link
                                key={link.label}
                                href={link.href}
                                prefetch={false}
                                className="
                                  body-sm flex items-center rounded-control px-3 text-canvas/80
                                  underline-offset-4 min-block-11
                                  hover:text-canvas hover:underline
                                "
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    <div className="flex items-center gap-2 rounded-card border border-canvas/20 bg-canvas/5 py-0.5 ps-4 pe-1">
                        <span id="share-label" className="body-sm text-canvas/80">
                            Share on:
                        </span>
                        <div
                            role="group"
                            aria-labelledby="share-label"
                            className="flex items-center"
                        >
                            {SHARE_TARGETS.map(({ label, icon: Icon, build }) => (
                                <button
                                    key={label}
                                    type="button"
                                    onClick={() => share(build)}
                                    aria-label={`Share on ${label}`}
                                    title={`Share on ${label}`}
                                    className={ICON_BUTTON}
                                >
                                    <Icon aria-hidden="true" className="block-5 inline-5" />
                                </button>
                            ))}
                            <button
                                type="button"
                                onClick={copyLink}
                                aria-label={copied ? "Link copied" : "Copy link"}
                                title={copied ? "Link copied" : "Copy link"}
                                className={ICON_BUTTON}
                            >
                                {copied ? (
                                    <Check
                                        aria-hidden="true"
                                        className="text-highlight block-5 inline-5"
                                    />
                                ) : (
                                    <Link2 aria-hidden="true" className="block-5 inline-5" />
                                )}
                            </button>
                            <span aria-live="polite" className="sr-only">
                                {copied ? "Link copied" : ""}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    );
}
