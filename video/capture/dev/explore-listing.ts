/** Dev helper: fill the add-listing Basics step, then dump the fields of every later step. */
import { mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

import { Actor } from "../lib/actor.ts";
import { closeSession, openSession } from "../lib/browser.ts";
import { ROOT } from "../lib/config.ts";

const out = resolve(ROOT, "capture", "dev", "out");
mkdirSync(out, { recursive: true });

const session = await openSession("en");
const { page } = session;
const a = new Actor(page);
const field = (name: string) => page.getByRole("combobox", { name: new RegExp(`^${name}`) });
const text = (name: string) => page.getByRole("textbox", { name: new RegExp(`^${name}`) });

try {
    await page.goto(`${session.baseUrl}/broker/properties/new`);
    await page.getByRole("heading", { name: "Basics" }).waitFor();
    const fresh = page.getByRole("button", { name: "Start fresh" });
    if (await fresh.isVisible()) await fresh.click();

    await a.choose(field("Property type"), "Independent house");
    await a.pick(field("State"), "Texas", "Texas");
    await a.pick(field("City"), "Austin", "Austin");
    await a.pick(field("Locality"), "Zilker");
    await a.type(text("PIN code"), "78704");
    await a.type(text("Project or society"), "Barton Hills");
    await a.type(text("Street or road"), "2207 Kinney Avenue");
    await a.type(text("Nearby landmark"), "Near Zilker Park");
    await page.screenshot({ path: resolve(out, "step1.png") });

    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("heading", { name: "Property", level: 1 }).waitFor();
    const stepper = async (label: string, n: number) => {
        const group = page.getByRole("group", { name: new RegExp(`^${label}`) });
        const read = async () => Number((await group.innerText()).match(/\d+/)?.[0] ?? 0);
        const set1 = page.getByRole("button", { name: `Set ${label} to 1` });
        if (n > 0 && (await set1.isVisible())) await set1.click();
        for (let guard = 0; guard < 12 && (await read()) < n; guard++)
            await page.getByRole("button", { name: `Increase ${label}` }).click();
        for (let guard = 0; guard < 12 && (await read()) > n; guard++)
            await page.getByRole("button", { name: `Decrease ${label}` }).click();
    };
    await stepper("BHK", 3);
    await stepper("Bathrooms", 2);
    await a.type(text("Listing title"), "Zilker bungalow", { clear: true });
    await a.type(
        text("Description"),
        "Bright 1950s bungalow two blocks from Zilker Park, with a big shaded backyard and an updated kitchen.",
    );
    await a.type(page.getByRole("spinbutton", { name: /^Property age/ }), "12");
    await a.click(field("Property condition"));
    const conditions = await page.getByRole("option").allInnerTexts();
    console.log("conditions:", conditions.join(" | "));
    await page.getByRole("option").first().click();
    await a.type(page.getByRole("spinbutton", { name: /^Area \(sq ft\)/ }), "1650");
    await a.type(page.getByRole("spinbutton", { name: /^Carpet area/ }), "1500");
    await a.click(field("Facing"));
    console.log("facing:", (await page.getByRole("option").allInnerTexts()).join(" | "));
    await page.keyboard.press("Escape");
    await page.screenshot({ path: resolve(out, "step2-filled.png"), fullPage: true });

    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("heading", { name: "Price & deal", level: 1 }).waitFor();
    await a.type(text("Expected price"), "725000");
    await a.type(page.getByRole("spinbutton", { name: /^Sale commission/ }), "3", { clear: true });
    await page.waitForTimeout(800);
    await page.screenshot({ path: resolve(out, "step3-filled.png"), fullPage: true });

    await page.getByRole("button", { name: "Continue" }).click();
    await page.getByRole("radio", { name: "Unfurnished" }).waitFor();
    await a.click(page.getByRole("radio", { name: "Unfurnished" }));
    for (const am of ["Wooden flooring", "Private garden", "Study room"])
        await a.click(page.getByRole("button", { name: am, exact: true }));
    await page.screenshot({ path: resolve(out, "step4-filled.png"), fullPage: true });

    for (let step = 5; step <= 5; step++) {
        await page.getByRole("button", { name: "Continue" }).click();
        await page.waitForTimeout(2500);
        const snap = await page.locator("main, [role=dialog], body").first().ariaSnapshot();
        writeFileSync(resolve(out, `step${step}.yml`), snap);
        await page.screenshot({ path: resolve(out, `step${step}.png`), fullPage: true });
        console.log(`step ${step} dumped`);
    }
} catch (error) {
    await page.screenshot({ path: resolve(out, "error.png") });
    console.error(error);
} finally {
    await closeSession(session);
}
