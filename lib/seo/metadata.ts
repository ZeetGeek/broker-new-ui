import type { Metadata } from "next";

import { APP_NAME } from "@/config";

import { INDEX_ROBOTS, NO_INDEX_ROBOTS } from "./policy";
import { SOCIAL_IMAGE_HEADLINE, SOCIAL_IMAGE_PATH, SOCIAL_IMAGE_SIZE } from "./public-pages";

export function pageMetadata({
    origin,
    path,
    title,
    description,
    indexable = false,
}: {
    origin: string | null;
    path: `/${string}`;
    title: string;
    description: string;
    indexable?: boolean;
}): Metadata {
    const canonical = origin && new URL(path, origin).href;
    const robots = canonical && indexable ? INDEX_ROBOTS : NO_INDEX_ROBOTS;
    const brandedTitle = `${title} · ${APP_NAME}`;
    const metadata: Metadata = { title: { absolute: brandedTitle }, description, robots };
    if (!canonical || !origin) return metadata;

    const image = {
        url: new URL(SOCIAL_IMAGE_PATH, origin).href,
        alt: `${APP_NAME} · ${SOCIAL_IMAGE_HEADLINE.join(" ")}`,
        ...SOCIAL_IMAGE_SIZE,
    };
    return {
        ...metadata,
        ...(indexable ? { alternates: { canonical } } : {}),
        openGraph: {
            type: "website",
            url: canonical,
            title: brandedTitle,
            description,
            siteName: APP_NAME,
            images: [image],
        },
        twitter: { card: "summary_large_image", title: brandedTitle, description, images: [image] },
    };
}
