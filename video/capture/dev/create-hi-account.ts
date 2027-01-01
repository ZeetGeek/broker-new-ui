/**
 * Create the Hindi video's demo account on ogently.com with a temporary Guerrilla Mail inbox:
 *   node capture/dev/create-hi-account.ts
 *
 * Signs up (country India), reads the verification email from the inbox, verifies, signs in,
 * saves the session to capture/.auth/hi.json and the login to video/.env (CAPTURE_HI_*).
 * The inbox is disposable: password reset will not work for this account later.
 */
import { appendFileSync, mkdirSync, readFileSync } from "node:fs";
import { randomBytes, randomInt } from "node:crypto";
import { resolve } from "node:path";
import { chromium } from "playwright";

const ROOT = resolve(import.meta.dirname, "../..");
const SITE = "https://ogently.com";

const env = readFileSync(resolve(ROOT, ".env"), "utf8");
if (/^CAPTURE_HI_EMAIL=.+/m.test(env))
    throw new Error("CAPTURE_HI_EMAIL is already set in video/.env");

const json = async (res: Response) => {
    if (!res.ok) throw new Error(`${res.url} → ${res.status} ${await res.text()}`);
    return res.json();
};

// Password that meets any usual rule: upper, lower, digit, symbol, 18 chars.
const pick = (set: string) => set[randomInt(set.length)];
const password =
    pick("ABCDEFGHJKLMNPQRSTUVWXYZ") +
    pick("abcdefghijkmnopqrstuvwxyz") +
    pick("23456789") +
    pick("!@#$%*") +
    randomBytes(14).toString("base64url").replace(/[-_]/g, "x");

// 1. Temporary inbox (Guerrilla Mail; mail.tm had no domains available).
const GM = "https://api.guerrillamail.com/ajax.php";
const gm = async (params: Record<string, string>) =>
    json(await fetch(`${GM}?${new URLSearchParams(params)}`));
let { sid_token: sid } = await gm({ f: "get_email_address", lang: "en" });
const user = `ogently.hindi.${randomBytes(3).toString("hex")}`;
const set = await gm({ f: "set_email_user", email_user: user, lang: "en", sid_token: sid });
sid = set.sid_token ?? sid;
const email = (set.email_addr as string).replace(/@.*/, "@sharklasers.com");
console.log("inbox ready");

// 2. Sign up.
const browser = await chromium.launch();
const context = await browser.newContext({
    viewport: { width: 1440, height: 810 },
    locale: "en-IN",
    timezoneId: "Asia/Kolkata",
});
const page = await context.newPage();
try {
    await page.goto(`${SITE}/register`);
    await page.getByRole("heading", { name: "Create an account" }).waitFor({ timeout: 30_000 });
    const country = page.getByRole("combobox", { name: "Country" });
    const current =
        (await country.inputValue().catch(() => "")) || ((await country.textContent()) ?? "");
    if (!/India/.test(current)) {
        await country.click();
        await page.keyboard.press("Control+A");
        await page.keyboard.type("India");
        await page
            .getByRole("option", { name: /(^|\s)India$/ })
            .first()
            .click();
    }
    const chosen = await country.inputValue().catch(() => "");
    console.log("country:", chosen);
    if (!/(^|\s)India$/.test(chosen.trim())) throw new Error(`Country is "${chosen}", not India`);
    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("heading", { name: "Sign up", level: 1 }).waitFor();
    await page.getByRole("textbox", { name: "Email" }).fill(email);
    await page.getByRole("textbox", { name: "Password", exact: true }).fill(password);
    await page.getByRole("textbox", { name: /Confirm password/ }).fill(password);
    await page.getByRole("button", { name: "Sign up", exact: true }).click();
    await page
        .getByText(/Check your email/i)
        .first()
        .waitFor({ timeout: 30_000 });
    // Saved now, so the login is never lost if a later step fails.
    appendFileSync(
        resolve(ROOT, ".env"),
        `\nCAPTURE_HI_EMAIL=${email}\nCAPTURE_HI_PASSWORD=${password}\n`,
    );
    console.log("signed up (login saved to video/.env), waiting for the verification email");

    // 3. Verification email → link.
    let link: string | null = null;
    for (let i = 0; i < 60 && !link; i++) {
        await new Promise((r) => setTimeout(r, 5000));
        const list = await gm({ f: "check_email", seq: "0", sid_token: sid });
        const msg = (list.list as { mail_id: string; mail_from: string }[]).find(
            (m) => !/guerrilla/i.test(m.mail_from),
        );
        if (!msg) continue;
        const full = await gm({ f: "fetch_email", email_id: msg.mail_id, sid_token: sid });
        link =
            (full.mail_body as string)
                .match(/https?:\/\/[^\s"'<>]*verify[^\s"'<>]*/i)?.[0]
                ?.replace(/&amp;/g, "&") ?? null;
    }
    if (!link) throw new Error("No verification email arrived within 5 minutes");
    await page.goto(link);
    await page.waitForLoadState("networkidle").catch(() => {});
    console.log("verified");

    // 4. Sign in, save the session.
    await page.goto(`${SITE}/login`);
    await page.getByRole("textbox", { name: "Email" }).fill(email);
    await page.getByRole("textbox", { name: "Password" }).fill(password);
    await page.getByRole("button", { name: "Sign in", exact: true }).click();
    await page.waitForURL(/\/broker\//, { timeout: 30_000 });
    mkdirSync(resolve(ROOT, "capture/.auth"), { recursive: true });
    await context.storageState({ path: resolve(ROOT, "capture/.auth/hi.json") });
    console.log("signed in at", page.url());
} catch (error) {
    await page
        .screenshot({ path: resolve(ROOT, "capture/dev/out/create-hi-account-fail.png") })
        .catch(() => {});
    throw error;
} finally {
    await browser.close();
}
