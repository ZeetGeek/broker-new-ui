import { JsonLdScript } from "next-seo";

import { PUBLIC_PAGES, SITE_LANGUAGE } from "@/lib/seo/public-pages";

import { APP_NAME } from "@/config";

export function HomeStructuredData({ origin }: { origin: string }) {
    const url = new URL(PUBLIC_PAGES.home.path, origin).href;
    const websiteId = `${url}#website`;

    return (
        <JsonLdScript
            scriptKey="home-structured-data"
            data={{
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "WebSite",
                        "@id": websiteId,
                        url,
                        name: APP_NAME.replace(/[<>]/g, ""),
                        inLanguage: SITE_LANGUAGE,
                    },
                    {
                        "@type": "WebPage",
                        "@id": `${url}#webpage`,
                        url,
                        name: PUBLIC_PAGES.home.title,
                        description: PUBLIC_PAGES.home.description,
                        isPartOf: { "@id": websiteId },
                        inLanguage: SITE_LANGUAGE,
                    },
                ],
            }}
        />
    );
}
