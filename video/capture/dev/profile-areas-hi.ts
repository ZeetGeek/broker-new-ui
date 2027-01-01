/** Add the Hindi broker's working areas: node capture/dev/profile-areas-hi.ts */
import { Actor } from "../lib/actor.ts";
import { closeSession, openSession } from "../lib/browser.ts";

const AREAS = ["Powai", "Andheri West", "Bandra West", "Chembur"];
const s = await openSession("hi", { headed: false });
const { page } = s;
const a = new Actor(page);
try {
    await page.goto(`${s.baseUrl}/broker/profile`);
    await page.getByRole("combobox", { name: "Areas you work" }).waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    for (const area of AREAS) {
        await a.pick(
            page.getByRole("combobox", { name: "Areas you work" }),
            area,
            new RegExp(`^${area}\\n`),
        );
        await page.waitForTimeout(500);
    }
    await page.getByRole("button", { name: /^Save/ }).first().click();
    await page.getByText("Profile saved").first().waitFor({ timeout: 20_000 });
    await page.screenshot({ path: "capture/dev/out/profile-areas-hi.png" });
    console.log("areas saved");
} catch (e) {
    await page.screenshot({ path: "capture/dev/out/profile-areas-hi-fail.png" }).catch(() => {});
    throw e;
} finally {
    await closeSession(s);
}
