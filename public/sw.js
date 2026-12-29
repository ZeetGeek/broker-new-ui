/*
 * Ogently service worker. Kept small on purpose.
 *
 * - Page navigations: network first. When the network fails, show /offline.
 * - Hashed build assets (/_next/static/*): cache first. Their URLs change on
 *   every deploy, so a cached copy is never stale.
 * - Everything else (API calls, user data, uploads, other origins): untouched.
 *   Client lists, contacts and representation state must never be cached.
 *
 * - Push: shows the notification even with the app closed, and opens its page
 *   when tapped. The payload is written by the backend's PushService.
 *
 * Bump CACHE_VERSION to drop every old cache on the next activation.
 */
const CACHE_VERSION = "v1";
const SHELL_CACHE = `ogently-shell-${CACHE_VERSION}`;
const STATIC_CACHE = `ogently-static-${CACHE_VERSION}`;
const OFFLINE_URL = "/offline";

const PRECACHE = [OFFLINE_URL, "/pwa/icon-192.png", "/pwa/icon-512.png", "/logo/ogently-logo.svg"];

self.addEventListener("install", (event) => {
    event.waitUntil(
        caches
            .open(SHELL_CACHE)
            .then((cache) => cache.addAll(PRECACHE))
            .then(() => self.skipWaiting()),
    );
});

self.addEventListener("activate", (event) => {
    event.waitUntil(
        caches
            .keys()
            .then((keys) =>
                Promise.all(
                    keys
                        .filter((key) => key !== SHELL_CACHE && key !== STATIC_CACHE)
                        .map((key) => caches.delete(key)),
                ),
            )
            .then(() => self.clients.claim()),
    );
});

self.addEventListener("fetch", (event) => {
    const { request } = event;
    if (request.method !== "GET") return;

    const url = new URL(request.url);
    if (url.origin !== self.location.origin) return;

    if (request.mode === "navigate") {
        event.respondWith(
            fetch(request).catch(() =>
                caches.match(OFFLINE_URL).then((cached) => cached || Response.error()),
            ),
        );
        return;
    }

    if (url.pathname.startsWith("/_next/static/")) {
        event.respondWith(
            caches.open(STATIC_CACHE).then((cache) =>
                cache.match(request).then(
                    (cached) =>
                        cached ||
                        fetch(request).then((response) => {
                            if (response.ok) cache.put(request, response.clone());
                            return response;
                        }),
                ),
            ),
        );
    }
});

self.addEventListener("push", (event) => {
    let notice = {};
    try {
        notice = event.data?.json() ?? {};
    } catch {
        // Fall through to the generic text below.
    }
    // Always show something: Safari cancels the subscription after silent pushes.
    event.waitUntil(
        self.registration.showNotification(notice.title || "New notification", {
            body: notice.body || undefined,
            icon: "/pwa/icon-192.png",
            tag: notice.id,
            data: { href: notice.href },
        }),
    );
});

/** Only pages of this app; anything else opens the notifications list. */
function noticeUrl(href) {
    const fallback = new URL("/broker/notifications", self.location.origin);
    if (typeof href !== "string") return fallback.href;
    try {
        const url = new URL(href, self.location.origin);
        return url.origin === self.location.origin ? url.href : fallback.href;
    } catch {
        return fallback.href;
    }
}

self.addEventListener("notificationclick", (event) => {
    event.notification.close();
    const url = noticeUrl(event.notification.data?.href);
    event.waitUntil(
        (async () => {
            const windows = await self.clients.matchAll({ type: "window" });
            const open = windows.find((client) => client.focused) ?? windows[0];
            if (!open) return self.clients.openWindow(url);
            try {
                await open.focus();
                await open.navigate(url);
            } catch {
                await self.clients.openWindow(url);
            }
        })(),
    );
});
