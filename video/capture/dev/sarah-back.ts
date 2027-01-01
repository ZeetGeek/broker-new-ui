import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
const page = s.page;
await page.goto(`${s.baseUrl}/broker/pipeline`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
await page.getByRole("button", { name: "More actions for Sarah Mitchell" }).first().click();
await page.getByRole("menuitem", { name: "Move to new" }).click();
await page.waitForTimeout(1000);
const dlg = page.getByRole("dialog").last();
if (await dlg.isVisible().catch(() => false)) {
    console.log("dialog:", (await dlg.innerText()).replace(/\n+/g, " | ").slice(0, 250));
    await dlg
        .getByRole("button", { name: /^(Move deal|Confirm|Move)/ })
        .last()
        .click();
}
await page.waitForTimeout(2000);
console.log(
    "new col has Sarah:",
    await page
        .getByRole("region", { name: "New", exact: true })
        .getByText("Sarah Mitchell")
        .count(),
);
await closeSession(s);
