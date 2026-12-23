/*
 * Ogently service worker. Kept small on purpose.
 *
 * - Page navigations: network first. When the network fails, show /offline.
 * - Hashed build assets (/_next/static/*): cache first. Their URLs change on
 *   every deploy, so a cached copy is never stale.
 * - Everything else (API calls, user data, uploads, other origins): untouched.
 *   Client lists, contacts and representation state must never be cached.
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
