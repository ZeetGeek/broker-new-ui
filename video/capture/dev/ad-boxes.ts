import { chromium } from "playwright";

import { ACCOUNTS } from "../lib/config.ts";

/**
 * Read-only: prints page coordinates (CSS px at 390 wide) of the elements the ads tap or zoom on,
 * so the ad's tap rings land on the real buttons. node capture/dev/ad-boxes.ts
 */
const TARGETS: Record<string, string[]> = {
    contacts: ["Sarah Mitchell", "role=button:WhatsApp", "role=button:Call"],
    "my-listings": ["$865K", "Tom Alvarez", "role=button:Call owner"],
    tasks: ["Follow up with Sophia", "Send Sarah the floor plan"],
    earnings: ["$38,100", "Commission by month", "Money in your pipeline"],
    pipeline: ["role=button:WhatsApp", "Linda Brooks"],
};

const account = ACCOUNTS.en;
const browser = await chromium.launch();
const ctx = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 1,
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

for (const [route, targets] of Object.entries(TARGETS)) {
    await page.goto(`${account.url}/broker/${route}`);
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(2000);
    for (const target of targets) {
        const loc = target.startsWith("role=button:")
            ? page.getByRole("button", { name: target.slice(12), exact: true })
            : page.getByText(target, { exact: false });
        const all = await loc.all();
        const boxes = [];
        for (const l of all.slice(0, 4)) {
            const b = await l.boundingBox();
            if (b)
                boxes.push(
                    `(${Math.round(b.x)},${Math.round(b.y)} ${Math.round(b.width)}x${Math.round(b.height)})`,
                );
        }
        console.log(`${route.padEnd(12)} ${target.padEnd(28)} ${boxes.join(" ")}`);
    }
}
await browser.close();
