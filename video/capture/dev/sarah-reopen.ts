import { Actor } from "../lib/actor.ts";
import { closeSession, openSession } from "../lib/browser.ts";
import { moveDeal } from "../flows/deal.ts";
const s = await openSession("en");
const page = s.page;
const a = new Actor(page);
if (!process.argv.includes("--visit-only")) {
    await page.goto(`${s.baseUrl}/broker/pipeline?view=sold`);
    await page.getByRole("navigation", { name: "Portal" }).waitFor();
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(1500);
    await page.getByRole("button", { name: "More actions for Sarah Mitchell" }).first().click();
    await page.getByRole("menuitem", { name: /Put back on the board/ }).click();
    const dlg = page.getByRole("dialog").last();
    await dlg.waitFor();
    await dlg.getByRole("button", { name: "Move deal" }).click();
    await dlg.waitFor({ state: "hidden" });
    await page.waitForTimeout(1500);
}
await page.goto(`${s.baseUrl}/broker/pipeline?view=board`);
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(2000);
await page.screenshot({ path: "capture/dev/out/reopen-board.png" });
await moveDeal(
    a,
    { client: "Sarah Mitchell", listing: "Maple Street family home", stage: "Site visit" } as never,
    {
        timeZone: "Asia/Kolkata",
        visit: { day: /January 2nd, 2027/, time: "11:00 AM", length: "30 min" },
    },
);
console.log("done");
await closeSession(s);
