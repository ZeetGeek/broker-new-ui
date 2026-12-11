import { type NextRequest, NextResponse } from "next/server";

import {
    getSeoConfig,
    isIndexablePage,
    isProductionRequest,
    NO_INDEX_HEADER,
} from "@/lib/seo/policy";
import { SITEMAP_PATH } from "@/lib/seo/public-pages";

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const production = isProductionRequest(
        getSeoConfig(),
        request.headers.get("host"),
        request.headers.get("x-forwarded-proto"),
    );
    const isSitemap = pathname === SITEMAP_PATH || pathname.startsWith("/sitemap/");
    if (isSitemap && !production) {
        return new NextResponse(null, {
            status: 404,
            headers: { "X-Robots-Tag": NO_INDEX_HEADER, "Cache-Control": "no-store" },
        });
    }

    const response = NextResponse.next();
    const isDiscoveryRoute = pathname === "/robots.txt" || isSitemap;
    if (!production || (!isDiscoveryRoute && !isIndexablePage(pathname))) {
        response.headers.set("X-Robots-Tag", NO_INDEX_HEADER);
    }
    return response;
}

export const config = {
    matcher: ["/((?!_next/static/).*)"],
};
