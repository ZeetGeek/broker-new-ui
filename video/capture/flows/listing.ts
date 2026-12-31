import { resolve } from "node:path";

import type { Actor } from "../lib/actor.ts";
import { ROOT } from "../lib/config.ts";

import { button, combo, goto, setStepper, spin, textbox } from "./common.ts";

export type ListingInput = {
    listingFor: "Sell" | "Rent" | "Both";
    propertyType: string;
    /** Defaults to the US story world (Texas / Austin). */
    state?: string;
    city?: string;
    locality: string;
    pin: string;
    project: string;
    street: string;
    landmark: string;
    bhk: number;
    baths: number;
    title: string;
    description: string;
    ageYears: number;
    condition: string;
    areaSqft: number;
    carpetSqft: number;
    floor?: number;
    totalFloors?: number;
    price?: number;
    commissionPct?: number;
    rent?: number;
    rentCommission?: number;
    furnishing: "Unfurnished" | "Semi-furnished" | "Fully furnished";
    amenities: string[];
    photos: string[];
    owner: string;
};

/** Optional hooks so a scene can hold or mark moments while the same flow runs. */
export type ListingBeats = {
    afterBasics?: () => Promise<void>;
    afterProperty?: () => Promise<void>;
    onCommission?: () => Promise<void>;
    afterAmenities?: () => Promise<void>;
    beforePublish?: () => Promise<void>;
};

const step = (a: Actor, name: string) =>
    a.page.getByRole("heading", { name, level: 1 }).waitFor({ timeout: 20_000 });

/** My listings → Add listing → Full details → Publish. */
export async function addListing(
    a: Actor,
    baseUrl: string,
    l: ListingInput,
    beats: ListingBeats = {},
): Promise<void> {
    const { page } = a;
    await goto(a, baseUrl, "/broker/properties/new");
    await step(a, "Basics");
    const fresh = button(page, "Start fresh");
    if (await fresh.isVisible()) {
        await fresh.click();
        const confirm = page.getByRole("button", { name: /start fresh|clear|discard/i }).last();
        if (await confirm.isVisible().catch(() => false)) await confirm.click();
        await step(a, "Basics");
    }

    // 1. Basics
    if (l.listingFor !== "Sell") await a.choose(combo(page, "Listing for"), l.listingFor);
    await a.choose(combo(page, "Property type"), l.propertyType);
    await a.pick(combo(page, "State"), l.state ?? "Texas", l.state ?? "Texas");
    await a.pick(combo(page, "City"), l.city ?? "Austin", l.city ?? "Austin");
    await a.pick(combo(page, "Locality"), l.locality);
    await a.type(textbox(page, "PIN code"), l.pin);
    await a.type(textbox(page, "Project or society"), l.project);
    await a.type(textbox(page, "Street or road"), l.street);
    await a.type(textbox(page, "Nearby landmark"), l.landmark);
    await beats.afterBasics?.();
    await a.click(button(page, "Continue"));

    // 2. Property
    await step(a, "Property");
    await setStepper(a, "BHK", l.bhk);
    await setStepper(a, "Bathrooms", l.baths);
    await a.type(textbox(page, "Listing title"), l.title, { clear: true });
    await a.type(textbox(page, "Description"), l.description, { delay: 12 });
    const floorNo = spin(page, "Floor number");
    if (await floorNo.isVisible().catch(() => false)) {
        await a.type(floorNo, String(l.floor ?? 1));
        await a.type(spin(page, "Total floors"), String(l.totalFloors ?? 2));
    }
    await a.type(spin(page, "Property age"), String(l.ageYears));
    await a.choose(combo(page, "Property condition"), l.condition);
    await a.type(spin(page, "Area \\(sq ft\\)"), String(l.areaSqft));
    await a.type(spin(page, "Carpet area"), String(l.carpetSqft));
    await beats.afterProperty?.();
    await a.click(button(page, "Continue"));

    // 3. Price & deal
    await step(a, "Price & deal");
    if (l.price) {
        await a.type(textbox(page, "Expected price"), String(l.price));
        if (l.commissionPct !== undefined)
            await a.type(spin(page, "Sale commission"), String(l.commissionPct), { clear: true });
    }
    if (l.rent) {
        await a.type(textbox(page, "Monthly rent"), String(l.rent));
        await setStepper(a, "Months of rent", 2);
        await pickFirstDate(
            a,
            page
                .getByRole("button", { name: /Available from|Choose a date/ })
                .or(page.getByText("Choose a date"))
                .first(),
        );
        if (l.rentCommission !== undefined) {
            const field = textbox(page, "Rent commission")
                .or(spin(page, "Rent commission"))
                .first();
            await a.type(field, String(l.rentCommission), { clear: true });
        }
    }
    await beats.onCommission?.();
    await a.click(button(page, "Continue"));

    // 4. Amenities
    await page.getByRole("radio", { name: l.furnishing }).waitFor({ timeout: 20_000 });
    await a.click(page.getByRole("radio", { name: l.furnishing }));
    for (const amenity of l.amenities) {
        let chip = button(page, amenity);
        if (!(await chip.isVisible().catch(() => false))) {
            const more = page.getByRole("button", { name: /^Show \d+ more/ }).last();
            if (await more.isVisible().catch(() => false)) await a.click(more);
            chip = button(page, amenity);
        }
        if (await chip.isVisible().catch(() => false)) {
            await chip.scrollIntoViewIfNeeded().catch(() => {});
            await page.waitForTimeout(300);
            await a.click(chip).catch(() => chip.click({ force: true }));
            await page.waitForTimeout(600); // chips reflow into "Selected"
        } else
            console.warn(`      amenity "${amenity}" not offered for ${l.propertyType}, skipped`);
    }
    await beats.afterAmenities?.();
    await a.click(button(page, "Continue"));

    // 5. Media & clients
    await page.getByRole("heading", { name: "Property photos" }).waitFor({ timeout: 20_000 });
    if (l.photos.length)
        await addPhotos(
            a,
            l.photos.map((p) => resolve(ROOT, "..", p)),
        );
    await attachOwner(a, l.owner);
    await beats.beforePublish?.();
    await a.click(page.getByRole("button", { name: "Publish", exact: true }).last());
    await page.waitForURL((url) => !url.pathname.endsWith("/properties/new"), { timeout: 60_000 });
}

/** Open a date field and choose the first selectable day (today or the next open day). */
async function pickFirstDate(a: Actor, field: import("playwright").Locator): Promise<void> {
    const { page } = a;
    await a.click(field);
    const grid = page.getByRole("grid").last();
    await grid.waitFor({ timeout: 10_000 });
    const today = grid
        .locator("[aria-current=date], [data-today], .rdp-today")
        .locator("xpath=descendant-or-self::button")
        .first();
    const day = (await today.isVisible().catch(() => false))
        ? today
        : grid.locator("button:not([disabled])").first();
    await page.waitForTimeout(500); // popover settles before the day is clickable
    await a.click(day).catch(() => day.click({ force: true }));
    await page.waitForTimeout(400);
    if (await grid.isVisible().catch(() => false)) await page.keyboard.press("Escape");
}

/**
 * First photo is the cover, the rest are property photos. Files go straight to the hidden inputs
 * (no OS dialog); on camera the cursor rests on each drop zone while they upload.
 */
async function addPhotos(a: Actor, files: string[]): Promise<void> {
    const { page } = a;
    const inputs = await photoInputs(page);
    await a.hover(page.getByRole("button", { name: "Upload cover" }));
    await inputs.cover.setInputFiles(files[0]);
    await waitForPhotos(page, 1);
    await a.pause(800);
    await a.hover(page.getByRole("button", { name: "Add property photos" }));
    await inputs.photos.setInputFiles(files.slice(1));
    await waitForPhotos(page, files.length);
    await a.pause(1200);
}

/** The hidden cover and gallery file inputs on the Media step. */
export async function photoInputs(page: import("playwright").Page) {
    const inputs = page.locator("input[type=file]");
    const info = await inputs.evaluateAll((els) =>
        els.map((e) => ({
            multiple: (e as HTMLInputElement).multiple,
            aria: e.getAttribute("aria-label") ?? "",
            text: e.closest("label,div")?.textContent ?? "",
        })),
    );
    let coverIndex = info.findIndex(
        (i) =>
            !i.multiple &&
            /upload cover|cover image/i.test(i.text) &&
            !/listing preview/i.test(i.text),
    );
    if (coverIndex < 0) coverIndex = info.findIndex((i) => /cover/i.test(i.aria));
    const photosIndex = info.findIndex((i) => i.multiple);
    if (coverIndex < 0 || photosIndex < 0)
        throw new Error(`Photo inputs not found: ${JSON.stringify(info)}`);
    return { cover: inputs.nth(coverIndex), photos: inputs.nth(photosIndex) };
}

export async function waitForPhotos(page: import("playwright").Page, count: number): Promise<void> {
    const text = count === 1 ? /1 of 10 added|cover added/i : new RegExp(`${count} of 10 added`);
    await page
        .getByText(text)
        .first()
        .waitFor({ timeout: 60_000 })
        .catch(() => {});
}

export async function attachOwner(
    a: Actor,
    owner: string,
    opts: { search?: boolean } = {},
): Promise<void> {
    const { page } = a;
    await a.click(button(page, "Choose an owner"));
    const dialog = page
        .getByRole("dialog")
        .filter({ has: page.getByRole("heading", { name: "Select owner" }) });
    await dialog.waitFor({ timeout: 15_000 });
    const row = () =>
        dialog
            .locator("label, [role=radio], [role=option], [role=button], button, li")
            .filter({ hasText: owner })
            .last();
    // search: false clicks the owner straight from the list when it's already shown.
    const listed = await row()
        .waitFor({ timeout: 4000 })
        .then(
            () => true,
            () => false,
        );
    if ((opts.search ?? true) || !listed) {
        const search = dialog
            .getByRole("textbox")
            .or(dialog.getByRole("searchbox"))
            .or(dialog.getByRole("combobox"))
            .first();
        if (await search.isVisible().catch(() => false)) await a.type(search, owner);
        await page.waitForTimeout(800);
    }
    await a.click(row());
    await page.waitForTimeout(300);
    if (await dialog.isVisible().catch(() => false)) {
        const confirm = dialog
            .getByRole("button", { name: /^(Attach|Done|Select|Confirm|Use)/ })
            .first();
        if (await confirm.isVisible().catch(() => false)) await a.click(confirm);
    }
    await a.offCamera(async () => {
        await dialog.waitFor({ state: "hidden", timeout: 10_000 });
        await page.getByText(owner).first().waitFor({ timeout: 10_000 });
    });
}
