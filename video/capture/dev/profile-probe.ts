/** Dump the profile page's form for a language: node capture/dev/profile-probe.ts en */
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { closeSession, openSession } from "../lib/browser.ts";
import { type Lang, ROOT } from "../lib/config.ts";

const lang = (process.argv[2] ?? "en") as Lang;
const s = await openSession(lang, { headed: false });
try {
    await s.page.goto(`${s.baseUrl}/broker/profile`);
    await s.page.getByText("Full name").first().waitFor({ timeout: 30_000 });
    await s.page.waitForTimeout(2500);
    const snap = await s.page.locator("main").ariaSnapshot();
    writeFileSync(resolve(ROOT, `capture/dev/out/profile-${lang}.yml`), snap);
    const vals = await s.page
        .locator("main input, main textarea")
        .evaluateAll((els) =>
            els.map(
                (e) => `${e.id || (e as HTMLInputElement).name}: ${(e as HTMLInputElement).value}`,
            ),
        );
    console.log(vals.join("\n"));
} finally {
    await closeSession(s);
}
