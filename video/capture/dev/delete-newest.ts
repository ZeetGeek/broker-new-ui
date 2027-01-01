/** Delete the newest published listing in a language's account: node capture/dev/delete-newest.ts hi "Andheri West" */
import { closeSession, openSession } from "../lib/browser.ts";
import type { Lang } from "../lib/config.ts";
const [lang = "hi", expect = ""] = process.argv.slice(2);
const s = await openSession(lang as Lang, { headed: false });
const page = s.page;
try {
    await page.goto(`${s.baseUrl}/broker/my-listings?status=published&sort=newest`);
    await page.getByRole("navigation", { name: "Portal" }).waitFor();
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(1500);
    const card = page.locator("main article").first();
    const text = await card.innerText().catch(() => "");
    if (expect && !text.includes(expect))
        throw new Error(`Newest card is not "${expect}": ${text.slice(0, 120)}`);
    await page.locator("main").getByRole("button", { name: "Property actions" }).first().click();
    await page
        .getByRole("menuitem", { name: /Delete/ })
        .first()
        .click();
    const dlg = page.getByRole("dialog").last();
    console.log("dialog:", (await dlg.innerText()).replace(/\n+/g, " | ").slice(0, 200));
    await dlg
        .getByRole("button", { name: /^Delete/ })
        .last()
        .click();
    await page.waitForTimeout(2500);
    console.log("now:", await page.locator("h1").first().innerText());
} finally {
    await closeSession(s);
}
