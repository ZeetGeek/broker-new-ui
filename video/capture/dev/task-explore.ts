import { writeFileSync } from "node:fs";
import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
const page = s.page;
await page.goto(`${s.baseUrl}/broker/tasks`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
await page
    .getByRole("button", { name: /^Add task/ })
    .first()
    .click();
const d = page.getByRole("dialog", { name: "Add task" });
await d.getByRole("textbox", { name: /^Task name/ }).fill("Send James the closing documents");
await d.getByRole("button", { name: "Add task", exact: true }).click();
await d.waitFor({ state: "hidden" });
await page.waitForTimeout(2500);
await page.screenshot({ path: "capture/dev/out/task-after.png" });
writeFileSync("capture/dev/out/task-after.yml", await page.locator("main").ariaSnapshot());
await closeSession(s);
