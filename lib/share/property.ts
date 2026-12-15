import { APP_NAME, SITE_URL } from "@/config";

export type PropertyShareInput = {
    id: string;
    title: string;
    locality: string;
    city: string;
    priceLabel: string;
    /** Optional cover photo for the share preview card. */
    imageSrc?: string | null;
    /** e.g. "2 BHK" / "Shop" config line from the listing. */
    configLabel?: string;
    propertyTypeLabel?: string;
    areaSqft?: number;
    bhk?: number;
    /** Whether the shared price is rent or sale. */
    listingKind?: "sale" | "rent";
};

/** Instagram has no web share URL; Direct is where a pasted link goes. */
export const INSTAGRAM_DIRECT_URL = "https://www.instagram.com/direct/inbox/";

/**
 * Whether an origin only works on the machine that built it: localhost,
 * loopback, `0.0.0.0`, or a bare container name like `http://web:3000`.
 * Nobody you send such a link to can open it.
 */
export function isMachineLocalOrigin(origin: string): boolean {
    let host: string;
    try {
        host = new URL(origin).hostname.toLowerCase();
    } catch {
        return true;
    }
    return (
        host === "localhost" ||
        host.endsWith(".localhost") ||
        host === "0.0.0.0" ||
        host === "[::1]" ||
        /^127\./.test(host) ||
        !host.includes(".")
    );
}

/**
 * Origin for shared links. `SITE_URL` is the canonical answer, but it is
 * compiled in at build time, and a build made without it (or with a local
 * value) bakes in localhost — a link nobody else can open. In the browser, the
 * page's own origin is the better answer then (a preview deploy, or a phone
 * testing over the LAN).
 */
function shareOrigin(): string {
    if (isMachineLocalOrigin(SITE_URL) && typeof window !== "undefined") {
        return window.location.origin;
    }
    return SITE_URL;
}

/** Public listing URL brokers can share with contacts. */
export function buildPropertyShareUrl(propertyId: string): string {
    return `${shareOrigin()}/property/${encodeURIComponent(propertyId)}`;
}

export function buildPropertyShareText(input: PropertyShareInput): string {
    const title = input.title.trim();
    const placeParts = [input.locality, input.city]
        .map((part) => part?.trim() ?? "")
        .filter(Boolean);
    // Most titles already end "in Locality, City"; only add the place when it is missing.
    const titleNamesPlace = placeParts.some((part) =>
        title.toLowerCase().includes(part.toLowerCase()),
    );
    const parts = [
        title,
        titleNamesPlace ? "" : placeParts.join(", "),
        input.priceLabel.trim(),
    ].filter(Boolean);
    return `${parts.join(" · ")} — view on ${APP_NAME}`;
}

export function buildWhatsAppShareUrl(url: string, text: string): string {
    return `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`;
}

export function buildTelegramShareUrl(url: string, text: string): string {
    return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function buildFacebookShareUrl(url: string): string {
    return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
}

export function buildMessengerShareUrl(url: string): string {
    // Facebook's public share dialog app id — required by the send dialog.
    const appId = "966242223397117";
    return `https://www.facebook.com/dialog/send?link=${encodeURIComponent(url)}&redirect_uri=${encodeURIComponent(url)}&app_id=${appId}`;
}

export function buildXShareUrl(url: string, text: string): string {
    return `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function buildSlackShareUrl(url: string, text: string): string {
    return `https://slack.com/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function buildLinkedInShareUrl(url: string): string {
    return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`;
}

export function buildEmailShareUrl(url: string, text: string): string {
    const subject = encodeURIComponent(`Property listing — ${APP_NAME}`);
    const body = encodeURIComponent(`${text}\n\n${url}`);
    return `mailto:?subject=${subject}&body=${body}`;
}
