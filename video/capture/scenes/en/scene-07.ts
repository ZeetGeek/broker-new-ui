import { SARAH } from "../../data/en.ts";
import { openPipeline } from "../../flows/deal.ts";
import type { SceneScript } from "../../lib/scene.ts";

/** Visit day for the story: the coming Saturday. */
const SATURDAY = /January 2nd, 2027/;
const TIME = "11:00 AM";

/** Scene 7 — the pipeline, and the showing you don't miss: drag Sarah to Site visit, book Saturday. */
const scene: SceneScript = {
    async setup({ a, baseUrl, page }) {
        await openPipeline(a, baseUrl);
        await page
            .getByRole("article", { name: new RegExp(`^${SARAH.name} on`) })
            .waitFor({ timeout: 20_000 });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.mouse.move(720, 600);
        await page.waitForTimeout(1200);
    },
    async run({ a, page, beat }) {
        const column = (name: string) => page.getByRole("region", { name, exact: true });
        const heading = (name: string) => column(name).getByRole("heading", { name, level: 2 });

        await beat("Every deal", 0.2);
        // Mark without scrolling: scrolling the tall board would hide the stage headers.
        a.mark(
            "focus",
            (await page.getByRole("region", { name: "Pipeline stages" }).boundingBox()) ??
                undefined,
        );
        await beat("New.", 0.3);
        await a.hover(heading("New"));
        await beat("Contacted.", 0.1);
        await a.hover(heading("Contacted"));
        await beat("Site visit.", 0.1);
        await a.hover(heading("Site visit"));
        await beat("Negotiation.", 0.1);
        await a.hover(heading("Negotiation"));
        await beat("and how much", 0.3);
        const total = column("Site visit")
            .getByText(/^\$[\d.,]+[KM]?$/)
            .first();
        await a.hover(total);
        await a.hold(900);

        await beat("Sarah wants", 0.2);
        a.mark("focus-end");
        const card = page.getByRole("article", { name: new RegExp(`^${SARAH.name} on`) });
        const handle = page.getByRole("group", {
            name: new RegExp(`^Reorder or move ${SARAH.name}`),
        });
        await a.hover(card.getByRole("heading", { level: 3 }));
        await beat("Drag her deal", 0.3);
        // Grab the empty strip right of the For sale badge (buttons and links don't start a drag).
        await a.drag(handle, column("Site visit"), { x: -120, y: 40 });

        const sheet = page
            .getByRole("dialog")
            .filter({ has: page.getByRole("heading", { name: "Schedule a visit" }) });
        await sheet.waitFor({ timeout: 20_000 });
        await a.offCamera(async () => {
            await page.waitForTimeout(600);
        });
        await beat("Pick Saturday", 0.5);
        await a.click(sheet.getByRole("button", { name: /^Visit date/ }));
        await a.click(page.getByRole("grid").last().getByRole("button", { name: SATURDAY }));
        await page.waitForTimeout(500);
        await beat("Pick a time", 0.4);
        await a.click(sheet.getByRole("button", { name: "30 min", exact: true }));
        await page.waitForTimeout(400);
        let slot = sheet.getByRole("button", { name: TIME, exact: true });
        const free = await slot.waitFor({ timeout: 6000 }).then(
            () => true,
            () => false,
        );
        if (!free) {
            slot = sheet.getByRole("button", { name: /^\d{1,2}:\d{2} AM$/ }).first();
            console.warn(`      ${TIME} not free, using ${await slot.innerText()}`);
        }
        await a.click(slot);
        await beat("Set a reminder", 0.2);
        // A reminder (30 minutes before) is on by default: point at it.
        const reminders = sheet.getByRole("list", { name: "Selected reminders" });
        await a.markTarget("focus", sheet.getByRole("region", { name: "Remind me" }));
        await a.hover(reminders.getByText(/before/).first());
        await a.hold(700);
        a.mark("focus-end");
        await a.click(sheet.getByRole("button", { name: "Schedule visit" }));
        await a.offCamera(() => sheet.waitFor({ state: "hidden", timeout: 20_000 }));
        await beat("And this time", 0.3);
        await a.markTarget("focus", card);
        await a.hover(
            card
                .getByText(/Sat|2 Jan/)
                .first()
                .or(card.getByRole("heading", { level: 3 }))
                .first(),
        );
        await a.hold(1500);
    },
};
export default scene;
