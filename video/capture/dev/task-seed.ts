import { writeFileSync } from "node:fs";
import { closeSession, openSession } from "../lib/browser.ts";
const TASKS: [string, string][] = [
    ["Today", "Call Emily to confirm the Zilker showing 10am"],
    ["Today", "Send Daniel the inspection report 12pm"],
    ["Today", "Check in with Michael after the duplex showing 7pm"],
    ["Tomorrow", "Call Daniel about the counteroffer 11am"],
    ["Fri, 1 Jan", "Follow up with Sophia on the Zilker bungalow 10am"],
    ["Sat, 2 Jan", "Prep the Hyde Park open house 9am"],
];
const s = await openSession("en");
const page = s.page;
await page.goto(`${s.baseUrl}/broker/tasks`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
for (const [col, text] of TASKS) {
    const box = page.getByRole("textbox", { name: `Add a task to ${col}` });
    await box.click();
    await box.pressSequentially(text, { delay: 15 });
    await page.waitForTimeout(400);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1500);
    console.log("added", col, text);
}
await page.waitForLoadState("networkidle").catch(() => {});
await page.screenshot({ path: "capture/dev/out/task-seeded.png" });
writeFileSync("capture/dev/out/task-seeded.yml", await page.locator("main").ariaSnapshot());
await closeSession(s);
