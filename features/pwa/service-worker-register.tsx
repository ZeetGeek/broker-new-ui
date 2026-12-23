"use client";

import { useEffect } from "react";

/**
 * Registers /sw.js in production builds. Off in `next dev` so hot reload never
 * fights a cached bundle; set NEXT_PUBLIC_ENABLE_SW=true to test it locally.
 */
const SW_ENABLED =
    process.env.NODE_ENV === "production" || process.env.NEXT_PUBLIC_ENABLE_SW === "true";

export function ServiceWorkerRegister() {
    useEffect(() => {
        if (!SW_ENABLED || !("serviceWorker" in navigator)) return;
        const register = () => {
            navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
                // Install still works without it; nothing for the user to do.
            });
        };
        if (document.readyState === "complete") register();
        else window.addEventListener("load", register, { once: true });
        return () => window.removeEventListener("load", register);
    }, []);

    return null;
}
