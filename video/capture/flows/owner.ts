import type { Actor } from "../lib/actor.ts";

import { button, combo, goto, textbox, waitForText } from "./common.ts";

export type OwnerInput = {
    name: string;
    mobile: string;
    city: string;
    area: string;
    email?: string;
};

/** Contacts → Owners → Add owner → Save owner. */
export async function addOwner(a: Actor, baseUrl: string, owner: OwnerInput): Promise<void> {
    const { page } = a;
    await goto(a, baseUrl, "/broker/contacts");
    await a.click(
        page
            .getByRole("tab", { name: /^Owners/ })
            .or(page.getByRole("button", { name: /^Owners/ }))
            .first(),
    );
    await a.click(page.getByRole("button", { name: /^Add owner/ }).first());
    await page.getByRole("heading", { name: "Add owner" }).waitFor();

    await a.type(textbox(page, "Full name"), owner.name);
    await a.type(textbox(page, "Mobile"), owner.mobile);
    await a.pick(combo(page, "City"), owner.city, owner.city);
    await a.pick(combo(page, "Area"), owner.area);
    if (owner.email) await a.type(textbox(page, "Email"), owner.email);

    await a.click(button(page, "Save owner"));
    await waitForText(page, /saved|added/i).catch(() => {});
    await page
        .getByRole("heading", { name: "Add owner" })
        .waitFor({ state: "hidden", timeout: 20_000 });
}
