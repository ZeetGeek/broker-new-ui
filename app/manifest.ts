import type { MetadataRoute } from "next";

import { PWA_BACKGROUND_COLOR, PWA_START_URL, PWA_THEME_COLOR } from "@/lib/pwa/config";

import { APP_NAME } from "@/config/index";

/** Web app manifest, served at /manifest.webmanifest and linked from every page by Next. */
export default function manifest(): MetadataRoute.Manifest {
    return {
        id: "/",
        name: APP_NAME,
        short_name: APP_NAME,
        description: "Your property listings, clients, visits and deals, in one app.",
        start_url: PWA_START_URL,
        scope: "/",
        display: "standalone",
        display_override: ["standalone", "minimal-ui"],
        orientation: "portrait",
        background_color: PWA_BACKGROUND_COLOR,
        theme_color: PWA_THEME_COLOR,
        categories: ["business", "productivity"],
        icons: [
            { src: "/pwa/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
            { src: "/pwa/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
            {
                src: "/pwa/icon-maskable-512.png",
                sizes: "512x512",
                type: "image/png",
                purpose: "maskable",
            },
        ],
        shortcuts: [
            {
                name: "Pipeline",
                url: "/broker/pipeline",
                icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }],
            },
            {
                name: "Visits",
                url: "/broker/visits",
                icons: [{ src: "/pwa/icon-192.png", sizes: "192x192" }],
            },
        ],
    };
}
