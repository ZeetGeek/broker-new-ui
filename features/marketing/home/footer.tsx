"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

import {
    ArrowRight,
    Check,
    FacebookIcon,
    Link2,
    LinkedInIcon,
    MailIcon,
    WhatsAppIcon,
} from "@/components/shared/icons";

import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";
import { TRIAL_DAYS } from "@/config/pricing";

import { FooterWordmark } from "./footer-wordmark";
import { LandingLogo } from "./landing-logo";
import { SECTION_LINKS } from "./links";
import { Reveal, RevealPart } from "./reveal";

const SHARE_TEXT = `I'm using ${APP_NAME} to keep my property listings, clients and viewings in one place. A real estate CRM for agents and brokers, free to start, that works on any phone:`;

const PRODUCT_LINKS = SECTION_LINKS.map(({ label, id }) => ({ label, href: `#${id}` }));

const LEGAL_LINKS = [
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/privacy" },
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

const COLUMN_TITLE = "body-xs font-semibold tracking-wide text-canvas/50 uppercase";

const COLUMN_LINK = `
  touch-target body inline-flex items-center gap-2 text-canvas/85 transition-colors duration-150
  min-block-9 hover:text-highlight
  focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight
`;

/** Site URL at click time, so shares point at whichever domain the page is served from. */
function siteUrl() {
    return `${window.location.origin}/`;
}

/**
 * Pin the footer under the page so the page slides up off it (a curtain
 * reveal), but only while the whole footer fits on screen. A footer taller
 * than the window would hide its own top links under the page, so on phones
 * and short laptop screens it scrolls normally.
 *
 * The page content before the footer must sit above it (`relative z-10` with
 * a background); it is also the cover the wordmark waits on.
 */
function usePinWhenItFits(
    footerRef: React.RefObject<HTMLElement | null>,
    coverRef: React.RefObject<Element | null>,
) {
    const [pinned, setPinned] = useState(false);

    useEffect(() => {
        const footer = footerRef.current;
        if (!footer) return;
        coverRef.current = footer.previousElementSibling;

        const measure = () => setPinned(footer.offsetHeight <= window.innerHeight);
        measure();
        const observer = new ResizeObserver(measure);
        observer.observe(footer);
        window.addEventListener("resize", measure);
        return () => {
            observer.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, [coverRef, footerRef]);

    return pinned;
}

/**
 * Landing footer: a full-width dark band. Brand and contact on
 * the left, three short link columns on the right, and the name set huge
 * across the bottom, cut off by the card's edge.
 */
export function LandingFooter() {
    const [copied, setCopied] = useState(false);
    const footerRef = useRef<HTMLElement>(null);
    const coverRef = useRef<Element | null>(null);
    const pinned = usePinWhenItFits(footerRef, coverRef);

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
        <footer ref={footerRef} className={cn("bg-canvas", pinned && "sticky inset-be-0 z-0")}>
            <div className="relative isolate overflow-clip bg-brand-ink text-canvas">
                {/* Two soft glows, so the dark card has depth. */}
                <span
                    aria-hidden="true"
                    className="absolute -inset-s-32 -inset-bs-32 -z-10 rounded-full bg-brand/30 blur-3xl block-96 inline-96"
                />
                <span
                    aria-hidden="true"
                    className="absolute -inset-e-24 inset-be-0 -z-10 rounded-full bg-highlight/10 blur-3xl block-96 inline-96"
                />

                <div className="mx-auto px-4 pbs-12 inline-full max-inline-7xl md:px-8 md:pbs-20">
                    <Reveal stagger className="grid gap-12 md:grid-cols-12 md:gap-8">
                        {/* Brand and contact. */}
                        <RevealPart className="flex flex-col gap-6 md:col-span-5">
                            <LandingLogo variant="accent" className="touch-target self-start" />
                            <p className="body text-pretty text-canvas/70 max-inline-sm">
                                The real estate CRM for agents and brokers. Listings, clients,
                                viewings and deals in one place, on any phone.
                            </p>
                            <div className="flex flex-col gap-1">
                                <span className="body-sm text-canvas/50">
                                    Questions? Write to us
                                </span>
                                <a
                                    href={`mailto:${SUPPORT_EMAIL}`}
                                    className="
                                      group touch-target h5 inline-flex items-center gap-2 self-start text-canvas
                                      transition-colors duration-150 hover:text-highlight
                                      focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-highlight
                                    "
                                >
                                    <MailIcon
                                        aria-hidden="true"
                                        className="text-highlight block-5 inline-5"
                                    />
                                    {SUPPORT_EMAIL}
                                    <ArrowRight
                                        aria-hidden="true"
                                        className="-rotate-45 transition-transform duration-150 block-4 inline-4 group-hover:translate-x-0.5"
                                    />
                                </a>
                            </div>
                        </RevealPart>

                        {/* Link columns. */}
                        <RevealPart className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:col-span-7">
                            <nav aria-labelledby="footer-product" className="flex flex-col gap-3">
                                <h2 id="footer-product" className={COLUMN_TITLE}>
                                    Product
                                </h2>
                                <ul className="flex flex-col gap-1">
                                    {PRODUCT_LINKS.map((link) => (
                                        <li key={link.href}>
                                            <a href={link.href} className={COLUMN_LINK}>
                                                {link.label}
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <nav aria-labelledby="footer-legal" className="flex flex-col gap-3">
                                <h2 id="footer-legal" className={COLUMN_TITLE}>
                                    Legal
                                </h2>
                                <ul className="flex flex-col gap-1">
                                    {LEGAL_LINKS.map((link) => (
                                        <li key={link.href}>
                                            <Link
                                                href={link.href}
                                                prefetch={false}
                                                className={COLUMN_LINK}
                                            >
                                                {link.label}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            <div className="flex flex-col gap-3">
                                <h2 id="footer-share" className={COLUMN_TITLE}>
                                    Share {APP_NAME}
                                </h2>
                                <ul aria-labelledby="footer-share" className="flex flex-col gap-1">
                                    {SHARE_TARGETS.map(({ label, icon: Icon, build }) => (
                                        <li key={label}>
                                            <button
                                                type="button"
                                                onClick={() => share(build)}
                                                aria-label={`Share on ${label}`}
                                                className={COLUMN_LINK}
                                            >
                                                <Icon
                                                    aria-hidden="true"
                                                    className="block-4 inline-4"
                                                />
                                                {label}
                                            </button>
                                        </li>
                                    ))}
                                    <li>
                                        <button
                                            type="button"
                                            onClick={copyLink}
                                            className={COLUMN_LINK}
                                        >
                                            {copied ? (
                                                <Check
                                                    aria-hidden="true"
                                                    className="text-highlight block-4 inline-4"
                                                />
                                            ) : (
                                                <Link2
                                                    aria-hidden="true"
                                                    className="block-4 inline-4"
                                                />
                                            )}
                                            {copied ? "Link copied" : "Copy link"}
                                        </button>
                                        <span aria-live="polite" className="sr-only">
                                            {copied ? "Link copied" : ""}
                                        </span>
                                    </li>
                                </ul>
                            </div>
                        </RevealPart>
                    </Reveal>

                    <Reveal
                        className="
                          mbs-12 flex flex-col gap-2 border-bs border-canvas/10 pbs-6
                          sm:flex-row sm:items-center sm:justify-between md:mbs-16
                        "
                    >
                        <p className="body-sm text-canvas/60">
                            © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
                        </p>
                        <p className="body-sm text-canvas/60">
                            Free for {TRIAL_DAYS} days. No card needed.
                        </p>
                    </Reveal>
                </div>

                {/* The name set huge across the card, cut off by its bottom edge. Decorative. */}
                <div className="mx-auto mbs-8 px-4 inline-full max-inline-7xl md:mbs-12 md:px-8">
                    <FooterWordmark text={APP_NAME} coverRef={coverRef} />
                </div>
            </div>
        </footer>
    );
}
