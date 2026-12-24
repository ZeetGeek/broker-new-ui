import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import assert from "node:assert/strict";
import test from "node:test";

import { HomeStructuredData } from "@/components/seo/home-structured-data";

import { APP_NAME } from "@/config";

import { pageMetadata } from "./metadata";
import { PUBLIC_PAGES, SITE_LANGUAGE, SOCIAL_IMAGE_SIZE } from "./public-pages";

const origin = "https://broker.example.com";
const landingTitle = `Real Estate CRM for Agents and Brokers · ${APP_NAME}`;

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

test("next-seo serializes one linked website and webpage graph", () => {
    const html = renderToStaticMarkup(createElement(HomeStructuredData, { origin }));
    const scripts = [
        ...html.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/g),
    ];
    assert.equal(scripts.length, 1);
    const graph = JSON.parse(scripts[0][1]);
    assert.equal(graph["@context"], "https://schema.org");
    assert.equal(graph["@graph"].length, 2);
    const [website, webpage] = graph["@graph"];
    assert.equal(website["@type"], "WebSite");
    assert.equal(website["@id"], `${origin}/#website`);
    assert.equal(website.name, APP_NAME);
    assert.equal(website.inLanguage, "en");
    assert.equal(webpage["@type"], "WebPage");
    assert.equal(webpage["@id"], `${origin}/#webpage`);
    assert.equal(webpage.inLanguage, SITE_LANGUAGE);
    assert.deepEqual(webpage.isPartOf, { "@id": website["@id"] });
});
