import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import assert from "node:assert/strict";
import test from "node:test";

import { HomeStructuredData } from "@/components/seo/home-structured-data";

import { APP_NAME } from "@/config";
import { PLAN_PRICES, TRIAL_DAYS } from "@/config/pricing";

import { pageMetadata } from "./metadata";
import { PUBLIC_PAGES, SITE_LANGUAGE, SOCIAL_IMAGE_SIZE } from "./public-pages";

const origin = "https://broker.example.com";
const landingTitle = `Real Estate CRM for Brokers, Built for Your Phone · ${APP_NAME}`;

test("landing copy never promises a free plan; it names the free trial", () => {
    const copy = `${PUBLIC_PAGES.home.title} ${PUBLIC_PAGES.home.description}`;
    assert.doesNotMatch(copy, /free plan|free (real estate )?crm|forever free/i);
    assert.match(PUBLIC_PAGES.home.description, new RegExp(`${TRIAL_DAYS} days free`));
});

test("published landing metadata uses the global positioning, brand and official origin", () => {
    const metadata = pageMetadata({ ...PUBLIC_PAGES.home, origin, indexable: true });
    assert.deepEqual(metadata.title, { absolute: landingTitle });
    assert.equal(metadata.alternates?.canonical, `${origin}/`);
    assert.deepEqual(metadata.robots, { index: true, follow: true });
    assert.equal(metadata.openGraph?.url, `${origin}/`);
    assert.equal(metadata.openGraph?.title, landingTitle);
    assert.equal(metadata.openGraph?.siteName, APP_NAME);
    assert.equal(metadata.openGraph?.locale, undefined);
    assert.ok(metadata.twitter && "card" in metadata.twitter);
    assert.equal(metadata.twitter.card, "summary_large_image");
    assert.deepEqual(metadata.openGraph?.images, [
        {
            url: `${origin}/social-card`,
            alt: `${APP_NAME} · Real estate CRM for brokers`,
            ...SOCIAL_IMAGE_SIZE,
        },
    ]);
});

test("protected deployments omit discovery metadata and shared pages stay noindex", () => {
    const protectedHome = pageMetadata({ ...PUBLIC_PAGES.home, origin: null, indexable: true });
    assert.deepEqual(protectedHome.title, { absolute: landingTitle });
    assert.deepEqual(protectedHome.robots, { index: false, follow: false });
    assert.equal(protectedHome.alternates, undefined);
    assert.equal(protectedHome.openGraph, undefined);
    assert.equal(protectedHome.twitter, undefined);

    const share = pageMetadata({
        origin,
        path: "/property/example",
        title: "Shared apartment",
        description: "For sale in Pune",
    });
    assert.deepEqual(share.robots, { index: false, follow: false });
    assert.equal(share.alternates, undefined);
    assert.equal(share.openGraph?.url, `${origin}/property/example`);
});

test("next-seo serializes one linked graph with the product and the page's questions", () => {
    const faqs = [{ q: "Is it free?", a: "Yes." }];
    const html = renderToStaticMarkup(createElement(HomeStructuredData, { origin, faqs }));
    const scripts = [
        ...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/g),
    ];
    assert.equal(scripts.length, 1);
    const graph = JSON.parse(scripts[0][1]);
    assert.equal(graph["@context"], "https://schema.org");
    const byType = Object.fromEntries(
        graph["@graph"].map((node: { "@type": string }) => [node["@type"], node]),
    );
    assert.deepEqual(Object.keys(byType), [
        "Organization",
        "WebSite",
        "WebPage",
        "SoftwareApplication",
        "FAQPage",
    ]);
    const { Organization, WebSite, WebPage, SoftwareApplication, FAQPage } = byType;
    assert.equal(Organization["@id"], `${origin}/#organization`);
    assert.equal(Organization.logo, `${origin}/logo/ogently-apple-touch.png`);
    assert.equal(WebSite["@id"], `${origin}/#website`);
    assert.equal(WebSite.name, APP_NAME);
    assert.equal(WebSite.inLanguage, "en");
    assert.deepEqual(WebSite.publisher, { "@id": Organization["@id"] });
    assert.equal(WebPage["@id"], `${origin}/#webpage`);
    assert.equal(WebPage.inLanguage, SITE_LANGUAGE);
    assert.deepEqual(WebPage.isPartOf, { "@id": WebSite["@id"] });
    assert.deepEqual(WebPage.about, { "@id": SoftwareApplication["@id"] });
    assert.deepEqual(
        SoftwareApplication.offers.map((offer: { name: string; price: string }) => [
            offer.name,
            offer.price,
        ]),
        [
            ["Broker", String(PLAN_PRICES.INR.standard)],
            ["Broker", String(PLAN_PRICES.USD.standard)],
        ],
    );
    assert.equal(SoftwareApplication.aggregateRating, undefined);
    assert.deepEqual(FAQPage.mainEntity, [
        {
            "@type": "Question",
            name: "Is it free?",
            acceptedAnswer: { "@type": "Answer", text: "Yes." },
        },
    ]);
});
