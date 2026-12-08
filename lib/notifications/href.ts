/**
 * Older visit notifications link to `/broker/visits/<id>` and
 * `/owner/visits/<id>`, which are not pages. Send them where the visit opens.
 */
export function notificationHref(href: string | null): string | null {
    if (!href) return href;
    const broker = /^\/broker\/visits\/([^/?#]+)\/?$/.exec(href);
    if (broker) return `/broker/visits?visit=${encodeURIComponent(broker[1])}`;
    if (/^\/owner\/visits\/[^/?#]+\/?$/.test(href)) return "/owner/visits?tab=scheduled";
    return href;
}
