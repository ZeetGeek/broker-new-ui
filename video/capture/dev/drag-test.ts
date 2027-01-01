import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
const page = s.page;
await page.goto(`${s.baseUrl}/broker/pipeline`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
await page.waitForTimeout(1500);
const group = page.getByRole("group", { name: /^Reorder or move Sarah Mitchell/ });
const b = (await group.boundingBox())!;
const col = (await page.getByRole("region", { name: "Site visit", exact: true }).boundingBox())!;
console.log("card", b, "col", col);
const x = b.x + b.width - 120,
    y = b.y + 40; // empty space right of the badge
await page.mouse.move(x, y);
await page.mouse.down();
for (let i = 1; i <= 25; i++) {
    await page.mouse.move(
        x + ((col.x + col.width / 2 - x) * i) / 25,
        y + ((col.y + 150 - y) * i) / 25,
    );
    await page.waitForTimeout(20);
}
await page.waitForTimeout(300);
await page.screenshot({ path: "capture/dev/out/drag-mid.png" });
await page.mouse.up();
await page.waitForTimeout(1500);
console.log("sheet:", await page.getByRole("heading", { name: "Schedule a visit" }).isVisible());
await page.screenshot({ path: "capture/dev/out/drag-after.png" });
await page.keyboard.press("Escape");
await page.waitForTimeout(1000);
await closeSession(s);
