/** Screenshot + aria of a portal page: node capture/dev/shot-page.ts hi /broker/tasks name */
import { writeFileSync } from "node:fs";
import { closeSession, openSession } from "../lib/browser.ts";
import type { Lang } from "../lib/config.ts";
const [lang = "hi", path = "/broker/dashboard", name = "page"] = process.argv.slice(2);
const s = await openSession(lang as Lang, { headed: false });
try {
    await s.page.goto(`${s.baseUrl}${path}`);
    await s.page.getByRole("navigation", { name: "Portal" }).waitFor();
    await s.page.waitForLoadState("networkidle").catch(() => {});
    await s.page.waitForTimeout(2000);
    await s.page.screenshot({ path: `capture/dev/out/${name}.png` });
    writeFileSync(
        `capture/dev/out/${name}.yml`,
        await s.page.locator("main").first().ariaSnapshot(),
    );
} finally {
    await closeSession(s);
}
