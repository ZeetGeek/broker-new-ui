import assert from "node:assert/strict";
import test from "node:test";

import { buildRobots, buildSitemap } from "./discovery";
import { getSeoConfig, isIndexablePage, isProductionRequest, type SeoEnvironment } from "./policy";

const origin = "https://broker.example.com";
const production: SeoEnvironment = {
    APP_ENV: "production",
    NODE_ENV: "production",
    NEXT_PUBLIC_SITE_URL: origin,
    SEO_PRODUCTION_URL: origin,
    SEO_ALLOW_INDEXING: "true",
};

test("publication requires explicit production configuration and the exact HTTPS request origin", () => {
    const config = getSeoConfig(production);
    assert.equal(config.productionOrigin, origin);
    assert.equal(isProductionRequest(config, "broker.example.com", "https"), true);
    assert.equal(isProductionRequest(config, "BROKER.EXAMPLE.COM", "https"), true);

    for (const host of [
        null,
        "",
        "www.broker.example.com",
        "preview.example.com",
        "broker.example.com:443",
        "broker.example.com, other.com",
    ]) {
        assert.equal(isProductionRequest(config, host, "https"), false);
    }
    for (const protocol of [null, "http", "https,http"]) {
        assert.equal(isProductionRequest(config, "broker.example.com", protocol), false);
    }
});

test("missing, malformed, preview, and staging settings fail closed", () => {
    const unsafe: Partial<SeoEnvironment>[] = [
        { APP_ENV: undefined },
        { APP_ENV: "prod" },
        { APP_ENV: "local" },
        { APP_ENV: "development" },
        { APP_ENV: "staging" },
        { APP_ENV: "preview" },
        { NODE_ENV: "development" },
        { SEO_ALLOW_INDEXING: undefined },
        { SEO_ALLOW_INDEXING: "TRUE" },
        { SEO_ALLOW_INDEXING: "false" },
        { SEO_PRODUCTION_URL: undefined },
        { NEXT_PUBLIC_SITE_URL: undefined },
        { NEXT_PUBLIC_SITE_URL: "https://other.example.com" },
        { NEXT_PUBLIC_USE_MOCK_DATA: "true" },
        { VERCEL_ENV: "preview" },
        { VERCEL_TARGET_ENV: "staging" },
        { CONTEXT: "deploy-preview" },
        ...[
            "http://broker.example.com",
            "https://localhost",
            "https://127.0.0.1",
            "https://[::1]",
            "https://broker.example.com:8080",
            "https://broker.example.com:443",
            "https://broker.example.com/app",
            "https://broker.example.com/?ref=preview",
            "https://broker.example.com/#",
            "https://name:secret@broker.example.com",
            "https://staging-broker.example.com",
            "https://broker-preview.example.com",
            "https://broker.vercel.app",
            "https://broker.netlify.app",
            "https://broker.pages.dev",
        ].map((url) => ({ NEXT_PUBLIC_SITE_URL: url, SEO_PRODUCTION_URL: url })),
    ];

    assert.equal(getSeoConfig({}).productionOrigin, null);
    for (const overrides of unsafe) {
        assert.equal(
            getSeoConfig({ ...production, ...overrides }).productionOrigin,
            null,
            JSON.stringify(overrides),
        );
    }
});

test("only explicitly published pages are candidates for indexing", () => {
    for (const path of ["/", "/terms", "/privacy"]) {
        assert.equal(isIndexablePage(path), true, path);
    }
    for (const path of [
        "/login",
        "/register",
        "/auth/callback",
        "/broker/dashboard",
        "/owner/properties",
        "/design-system",
        "/property/example",
        "/api",
        "/sitemap.xml",
        "/missing",
    ]) {
        assert.equal(isIndexablePage(path), false, path);
    }
});

test("the robots and sitemap payloads advertise only approved production URLs", () => {
    const { productionOrigin } = getSeoConfig(production);
    assert.deepEqual(buildRobots(productionOrigin), {
        rules: { userAgent: "*", allow: "/", disallow: "/api/" },
        sitemap: `${origin}/sitemap.xml`,
    });
    assert.deepEqual(buildSitemap(productionOrigin), [
        { url: `${origin}/` },
        { url: `${origin}/terms` },
        { url: `${origin}/privacy` },
    ]);

    const protectedOrigin = getSeoConfig({ ...production, APP_ENV: "preview" }).productionOrigin;
    assert.deepEqual(buildRobots(protectedOrigin), { rules: { userAgent: "*", allow: "/" } });
    assert.deepEqual(buildSitemap(protectedOrigin), []);
});
