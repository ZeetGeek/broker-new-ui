import { writeFileSync } from "node:fs";
import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
const page = s.page;
await page.goto(`${s.baseUrl}/broker/my-listings?status=draft`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(1500);
await page.screenshot({ path: "capture/dev/out/draft.png" });
await page.locator("main").getByRole("button", { name: "Property actions" }).first().click();
await page.waitForTimeout(800);
writeFileSync("capture/dev/out/draft-menu.yml", await page.locator("body").ariaSnapshot());
const del = page.getByRole("menuitem", { name: /Delete/ }).first();
console.log("menu:", (await page.getByRole("menuitem").allInnerTexts()).join(" | "));
await del.click();
await page.waitForTimeout(800);
const dlg = page.getByRole("dialog").last();
console.log("dialog:", (await dlg.innerText()).replace(/\n+/g, " | ").slice(0, 300));
await dlg
    .getByRole("button", { name: /^Delete/ })
    .last()
    .click();
await page.waitForTimeout(2500);
await page.screenshot({ path: "capture/dev/out/draft-after.png" });
console.log("status:", await page.getByRole("combobox", { name: /^Status/ }).innerText());
await closeSession(s);
