import type { Actor } from "../lib/actor.ts";

import { button, goto } from "./common.ts";

export type DealStage =
    "New" | "Contacted" | "Site visit" | "Negotiation" | "Sold" | "Rented" | "Lost";
export type DealInput = { client: string; listing: string; stage: DealStage };

/** Contacts → client card → Attach properties → tick the listing → Save links. Creates the deal. */
export async function attachProperty(
    a: Actor,
    baseUrl: string,
    client: string,
    listing: string,
    opts: { navigate?: boolean } = {},
): Promise<void> {
    const { page } = a;
    if (opts.navigate !== false) {
        await goto(a, baseUrl, "/broker/contacts");
        await a.click(page.getByRole("tab", { name: /^Clients/ }));
    }
    await a.click(page.getByRole("button", { name: `Attach properties to ${client}` }));
    const dialog = page
        .getByRole("dialog")
        .filter({ has: page.getByRole("heading", { name: "Attach properties" }) });
    await dialog.waitFor();
    await a.click(dialog.getByRole("checkbox", { name: `Select ${listing}` }));
    await a.click(dialog.getByRole("button", { name: "Save links" }));
    await dialog.waitFor({ state: "hidden", timeout: 20_000 });
}

/** Seed step: link the client to the listing. Stage moves run separately (see `moveDeal`). */
export async function seedDeal(a: Actor, baseUrl: string, d: DealInput): Promise<void> {
    await attachProperty(a, baseUrl, d.client, d.listing);
}

export async function openPipeline(a: Actor, baseUrl: string): Promise<void> {
    await goto(a, baseUrl, "/broker/pipeline");
    await a.page
        .getByRole("heading", { name: /^Pipeline/ })
        .first()
        .waitFor();
}

export { button };

export type VisitInput = {
    day: "today" | "tomorrow" | RegExp;
    time: string;
    length?: "15 min" | "30 min" | "45 min" | "1 hour";
    remind?: string;
    notes?: string;
};

const dayName = (offsetDays: number, timeZone: string) => {
    const d = new Date(Date.now() + offsetDays * 86_400_000);
    const month = d.toLocaleString("en-US", { month: "long", timeZone });
    const day = Number(d.toLocaleString("en-US", { day: "numeric", timeZone }));
    const year = d.toLocaleString("en-US", { year: "numeric", timeZone });
    const suffix =
        day % 10 === 1 && day !== 11
            ? "st"
            : day % 10 === 2 && day !== 12
              ? "nd"
              : day % 10 === 3 && day !== 13
                ? "rd"
                : "th";
    return new RegExp(`${month} ${day}${suffix}, ${year}`);
};

/** Fill the "Schedule a visit" sheet that is already open. */
export async function fillVisitForm(
    a: Actor,
    v: VisitInput,
    timeZone: string,
    beats: { afterTime?: () => Promise<void> } = {},
): Promise<void> {
    const { page } = a;
    const sheet = page
        .getByRole("dialog")
        .filter({ has: page.getByRole("heading", { name: "Schedule a visit" }) });
    await sheet.waitFor({ timeout: 20_000 });
    await a.click(sheet.getByRole("button", { name: v.length ?? "30 min", exact: true }));
    await a.click(sheet.getByRole("button", { name: /^Visit date/ }));
    const target =
        v.day === "today"
            ? dayName(0, timeZone)
            : v.day === "tomorrow"
              ? dayName(1, timeZone)
              : v.day;
    await a.click(page.getByRole("grid").last().getByRole("button", { name: target }));
    await page.waitForTimeout(800);
    // Picking the already-selected day leaves the calendar open over the time slots.
    if (
        await page
            .getByRole("grid")
            .last()
            .isVisible()
            .catch(() => false)
    ) {
        await sheet.getByText("When", { exact: true }).first().click();
        await page.waitForTimeout(400);
    }
    let slot = sheet.getByRole("button", { name: v.time, exact: true });
    if (!(await slot.isVisible().catch(() => false))) {
        slot = sheet.getByRole("button", { name: /^\d{1,2}:\d{2} (AM|PM)$/ }).first();
        console.warn(`      slot ${v.time} not free, using ${await slot.innerText()}`);
    }
    await a.click(slot);
    await beats.afterTime?.();
    if (v.remind) {
        const remind = sheet
            .getByRole("button", { name: v.remind })
            .or(sheet.getByRole("radio", { name: v.remind }))
            .first();
        if (await remind.isVisible().catch(() => false)) await a.click(remind);
    }
    if (v.notes) await a.type(sheet.getByRole("textbox", { name: "Visit notes" }), v.notes);
    await a.click(sheet.getByRole("button", { name: "Schedule visit" }));
    await sheet.waitFor({ state: "hidden", timeout: 20_000 });
}

/** Filter the board to one client so their card is rendered (the board virtualizes long columns). */
export async function focusCard(a: Actor, client: string): Promise<void> {
    const { page } = a;
    const more = page.getByRole("button", { name: `More actions for ${client}` }).first();
    const box = await more.boundingBox().catch(() => null);
    const onScreen =
        box &&
        box.y > 0 &&
        box.y + box.height < page.viewportSize()!.height &&
        box.x > 0 &&
        box.x + box.width < page.viewportSize()!.width;
    if (onScreen) return;
    const search = page.getByPlaceholder(/Search clients or properties/).first();
    await a.type(search, client, { clear: true });
    await more.waitFor({ timeout: 15_000 });
}

async function cardMenu(a: Actor, client: string, item: string | RegExp): Promise<void> {
    const { page } = a;
    await focusCard(a, client);
    await a.click(page.getByRole("button", { name: `More actions for ${client}` }).first());
    await a.click(page.getByRole("menuitem", { name: item }));
}

/** Move a deal on the pipeline board through its card menu. */
export async function moveDeal(
    a: Actor,
    d: DealInput,
    extra: {
        note?: string;
        visit?: VisitInput;
        offer?: number;
        finalPrice?: "listed" | "offer";
        lostReason?: string;
        timeZone: string;
    },
): Promise<void> {
    const { page } = a;
    const modal = () => page.getByRole("dialog").last();
    switch (d.stage) {
        case "New":
            return;
        case "Contacted": {
            await cardMenu(a, d.client, "Move to contacted");
            if (extra.note)
                await a.type(modal().getByRole("textbox", { name: /^Note/ }), extra.note);
            await a.click(modal().getByRole("button", { name: "Move deal" }));
            break;
        }
        case "Site visit": {
            await cardMenu(a, d.client, "Move to site visit");
            await fillVisitForm(
                a,
                extra.visit ?? { day: "tomorrow", time: "11:00 AM" },
                extra.timeZone,
            );
            break;
        }
        case "Negotiation": {
            await cardMenu(a, d.client, /^(Record offer|Update offer)$/);
            const m = modal();
            await m.waitFor();
            await a.type(m.locator("#offer-amount"), String(extra.offer ?? 0));
            await a.click(m.getByRole("button", { name: /^Save offer/ }));
            await m.waitFor({ state: "hidden", timeout: 15_000 });
            break;
        }
        case "Sold":
        case "Rented": {
            const label = d.stage === "Sold" ? "Mark as sold" : "Mark as rented";
            await cardMenu(a, d.client, label);
            const m = modal();
            await m.waitFor();
            if (extra.finalPrice === "offer")
                await a.click(m.getByRole("radio", { name: /client's offer/i }));
            await a.click(m.getByRole("button", { name: new RegExp(`^${label}`) }));
            await m.waitFor({ state: "hidden", timeout: 15_000 });
            break;
        }
        case "Lost": {
            await cardMenu(a, d.client, "Mark as lost");
            const m = modal();
            await m.waitFor();
            const reason = extra.lostReason ?? "Couldn't agree on price";
            await a.click(
                m.getByRole("radio", {
                    name: new RegExp(reason.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")),
                }),
            );
            await a.click(m.getByRole("button", { name: /^Mark as lost/ }));
            await m.waitFor({ state: "hidden", timeout: 15_000 });
            break;
        }
    }
    await page.waitForTimeout(1500);
}
