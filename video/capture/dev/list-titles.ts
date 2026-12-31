/** Print listing titles in a language's account: node capture/dev/list-titles.ts hi */
import { closeSession, openSession } from "../lib/browser.ts";
import type { Lang } from "../lib/config.ts";
const s = await openSession((process.argv[2] ?? "hi") as Lang, { headed: false });
try {
    await s.page.goto(`${s.baseUrl}/broker/my-listings?status=all`);
    await s.page.getByRole("navigation", { name: "Portal" }).waitFor();
    await s.page.waitForLoadState("networkidle").catch(() => {});
    await s.page.waitForTimeout(2000);
    const titles = await s.page.locator("main").getByRole("heading").allInnerTexts();
    console.log(titles.join("\n"));
    await s.page.screenshot({ path: "capture/dev/out/list-titles.png" });
} finally {
    await closeSession(s);
}
