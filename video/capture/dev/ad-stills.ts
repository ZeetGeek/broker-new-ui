import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

import { chromium } from "playwright";

import { ACCOUNTS, ROOT } from "../lib/config.ts";

/**
 * Phone screens for the ads: node capture/dev/ad-stills.ts [route ...]
 * Read-only: visits pages in the English (US) demo account and screenshots them (390×844 @3x,
 * full page) into public/stills/en/ads/. Writes nothing to the account.
 */
const ROUTES = process.argv.slice(2).length
    ? process.argv.slice(2)
    : ["contacts", "my-listings", "pipeline", "tasks", "earnings"];

const out = resolve(ROOT, "public/stills/en/ads");
mkdirSync(out, { recursive: true });

const account = ACCOUNTS.en;
const browser = await chromium.launch();
const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: account.locale,
    timezoneId: account.timezoneId,
});
const page = await ctx.newPage();
await page.goto(`${account.url}/login`);
await page.getByRole("textbox", { name: "Email" }).fill(account.email);
await page.getByRole("textbox", { name: "Password" }).fill(account.password);
await page.getByRole("button", { name: "Sign in", exact: true }).click();
await page.waitForURL(/\/broker\//, { timeout: 30000 });

for (const route of ROUTES) {
    const path = route.startsWith("/") ? route : `/broker/${route}`;
    await page.goto(`${account.url}${path}`);
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(2500);
    const name = path.replace(/^\/broker\//, "").replace(/[/?=&]+/g, "-");
    // The bottom nav and the top header on their own, transparent around them, for the ad to lay
    // over a scrolling page.
    const chrome = await page.evaluate(() => {
        const found: string[] = [];
        for (const el of document.querySelectorAll<HTMLElement>("body *")) {
            const s = getComputedStyle(el);
            if (s.position !== "fixed" && s.position !== "sticky") continue;
            const r = el.getBoundingClientRect();
            if (r.width < 300 || r.height < 40 || r.height > 260) continue;
            if (r.bottom >= window.innerHeight - 2 && !document.querySelector("[data-ad-nav]")) {
                el.setAttribute("data-ad-nav", "");
                found.push("nav");
            } else if (r.top <= 1 && !document.querySelector("[data-ad-header]")) {
                el.setAttribute("data-ad-header", "");
                found.push("header");
            }
        }
        return found;
    });
    for (const part of chrome)
        await page
            .locator(`[data-ad-${part}]`)
            .screenshot({ path: resolve(out, `${name}-${part}.png`), omitBackground: true });
    // Full page without fixed chrome (bottom nav, floating buttons): the ad lays that back on top
    // from the viewport shot, so a scroll inside the phone doesn't show a second nav mid-page.
    await page.evaluate(() => {
        for (const el of document.querySelectorAll<HTMLElement>("body *")) {
            const s = getComputedStyle(el);
            if (s.position === "fixed" && parseFloat(s.top) > 100) el.style.display = "none";
            if (s.position === "fixed" || s.position === "sticky") {
                const r = el.getBoundingClientRect();
                if (r.top > 100) el.style.display = "none";
            }
        }
    });
    await page.screenshot({ path: resolve(out, `${name}-full.png`), fullPage: true });
    console.log(`${name}  ${page.url()}`);
}
await browser.close();
