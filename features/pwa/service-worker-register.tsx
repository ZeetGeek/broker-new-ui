"use client";

import { useEffect } from "react";

import { registerServiceWorker, SW_ENABLED } from "@/lib/pwa/service-worker";

export function ServiceWorkerRegister() {
    useEffect(() => {
        if (!SW_ENABLED || !("serviceWorker" in navigator)) return;
        const register = () => {
            registerServiceWorker().catch(() => {
                // Install still works without it; nothing for the user to do.
            });
        };
        if (document.readyState === "complete") register();
        else window.addEventListener("load", register, { once: true });
        return () => window.removeEventListener("load", register);
    }, []);

    return null;
}
