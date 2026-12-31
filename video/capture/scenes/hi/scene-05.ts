import { resolve } from "node:path";

import { POWAI_FLAT as l } from "../../data/hi.ts";
import { button, combo, goto, setStepper, spin, textbox } from "../../flows/common.ts";
import { attachOwner, photoInputs, waitForPhotos } from "../../flows/listing.ts";
import { ROOT } from "../../lib/config.ts";
import type { SceneScript } from "../../lib/scene.ts";

const step = (page: import("playwright").Page, name: string) =>
    page.getByRole("heading", { name, level: 1 }).waitFor({ timeout: 20_000 });

/** Scene 5 (Hindi) — add the Powai flat: Add listing → publish → share. Creates the listing. */
const scene: SceneScript = {
    async setup({ a, baseUrl, page }) {
        await goto(a, baseUrl, "/broker/my-listings");
        await page.getByRole("button", { name: /^Add listing/ }).waitFor();
        if (
            await page
                .getByText(l.title)
                .first()
                .isVisible()
                .catch(() => false)
        ) {
            throw new Error(`"${l.title}" already exists. Delete it before re-recording scene 5.`);
        }
        await page.waitForTimeout(1200);
    },
    async run({ a, page, beat }) {
        await beat("चलिए, पवई", 0.3);
        await a.click(page.getByRole("button", { name: /^Add listing/ }));
        await step(page, "Basics");
        const fresh = button(page, "Start fresh");
        if (await fresh.isVisible().catch(() => false)) {
            await a.offCamera(async () => {
                await fresh.click();
                const confirm = page
                    .getByRole("button", { name: /start fresh|clear|discard/i })
                    .last();
                if (await confirm.isVisible().catch(() => false)) await confirm.click();
                await step(page, "Basics");
            });
        }

        // Basics
        await beat("सेल या रेंट", 0.4);
        await a.choose(combo(page, "Listing for"), /^Sell/);
        await beat("प्रॉपर्टी का टाइप", 0.2);
        await a.choose(combo(page, "Property type"), l.propertyType);
        await beat("और लोकेशन", 0.2);
        await a.offCamera(async () => {
            await a.pick(combo(page, "State"), "Maharashtra", "Maharashtra");
            await a.pick(combo(page, "City"), "Mumbai", "Mumbai");
        });
        await a.pick(combo(page, "Locality"), l.locality, new RegExp(`^${l.locality}\\n`), {
            cutWait: true,
        });
        await a.offCamera(async () => {
            await a.type(textbox(page, "PIN code"), l.pin);
            await a.type(textbox(page, "Project or society"), l.project);
            await a.type(textbox(page, "Street or road"), l.street);
            await a.type(textbox(page, "Nearby landmark"), l.landmark);
            await a.click(button(page, "Continue"));
            await step(page, "Property");
        });

        // Property
        await beat("बेडरूम", 0.3);
        await setStepper(a, "BHK", l.bhk);
        await a.offCamera(async () => {
            await setStepper(a, "Bathrooms", l.baths);
            await a.type(textbox(page, "Listing title"), l.title, { clear: true });
            // An apartment also asks which floor it is on.
            await a.type(spin(page, "Floor number"), String(l.floor));
            await a.type(spin(page, "Total floors"), String(l.totalFloors));
            await a.type(spin(page, "Property age"), String(l.ageYears));
            await a.choose(combo(page, "Property condition"), l.condition);
        });
        await beat("साइज़", 0.3);
        await a.type(spin(page, "Area \\(sq ft\\)"), String(l.areaSqft));
        await a.offCamera(async () => {
            await a.type(spin(page, "Carpet area"), String(l.carpetSqft));
        });
        await beat("दो लाइनें", 0.3);
        await a.type(textbox(page, "Description"), l.description, { delay: 30 });
        await a.offCamera(async () => {
            await a.click(button(page, "Continue"));
            await step(page, "Price & deal");
        });

        // Price & deal
        await beat("अब प्राइस", 0.3);
        await a.type(textbox(page, "Expected price"), String(l.price));
        await beat("और आपका कमीशन", 0.2);
        const commission = spin(page, "Sale commission");
        await a.type(commission, String(l.commissionPct), { clear: true });
        console.log(
            `      price "${await textbox(page, "Expected price").inputValue()}", commission "${await commission.inputValue()}"`,
        );
        if ((await commission.inputValue()) !== String(l.commissionPct)) {
            await a.offCamera(() => commission.fill(String(l.commissionPct)));
        }
        await beat("ओजेंटली वहीं", 0.2);
        const estimate = page
            .getByText("Estimated commission", { exact: true })
            .first()
            .locator("xpath=..");
        // A wheel over a focused number field changes its value: blur it and scroll from the side.
        await commission.evaluate((el) => (el as HTMLElement).blur());
        const panel = (await a.boxOf(page.getByRole("heading", { name: "Sale commission" })))!;
        await a.moveTo(panel.x + 760, panel.y + 40);
        await a.scroll(460, 1100);
        await a.markTarget("focus", estimate.locator("xpath=.."));
        await a.hover(page.getByText(/^₹\s?3(\.7\s?L|,70,000)$/).first());
        await a.hold(1600);
        a.mark("focus-end");

        await a.offCamera(async () => {
            await a.click(button(page, "Continue"));
            await page.getByRole("radio", { name: l.furnishing }).waitFor({ timeout: 20_000 });
            await a.click(page.getByRole("radio", { name: l.furnishing }));
            await a.click(button(page, "Continue"));
            await page
                .getByRole("heading", { name: "Property photos" })
                .waitFor({ timeout: 20_000 });
        });

        // Media & clients
        const files = l.photos.map((p) => resolve(ROOT, "..", p));
        const inputs = await photoInputs(page);
        await beat("फ़ोटो ऐड", 0.4);
        await a.hover(page.getByRole("button", { name: "Upload cover" }));
        await inputs.cover.setInputFiles(files[0]);
        await a.offCamera(() => waitForPhotos(page, 1));
        await a.hover(page.getByRole("button", { name: "Add property photos" }));
        await inputs.photos.setInputFiles(files.slice(1));
        await a.offCamera(() => waitForPhotos(page, files.length));
        await a.hold(500);
        await beat("मालिक राजेश", 0.4);
        await attachOwner(a, l.owner, { search: false });
        await beat("और पब्लिश", 0.3);
        await a.click(page.getByRole("button", { name: "Publish", exact: true }).last());
        await a.offCamera(async () => {
            // The app moves on while it still saves in the background: never navigate until it's done.
            await page
                .getByText(/Saving your property/)
                .first()
                .waitFor({ timeout: 10_000 })
                .catch(() => {});
            await page
                .getByText(/Saving your property/)
                .first()
                .waitFor({ state: "hidden", timeout: 120_000 });
            await page.waitForURL((url) => !url.pathname.endsWith("/properties/new"), {
                timeout: 60_000,
            });
            await page.waitForLoadState("networkidle").catch(() => {});
            if (!/\/properties\/[0-9a-f-]{36}/.test(page.url())) {
                const card = page
                    .getByRole("link", { name: new RegExp(l.title) })
                    .or(page.getByText(l.title))
                    .first();
                await card.waitFor({ timeout: 30_000 });
                await card.click();
            }
            await page.getByRole("button", { name: "Share listing" }).waitFor({ timeout: 30_000 });
            await page.waitForLoadState("networkidle").catch(() => {});
            await page.waitForTimeout(800);
        });

        // Share
        await beat("किसी को भेजना", 0.6);
        await a.click(page.getByRole("button", { name: "Share listing" }));
        const menu = page.getByRole("menu", { name: "Share listing" });
        await beat("व्हाट्सऐप कीजिए", 0.3);
        await a.hover(menu.getByRole("link", { name: "WhatsApp" }));
        await beat("ईमेल कीजिए", 0.2);
        await a.hover(menu.getByRole("link", { name: "Email" }));
        await beat("पोस्ट कीजिए", 0.2);
        await a.hover(menu.getByRole("link", { name: "Facebook" }));
    },
};
export default scene;
