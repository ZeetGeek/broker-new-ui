import type { NextConfig } from "next";

import { getSeoConfig, NO_INDEX_HEADER } from "./lib/seo/policy";

const nextConfig: NextConfig = {
    devIndicators: false,
    async headers() {
        const { productionOrigin } = getSeoConfig();
        const host =
            productionOrigin &&
            new URL(productionOrigin).host.replace(/[a-z.]/g, (character) =>
                character === "." ? "\\." : `[${character}${character.toUpperCase()}]`,
            );
        const restricted = {
            source: "/:path*",
            headers: [{ key: "X-Robots-Tag", value: NO_INDEX_HEADER }],
        };

        // Next applies config headers before its built-in redirects and static files.
        return [
            ...(host
                ? [
                      {
                          ...restricted,
                          missing: [{ type: "header" as const, key: "host", value: host }],
                      },
                      {
                          ...restricted,
                          missing: [
                              { type: "header" as const, key: "x-forwarded-proto", value: "https" },
                          ],
                      },
                  ]
                : [restricted]),
            { ...restricted, source: "/broker/your-listings/:path*" },
            // The service worker must never be cached, or updates stall for days.
            {
                source: "/sw.js",
                headers: [
                    { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
                    { key: "Content-Type", value: "application/javascript; charset=utf-8" },
                ],
            },
        ];
    },
    async redirects() {
        return [
            {
                source: "/broker/your-listings/:path*",
                destination: "/broker/my-listings/:path*",
                permanent: true,
            },
        ];
    },
    turbopack: {
        root: __dirname,
    },
    images: {
        formats: ["image/avif", "image/webp"],
        qualities: [60, 75, 80, 85, 90],
        deviceSizes: [360, 480, 640, 750, 828, 1080, 1152, 1200, 1440, 1920, 2304, 2560, 3840],
        imageSizes: [32, 40, 48, 64, 72, 88, 96, 120, 144, 180, 240, 320],
        minimumCacheTTL: 86_400,
        maximumRedirects: 2,
        contentDispositionType: "attachment",
        contentSecurityPolicy: "script-src 'none'; frame-src 'none'; sandbox;",
        remotePatterns: [
            {
                protocol: "https",
                hostname: "images.unsplash.com",
            },
            {
                protocol: "https",
                hostname: "lh3.googleusercontent.com",
            },
            {
                protocol: "https",
                hostname: "**.r2.dev",
            },
            // R2 bucket's custom domain (the backend's R2_PUBLIC_URL). The
            // r2.dev entry stays for photos saved before the switch.
            {
                protocol: "https",
                hostname: "assets-staging.ogently.com",
            },
            { protocol: "https", hostname: "assets.ogently.com", pathname: "/**" },
            ...(process.env.NODE_ENV === "production"
                ? []
                : ([
                      { protocol: "https", hostname: "localhost" },
                      { protocol: "http", hostname: "localhost" },
                  ] as const)),
        ],
    },
};

export default nextConfig;
