import type { Metadata } from "next";

import { PWA_START_URL } from "@/lib/pwa/config";
import { cn } from "@/lib/utils";

import { NoConnectionIcon } from "@/components/shared/icons";
import { Logo } from "@/components/shared/logo";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "You're offline" };

// Static on purpose: the service worker caches this page at install and shows
// it whenever a page can't load. No data, no client JavaScript needed.
export const dynamic = "force-static";

export default function OfflinePage() {
    return (
        <main className="flex flex-col items-center justify-center gap-6 bg-canvas px-6 py-12 text-center min-block-screen">
            <Logo href={false} decorative />
            <div className="flex flex-col items-center gap-3">
                <span
                    aria-hidden
                    className="flex items-center justify-center rounded-full border border-brand/20 bg-brand-soft text-brand-text block-14 inline-14"
                >
                    <NoConnectionIcon className="block-6 inline-6" />
                </span>
                <h1 className="h3 text-ink">You&apos;re offline</h1>
                <p className="body text-ink-muted max-inline-[32ch]">
                    Check your mobile data or Wi-Fi, then try again. Nothing you saved is lost.
                </p>
            </div>
            <a
                href={PWA_START_URL}
                className={cn(buttonVariants({ variant: "accent" }), "min-block-12")}
            >
                Try again
            </a>
        </main>
    );
}
