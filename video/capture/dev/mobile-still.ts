import { chromium } from "playwright";
import { ACCOUNTS, ROOT } from "../lib/config.ts";
import { resolve } from "node:path";

/** Phone stills for the end scene: node capture/dev/mobile-still.ts [en|hi] → public/stills/<lang>/ */
const lang = (process.argv[2] ?? "en") as keyof typeof ACCOUNTS;
const browser = await chromium.launch();
const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
    locale: lang === "hi" ? "en-IN" : "en-US",
    timezoneId: "Asia/Kolkata",
    storageState: resolve(ROOT, `capture/.auth/${lang}.json`),
});
const page = await ctx.newPage();
await page.goto("https://ogently.com/login");
await page.getByRole("textbox", { name: "Email" }).fill(ACCOUNTS[lang].email);
await page.getByRole("textbox", { name: "Password" }).fill(ACCOUNTS[lang].password);
await page.getByRole("button", { name: "Sign in", exact: true }).click();
await page.waitForURL(/\/broker\//, { timeout: 30000 });
await page.goto("https://ogently.com/broker/pipeline");
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(3000);
await page.screenshot({ path: resolve(ROOT, `public/stills/${lang}/pipeline-mobile.png`) });
await page.goto("https://ogently.com/broker/dashboard");
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(3000);
await page.screenshot({ path: resolve(ROOT, `public/stills/${lang}/dashboard-mobile.png`) });
console.log(page.url());
await browser.close();
