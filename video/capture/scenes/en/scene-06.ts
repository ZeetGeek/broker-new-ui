import { MAPLE_STREET, SARAH as c } from "../../data/en.ts";
import { button, combo, goto, textbox } from "../../flows/common.ts";
import type { SceneScript } from "../../lib/scene.ts";

/** Scene 6 — "Sarah, in one place": add the client, then attach Maple Street (opens the deal). */
const scene: SceneScript = {
    async setup({ a, baseUrl, page }) {
        await goto(a, baseUrl, "/broker/contacts?tab=clients");
        await page
            .getByRole("button", { name: /^Add client/ })
            .first()
            .waitFor();
        if (
            await page
                .getByRole("heading", { name: `View ${c.name}'s details` })
                .isVisible()
                .catch(() => false)
        ) {
            throw new Error(
                `${c.name} already exists. Run: node capture/reset.ts --client "${c.name}"`,
            );
        }
        await page.waitForTimeout(1000);
    },
    async run({ a, page, beat }) {
        await beat("Now", 0.5);
        await a.click(page.getByRole("button", { name: /^Add client/ }).first());
        const heading = page.getByRole("heading", { name: "Add client" });
        await heading.waitFor();

        await beat("Her name", 0.3);
        await a.type(textbox(page, "Full name"), c.name);
        await beat("her number", 0.2);
        await a.type(textbox(page, "Mobile"), c.mobile);
        await beat("whether she's buying", 0.3);
        await a.choose(combo(page, "Looking for"), /^Buy$/);
        await beat("the neighborhoods", 0.4);
        const city = combo(page, "City");
        if (!(await city.inputValue().catch(() => "")).includes(c.city)) {
            await a.offCamera(() => a.pick(city, c.city, c.city));
        }
        for (const area of c.areas) {
            await a.pick(combo(page, "Preferred area"), area, undefined, { cutWait: true });
        }
        await page.keyboard.press("Tab").catch(() => {});
        await beat("and her budget", 0.3);
        await a.type(page.locator("#buyer-sale-budget-min"), String(c.buyBudget![0]));
        await a.type(page.locator("#buyer-sale-budget-max"), String(c.buyBudget![1]));
        await a.click(button(page, "Save client"));
        await a.offCamera(async () => {
            await heading.waitFor({ state: "hidden", timeout: 20_000 });
            await page
                .getByRole("heading", { name: `View ${c.name}'s details` })
                .waitFor({ timeout: 20_000 });
            await page.waitForTimeout(800);
        });

        const card = page
            .getByRole("article")
            .filter({ has: page.getByRole("heading", { name: `View ${c.name}'s details` }) });
        await beat("Everything you know", 0.3);
        await a.markTarget("focus", card);
        await a.hover(card.getByText(c.areas[0], { exact: true }).first());
        await a.hold(500);
        await a.hover(card.getByText(/\$650K/).first());
        await a.hold(500);
        await a.hover(card.getByRole("button", { name: `Call ${c.name}` }));

        await beat("Attach Maple", 0.5);
        a.mark("focus-end");
        await a.click(card.getByRole("button", { name: `Attach properties to ${c.name}` }));
        const dialog = page
            .getByRole("dialog")
            .filter({ has: page.getByRole("heading", { name: "Attach properties" }) });
        await dialog.waitFor();
        await a.click(dialog.getByRole("checkbox", { name: `Select ${MAPLE_STREET.title}` }));
        await beat("and Ogently opens", 0.3);
        await a.click(dialog.getByRole("button", { name: "Save links" }));
        await dialog.waitFor({ state: "hidden", timeout: 20_000 });
        await a.hover(card.getByRole("button", { name: `Attach properties to ${c.name}` }));
        await beat("Automatically");
        await a.hold(800);
    },
};
export default scene;
