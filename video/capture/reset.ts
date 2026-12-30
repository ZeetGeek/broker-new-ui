/**
 * Undo what an on-camera scene created, so the scene can be recorded again.
 *
 *   node capture/reset.ts --lang en --listing "Maple Street family home"
 *   node capture/reset.ts --lang en --client "Sarah Mitchell"
 */
import { parseArgs } from "node:util";

import { goto } from "./flows/common.ts";
import { Actor } from "./lib/actor.ts";
import { closeSession, openSession } from "./lib/browser.ts";
import type { Lang } from "./lib/config.ts";

const { values } = parseArgs({
    options: {
        lang: { type: "string", default: "en" },
        listing: { type: "string" },
        client: { type: "string" },
    },
});
const session = await openSession(values.lang as Lang);
const { page, baseUrl } = session;
const a = new Actor(page);

try {
    if (values.client) {
        await goto(a, baseUrl, "/broker/contacts?tab=clients");
        const card = page.getByRole("article").filter({ hasText: values.client }).first();
        if (await card.isVisible({ timeout: 5000 }).catch(() => false)) {
            await card
                .getByRole("button", { name: /actions|More/i })
                .first()
                .click();
            await page.getByRole("menuitem", { name: /^Delete/ }).click();
            await page
                .getByRole("dialog")
                .last()
                .getByRole("button", { name: /^Delete client/ })
                .click();
            await page.getByRole("dialog").last().waitFor({ state: "hidden" });
            console.log(`deleted client ${values.client}`);
        } else console.log(`no client ${values.client}`);
    }
    if (values.listing) {
        for (const status of ["published", "draft"]) {
            await goto(a, baseUrl, `/broker/my-listings?status=${status}`);
            await page.waitForTimeout(1500);
            // Cards show the type, not the title; the title is the card link's name.
            const link = page.getByRole("link", { name: new RegExp(values.listing) });
            const card = page
                .locator("main article, main li")
                .filter({
                    has: link,
                    hasNot: page
                        .locator("main article, main li")
                        .filter({ has: link })
                        .locator("article, li"),
                })
                .first();
            if (!(await card.isVisible().catch(() => false))) continue;
            await card.getByRole("button", { name: "Property actions" }).click();
            await page.getByRole("menuitem", { name: "Delete listing" }).click();
            await page
                .getByRole("dialog")
                .last()
                .getByRole("button", { name: /^Delete property/ })
                .click();
            await page.getByRole("dialog").last().waitFor({ state: "hidden" });
            console.log(`deleted ${status} listing ${values.listing}`);
        }
    }
} finally {
    await closeSession(session);
}
