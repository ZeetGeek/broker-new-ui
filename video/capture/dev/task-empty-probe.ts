/** Delete the "zz placeholder" task from the Hindi account. */
import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("hi", { headed: false });
const page = s.page;
try {
    await page.goto(`${s.baseUrl}/broker/tasks`);
    await page.getByRole("navigation", { name: "Portal" }).waitFor();
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.getByRole("button", { name: /^Actions for zz placeholder/ }).click();
    await page.waitForTimeout(600);
    console.log("menu:", (await page.getByRole("menuitem").allInnerTexts()).join(" | "));
    await page.getByRole("menuitem", { name: /Delete/ }).click();
    await page.waitForTimeout(800);
    const dlg = page.getByRole("alertdialog").or(page.getByRole("dialog")).last();
    if (await dlg.isVisible().catch(() => false))
        await dlg
            .getByRole("button", { name: /^Delete/ })
            .last()
            .click();
    await page.waitForTimeout(2500);
    console.log("placeholder left:", await page.getByText("zz placeholder").count());
    await page.screenshot({ path: "capture/dev/out/task-board-hi.png" });
} finally {
    await closeSession(s);
}
