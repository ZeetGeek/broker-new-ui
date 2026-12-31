import { existsSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";

import { type Browser, type BrowserContext, chromium, type Page } from "playwright";

import { ACCOUNTS, DEVICE_SCALE, type Lang, ROOT, VIEWPORT } from "./config.ts";

export type Session = { browser: Browser; context: BrowserContext; page: Page; baseUrl: string };

const authFile = (lang: Lang) => resolve(ROOT, "capture", ".auth", `${lang}.json`);

/**
 * Open a headed Chromium signed in to the language's account.
 * Background-throttling flags stay on so frames keep flowing when the window is not focused.
 */
export async function openSession(
    lang: Lang,
    opts: { headed?: boolean; signedIn?: boolean } = {},
): Promise<Session> {
    const account = ACCOUNTS[lang];
    if (!account.email || !account.password)
        throw new Error(`Missing login for "${lang}" in video/.env`);

    const browser = await chromium.launch({
        headless: opts.headed === false,
        args: [
            "--disable-backgrounding-occluded-windows",
            "--disable-renderer-backgrounding",
            "--disable-background-timer-throttling",
            "--hide-scrollbars",
            `--window-size=${VIEWPORT.width + 16},${VIEWPORT.height + 120}`,
        ],
    });
    const stored = authFile(lang);
    const context = await browser.newContext({
        viewport: VIEWPORT,
        deviceScaleFactor: DEVICE_SCALE,
        locale: account.locale,
        timezoneId: account.timezoneId,
        storageState: opts.signedIn !== false && existsSync(stored) ? stored : undefined,
    });
    const page = await context.newPage();
    const session = { browser, context, page, baseUrl: account.url };
    if (opts.signedIn !== false) await ensureSignedIn(session, lang);
    return session;
}

async function ensureSignedIn(session: Session, lang: Lang): Promise<void> {
    const { page, context, baseUrl } = session;
    const account = ACCOUNTS[lang];
    await page.goto(`${baseUrl}/broker/dashboard`, { waitUntil: "domcontentloaded" });
    const portal = page.getByRole("navigation", { name: "Portal" });
    const email = page.getByRole("textbox", { name: "Email" });
    await portal.or(email).first().waitFor({ timeout: 30_000 });
    if (await portal.isVisible()) return;

    await page.getByRole("textbox", { name: "Email" }).fill(account.email);
    await page.getByRole("textbox", { name: "Password" }).fill(account.password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/broker\//, { timeout: 30_000 });

    const stored = authFile(lang);
    mkdirSync(dirname(stored), { recursive: true });
    await context.storageState({ path: stored });
}

export async function closeSession(session: Session): Promise<void> {
    await session.context.close();
    await session.browser.close();
}
