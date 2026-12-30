import type { Page } from "playwright";

import type { Actor } from "../lib/actor.ts";

export const combo = (page: Page, name: string) =>
    page.getByRole("combobox", { name: new RegExp(`^${name}`) });
export const textbox = (page: Page, name: string) =>
    page.getByRole("textbox", { name: new RegExp(`^${name}`) });
export const spin = (page: Page, name: string) =>
    page.getByRole("spinbutton", { name: new RegExp(`^${name}`) });
export const button = (page: Page, name: string, exact = true) =>
    page.getByRole("button", { name, exact });

/** Set a −/value/+ stepper (BHK, Bathrooms, …) to `n`. */
export async function setStepper(a: Actor, label: string, n: number): Promise<void> {
    const { page } = a;
    const group = page.getByRole("group", { name: new RegExp(`^${label}`) });
    const read = async () => Number((await group.innerText()).match(/\d+/)?.[0] ?? 0);
    const first = page.getByRole("button", { name: `Set ${label} to ${n === 0 ? 0 : 1}` });
    if ((await first.isVisible()) && (await read()) === 0 && n > 0) await a.click(first);
    const named = page.getByRole("button", { name: `Increase ${label}` });
    const plus = (await named.count()) ? named : group.getByRole("button").last();
    const minus = page
        .getByRole("button", { name: `Decrease ${label}` })
        .or(group.getByRole("button").first())
        .first();
    for (let guard = 0; guard < 12 && (await read()) < n; guard++) await a.click(plus);
    for (let guard = 0; guard < 12 && (await read()) > n; guard++) await a.click(minus);
}

/** Wait for a toast or heading text to confirm a save. */
export async function waitForText(
    page: Page,
    text: string | RegExp,
    timeout = 20_000,
): Promise<void> {
    await page.getByText(text).first().waitFor({ state: "visible", timeout });
}

export async function goto(a: Actor, baseUrl: string, path: string): Promise<void> {
    await a.page.goto(`${baseUrl}${path}`, { waitUntil: "domcontentloaded" });
    await a.page
        .getByRole("navigation", { name: "Portal" })
        .waitFor({ timeout: 30_000 })
        .catch(() => {});
    await a.page.waitForLoadState("networkidle", { timeout: 15_000 }).catch(() => {});
}
