import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { Actor } from "../lib/actor.ts";
import { closeSession, openSession } from "../lib/browser.ts";
import { ROOT } from "../lib/config.ts";
import { Recorder } from "../lib/recorder.ts";
import { button, combo, setStepper, spin, textbox } from "../flows/common.ts";
import { MAPLE_STREET as l } from "../data/en.ts";
const out = (n: string) => resolve(ROOT, "capture", "dev", "out", n);
const s = await openSession("en");
const { page } = s;
const a = new Actor(page);
try {
    await page.goto(`${s.baseUrl}/broker/properties/new`);
    await page.getByRole("heading", { name: "Basics", level: 1 }).waitFor();
    await page.screenshot({ path: out("new-basics.png") });
    await a.choose(combo(page, "Property type"), l.propertyType);
    await a.pick(combo(page, "State"), "Texas", "Texas");
    await a.pick(combo(page, "City"), "Austin", "Austin");
    await a.pick(combo(page, "Locality"), l.locality);
    await a.type(textbox(page, "PIN code"), l.pin);
    await a.type(textbox(page, "Project or society"), l.project);
    await a.type(textbox(page, "Street or road"), l.street);
    await a.type(textbox(page, "Nearby landmark"), l.landmark);
    await page.screenshot({ path: out("new-basics-filled.png") });
    await a.click(button(page, "Continue"));
    await page.getByRole("heading", { name: "Property", level: 1 }).waitFor();
    await setStepper(a, "BHK", 3);
    await setStepper(a, "Bathrooms", 2);
    await a.type(textbox(page, "Listing title"), l.title, { clear: true });
    await a.type(textbox(page, "Description"), l.description);
    await a.type(spin(page, "Property age"), "18");
    await a.choose(combo(page, "Property condition"), l.condition);
    await a.type(spin(page, "Area \\(sq ft\\)"), "1900");
    await a.type(spin(page, "Carpet area"), "1750");
    await page.screenshot({ path: out("new-property.png") });
    await a.click(button(page, "Continue"));
    await page.getByRole("heading", { name: "Price & deal", level: 1 }).waitFor();
    await page.screenshot({ path: out("new-price.png") });
    await a.type(textbox(page, "Expected price"), "689000");
    const live = new Actor(page, new Recorder(page, out("probe-rec")));
    const field = spin(page, "Sale commission");
    console.log("before:", await field.inputValue());
    await live.type(field, "3", { clear: true });
    console.log("after:", await field.inputValue());
    await page.waitForTimeout(500);
    console.log(
        "estimate:",
        await page
            .getByText(/Commission at/)
            .first()
            .innerText(),
    );
    await page.getByRole("heading", { name: "Commission summary" }).scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await page.screenshot({ path: out("new-price-summary.png") });
    writeFileSync(out("new-price.yml"), await page.locator("body").ariaSnapshot());
} finally {
    await closeSession(s);
}
