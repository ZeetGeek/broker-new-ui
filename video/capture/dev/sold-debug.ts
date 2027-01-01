import { closeSession, openSession } from "../lib/browser.ts";
import { Actor } from "../lib/actor.ts";
import { openPipeline } from "../flows/deal.ts";
const s = await openSession("en");
const a = new Actor(s.page);
await openPipeline(a, s.baseUrl);
const page = s.page;
await page
    .getByPlaceholder(/Search clients or properties/)
    .first()
    .fill("James Wilson");
await page.getByRole("button", { name: "More actions for James Wilson" }).first().click();
await page.getByRole("menuitem", { name: "Mark as sold" }).click();
await page.waitForTimeout(1500);
const dialogs = page.getByRole("dialog");
console.log("dialogs", await dialogs.count());
for (let i = 0; i < (await dialogs.count()); i++) {
    const d = dialogs.nth(i);
    console.log(
        i,
        await d.isVisible(),
        (await d.innerText().catch(() => "")).slice(0, 80).replace(/\n/g, " | "),
    );
}
console.log("alertdialogs", await page.getByRole("alertdialog").count());
const btns = page.getByRole("button", { name: /Mark as sold/ });
console.log("btns", await btns.count());
for (let i = 0; i < (await btns.count()); i++)
    console.log(
        i,
        await btns.nth(i).isVisible(),
        await btns.nth(i).getAttribute("aria-label"),
        await btns.nth(i).innerText(),
    );
page.on("response", async (r) => {
    if (r.request().method() !== "GET" && r.url().includes("api."))
        console.log(
            "resp",
            r.status(),
            r.request().method(),
            r.url(),
            (await r.text().catch(() => "")).slice(0, 300),
        );
});
await btns.first().click();
await page.waitForTimeout(4000);
console.log("alerts:", await page.getByRole("alert").allInnerTexts());
console.log("status:", await page.getByRole("status").allInnerTexts());
console.log("dialog visible:", await dialogs.first().isVisible());
await page.screenshot({ path: "capture/dev/out/sold-after.png" });
await closeSession(s);
