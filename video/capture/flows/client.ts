import type { Actor } from "../lib/actor.ts";

import { button, combo, goto, textbox } from "./common.ts";

export type ClientInput = {
    name: string;
    mobile: string;
    lookingFor: "Buy" | "Rent" | "Buy or rent";
    city: string;
    areas: string[];
    buyBudget?: [number, number];
    rentBudget?: [number, number];
};

export type ClientBeats = {
    afterDetails?: () => Promise<void>;
    afterAreas?: () => Promise<void>;
    beforeSave?: () => Promise<void>;
};

/** Contacts → Clients → Add client → Save client. */
export async function addClient(
    a: Actor,
    baseUrl: string,
    c: ClientInput,
    beats: ClientBeats = {},
    opts: { navigate?: boolean } = {},
): Promise<void> {
    const { page } = a;
    if (opts.navigate !== false) {
        await goto(a, baseUrl, "/broker/contacts");
        await a.click(page.getByRole("tab", { name: /^Clients/ }));
    }
    await a.click(page.getByRole("button", { name: /^Add client/ }).first());
    const heading = page.getByRole("heading", { name: "Add client" });
    await heading.waitFor();

    await a.type(textbox(page, "Full name"), c.name);
    await a.type(textbox(page, "Mobile"), c.mobile);
    if (c.lookingFor !== "Buy") await a.choose(combo(page, "Looking for"), c.lookingFor);
    await beats.afterDetails?.();
    await a.pick(combo(page, "City"), c.city, c.city);
    for (const area of c.areas) await a.pick(combo(page, "Preferred area"), area);
    await page.keyboard.press("Tab").catch(() => {});
    await beats.afterAreas?.();
    if (c.buyBudget) {
        await a.type(page.locator("#buyer-sale-budget-min"), String(c.buyBudget[0]));
        await a.type(page.locator("#buyer-sale-budget-max"), String(c.buyBudget[1]));
    }
    if (c.rentBudget) {
        await a.type(page.locator("#buyer-rent-budget-min"), String(c.rentBudget[0]));
        await a.type(page.locator("#buyer-rent-budget-max"), String(c.rentBudget[1]));
    }
    await beats.beforeSave?.();
    await a.click(button(page, "Save client"));
    await heading.waitFor({ state: "hidden", timeout: 20_000 });
}
