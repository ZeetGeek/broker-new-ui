import { JsonLdScript } from "next-seo";

import {
    LOGO_IMAGE_PATH,
    PUBLIC_PAGES,
    SITE_LANGUAGE,
    SOCIAL_IMAGE_PATH,
} from "@/lib/seo/public-pages";

import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";
import { PLAN_PRICES, TRIAL_DAYS } from "@/config/pricing";

type HomeStructuredDataProps = {
    origin: string;
    /** The questions shown on the page, word for word. Search engines reject answers the page does not show. */
    faqs: { q: string; a: string }[];
};

/**
 * One linked graph for the homepage: who makes it (Organization), the site, the page,
 * the product (a web app with one paid plan and a free trial), and the page's questions. Every value is either shown
 * on the page or a plain fact about the product; nothing here is invented.
 */
export function HomeStructuredData({ origin, faqs }: HomeStructuredDataProps) {
    const url = new URL(PUBLIC_PAGES.home.path, origin).href;
    const name = APP_NAME.replace(/[<>]/g, "");
    const id = {
        organization: `${url}#organization`,
        website: `${url}#website`,
        webpage: `${url}#webpage`,
        software: `${url}#software`,
        faq: `${url}#faq`,
    };

    return (
        <JsonLdScript
            scriptKey="home-structured-data"
            data={{
                "@context": "https://schema.org",
                "@graph": [
                    {
                        "@type": "Organization",
                        "@id": id.organization,
                        name,
                        url,
                        logo: new URL(LOGO_IMAGE_PATH, origin).href,
                        email: SUPPORT_EMAIL,
                        contactPoint: {
                            "@type": "ContactPoint",
                            contactType: "customer support",
                            email: SUPPORT_EMAIL,
                        },
                    },
                    {
                        "@type": "WebSite",
                        "@id": id.website,
                        url,
                        name,
                        inLanguage: SITE_LANGUAGE,
                        publisher: { "@id": id.organization },
                    },
                    {
                        "@type": "WebPage",
                        "@id": id.webpage,
                        url,
                        name: PUBLIC_PAGES.home.title,
                        description: PUBLIC_PAGES.home.description,
                        isPartOf: { "@id": id.website },
                        about: { "@id": id.software },
                        primaryImageOfPage: new URL(SOCIAL_IMAGE_PATH, origin).href,
                        inLanguage: SITE_LANGUAGE,
                    },
                    {
                        "@type": "SoftwareApplication",
                        "@id": id.software,
                        name,
                        url,
                        description: PUBLIC_PAGES.home.description,
                        applicationCategory: "BusinessApplication",
                        applicationSubCategory: "Real estate CRM",
                        // A web app: it runs in the browser on these systems. There is no native app yet.
                        operatingSystem: "Web browser (Android, iOS, Windows, macOS)",
                        image: new URL(SOCIAL_IMAGE_PATH, origin).href,
                        inLanguage: SITE_LANGUAGE,
                        offers: (["INR", "USD"] as const).map((priceCurrency) => ({
                            "@type": "Offer",
                            name: "Broker",
                            description: `Unlimited listings and clients. Free for the first ${TRIAL_DAYS} days for new accounts.`,
                            price: String(PLAN_PRICES[priceCurrency].standard),
                            priceCurrency,
                            priceSpecification: {
                                "@type": "UnitPriceSpecification",
                                price: String(PLAN_PRICES[priceCurrency].standard),
                                priceCurrency,
                                unitText: "MONTH",
                                billingDuration: "P1M",
                            },
                        })),
                        publisher: { "@id": id.organization },
                        featureList: [
                            "Property listings with shareable links",
                            "Client and owner contact cards",
                            "Viewing scheduling with reminders",
                            "Deal pipeline by stage",
                            "Tasks written in plain words",
                            "Commission estimates",
                        ],
                    },
                    {
                        "@type": "FAQPage",
                        "@id": id.faq,
                        isPartOf: { "@id": id.webpage },
                        inLanguage: SITE_LANGUAGE,
                        mainEntity: faqs.map(({ q, a }) => ({
                            "@type": "Question",
                            name: q,
                            acceptedAnswer: { "@type": "Answer", text: a },
                        })),
                    },
                ],
            }}
        />
    );
}
