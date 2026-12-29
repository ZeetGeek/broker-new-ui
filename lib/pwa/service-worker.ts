/**
 * /sw.js runs in production builds only, so hot reload never fights a cached
 * bundle; set NEXT_PUBLIC_ENABLE_SW=true to test it locally.
 */
export const SW_ENABLED =
    process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_SW === "true";

export function registerServiceWorker(): Promise<ServiceWorkerRegistration> {
    return navigator.serviceWorker.register("/sw.js", { scope: "/" });
}
