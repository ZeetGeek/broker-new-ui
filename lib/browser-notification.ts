"use client";

type BrowserNotice = {
    id: string;
    title?: string | null;
    body?: string | null;
    href?: string | null;
};

/**
 * System notification while the app is open, for devices without push. Phones
 * only allow this through the service worker: `new Notification()` throws on
 * Android Chrome and on installed iPhone apps.
 */
export async function showBrowserNotification(notice: BrowserNotice): Promise<void> {
    if (!("Notification" in window) || Notification.permission !== "granted") return;

    const title = notice.title?.trim() || "New notification";
    // Same tag as the push in public/sw.js, so the two never show twice.
    const options: NotificationOptions = {
        body: notice.body?.trim() || undefined,
        icon: "/pwa/icon-192.png",
        tag: notice.id,
        data: { href: notice.href },
    };

    try {
        const registration = await navigator.serviceWorker?.getRegistration("/");
        if (registration?.active) {
            await registration.showNotification(title, options);
            return;
        }
        const notification = new Notification(title, options);
        notification.onclick = () => {
            window.focus();
            notification.close();
            if (notice.href?.startsWith("/")) window.location.assign(notice.href);
        };
    } catch {
        // The bell and the in-app toast still show it.
    }
}
