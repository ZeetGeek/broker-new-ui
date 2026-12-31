import { combo, goto } from "../flows/common.ts";
import { Actor } from "../lib/actor.ts";
import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("hi", { headed: false });
const a = new Actor(s.page);
try {
    await goto(a, s.baseUrl, "/broker/properties/new");
    await s.page.getByRole("heading", { name: "Basics", level: 1 }).waitFor();
    const fresh = s.page.getByRole("button", { name: "Start fresh" });
    if (await fresh.isVisible().catch(() => false)) {
        await fresh.click();
        const c = s.page.getByRole("button", { name: /start fresh|clear|discard/i }).last();
        if (await c.isVisible().catch(() => false)) await c.click();
    }
    await a.choose(combo(s.page, "Property type"), "Apartment");
    await a.pick(combo(s.page, "State"), "Maharashtra", "Maharashtra");
    await a.pick(combo(s.page, "City"), "Mumbai", "Mumbai");
    const loc = combo(s.page, "Locality");
    await loc.click();
    await s.page.keyboard.type("Powai", { delay: 60 });
    await s.page.waitForTimeout(3000);
    console.log(
        (await s.page.getByRole("option").allInnerTexts()).map((t) => JSON.stringify(t)).join("\n"),
    );
} finally {
    await closeSession(s);
}
