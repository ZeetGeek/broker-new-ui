/**
 * Move seeded deals to their story stages (run after `seed.ts --only deals`).
 *   node capture/stages.ts --lang en [--client "Daniel Kim"]
 */
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { parseArgs } from "node:util";

import { moveDeal, openPipeline } from "./flows/deal.ts";
import { Actor } from "./lib/actor.ts";
import { closeSession, openSession } from "./lib/browser.ts";
import { ACCOUNTS, type Lang, ROOT } from "./lib/config.ts";

const { values } = parseArgs({
    options: { lang: { type: "string", default: "en" }, client: { type: "string" } },
});
const lang = values.lang as Lang;
const data = await import(`./data/${lang}.ts`);
const timeZone = ACCOUNTS[lang].timezoneId;
mkdirSync(resolve(ROOT, "capture", "dev", "out"), { recursive: true });

const session = await openSession(lang);
const a = new Actor(session.page);
try {
    for (const d of data.DEALS) {
        if (values.client && d.client !== values.client) continue;
        if (d.stage === "New") continue;
        const extra = { timeZone, ...(data.STAGE_EXTRAS?.[d.client] ?? {}) };
        await openPipeline(a, session.baseUrl);
        try {
            await moveDeal(a, d, extra);
            console.log(`ok    ${d.client} → ${d.stage}`);
        } catch (error) {
            const shot = resolve(
                ROOT,
                "capture",
                "dev",
                "out",
                `stage-${d.client.replace(/\s/g, "-")}.png`,
            );
            await session.page.screenshot({ path: shot });
            console.error(
                `FAIL  ${d.client} → ${d.stage}\n      ${(error as Error).message.split("\n")[0]}\n      ${shot}`,
            );
            throw error;
        }
    }
} finally {
    await closeSession(session);
}
