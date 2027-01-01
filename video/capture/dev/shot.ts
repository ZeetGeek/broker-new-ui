import { closeSession, openSession } from "../lib/browser.ts";
const [path, out] = process.argv.slice(2);
const s = await openSession("en");
await s.page.goto(`${s.baseUrl}${path}`);
await s.page.waitForLoadState("networkidle").catch(() => {});
await s.page.waitForTimeout(3000);
await s.page.screenshot({ path: out });
console.log("clock:", await s.page.evaluate(() => new Date().toString()));
await closeSession(s);
