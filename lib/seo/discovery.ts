import type { MetadataRoute } from "next";

import { PUBLIC_PAGES, SITEMAP_PATH } from "./public-pages";

export function buildRobots(origin: string | null): MetadataRoute.Robots {
    // Crawlers must be able to read noindex on a publicly accessible deployment.
    if (!origin) return { rules: { userAgent: "*", allow: "/" } };

    return {
        rules: { userAgent: "*", allow: "/", disallow: "/api/" },
        sitemap: new URL(SITEMAP_PATH, origin).href,
    };
}

export function buildSitemap(origin: string | null): MetadataRoute.Sitemap {
    if (!origin) return [];

    return Object.values(PUBLIC_PAGES).map(({ path }) => ({ url: new URL(path, origin).href }));
}
