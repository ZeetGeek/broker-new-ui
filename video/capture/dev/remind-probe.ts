import { writeFileSync } from "node:fs";
import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
const page = s.page;
await page.goto(`${s.baseUrl}/broker/pipeline`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
await page.getByRole("button", { name: "More actions for Sarah Mitchell" }).first().click();
await page.getByRole("menuitem", { name: "Move to site visit" }).click();
const sheet = page
    .getByRole("dialog")
    .filter({ has: page.getByRole("heading", { name: "Schedule a visit" }) });
await sheet.waitFor();
await sheet.getByRole("button", { name: "30 min", exact: true }).click();
await sheet.getByRole("button", { name: /^Visit date/ }).click();
await page
    .getByRole("grid")
    .last()
    .getByRole("button", { name: /January 2nd, 2027/ })
    .click();
await sheet.getByRole("button", { name: "11:00 AM", exact: true }).click();
await page.waitForTimeout(800);
const snap = await sheet.ariaSnapshot();
writeFileSync("capture/dev/out/remind.yml", snap);
console.log(
    snap
        .split("\n")
        .filter((l) => /Remind|before|radio|switch|checkbox/i.test(l))
        .join("\n"),
);
await sheet.getByRole("button", { name: "Cancel" }).click();
await closeSession(s);
