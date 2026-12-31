import { NEHA as SARAH, NEHA_OFFER } from "../../data/hi.ts";
import { openPipeline } from "../../flows/deal.ts";
import type { SceneScript } from "../../lib/scene.ts";

const OFFER = String(NEHA_OFFER);

/** Scene 9 — "The yes, and what it's worth": offer, mark sold, then the earnings page. */
const scene: SceneScript = {
    async setup({ a, baseUrl, page }) {
        await openPipeline(a, baseUrl);
        await page
            .getByRole("region", { name: "Site visit", exact: true })
            .getByRole("article", { name: new RegExp(`^${SARAH.name} on`) })
            .waitFor({ timeout: 20_000 });
        await page.evaluate(() => window.scrollTo(0, 0));
        await page.mouse.move(720, 600);
        await page.waitForTimeout(1200);
    },
    async run({ a, page, beat }) {
        const column = (name: string) => page.getByRole("region", { name, exact: true });
        const card = page.getByRole("article", { name: new RegExp(`^${SARAH.name} on`) });
        const handle = page.getByRole("group", {
            name: new RegExp(`^Reorder or move ${SARAH.name}`),
        });
        const modal = () => page.getByRole("dialog").last();

        await beat("नेहा ऑफ़र", 0.2);
        await a.hover(card.getByRole("heading", { level: 3 }));
        await beat("डील को नेगोशिएशन", 0.3);
        await a.drag(handle, column("Negotiation"), { x: -120, y: 40 });
        await modal().waitFor({ timeout: 20_000 });
        await beat("और ऑफ़र रिकॉर्ड", 0.4);
        await a.type(modal().locator("#offer-amount"), OFFER, { clear: true });
        await a.click(modal().getByRole("button", { name: /^Save offer/ }));
        await a.offCamera(() => modal().waitFor({ state: "hidden", timeout: 15_000 }));

        await beat("और जब वो", 0.2);
        await a.click(page.getByRole("button", { name: `More actions for ${SARAH.name}` }).first());
        await beat("सोल्ड मार्क", 0.4);
        await a.click(page.getByRole("menuitem", { name: "Mark as sold" }));
        await modal().waitFor();
        await beat("फ़ाइनल प्राइस", 0.3);
        await a.click(modal().getByRole("radio", { name: /client's offer/i }));
        await a.click(modal().getByRole("button", { name: /^Mark as sold/ }));
        await a.offCamera(async () => {
            await modal().waitFor({ state: "hidden", timeout: 15_000 });
            // The "Marked as sold" toast sits over the nav links: wait for it to go.
            await page
                .getByText("Marked as sold")
                .first()
                .waitFor({ state: "hidden", timeout: 15_000 })
                .catch(() => {});
            await page.waitForTimeout(300);
        });

        // Earnings
        await beat("ओजेंटली आपका कमीशन", 0.6);
        await a.click(
            page
                .getByRole("navigation", { name: "Portal" })
                .getByRole("link", { name: "Earnings" }),
        );
        await a.offCamera(async () => {
            await page
                .getByRole("heading", { name: /^Earnings/, level: 1 })
                .waitFor({ timeout: 20_000 });
            await page.waitForLoadState("networkidle").catch(() => {});
        });
        const hero = page.getByText(/^₹[\d.,]+(\s?(lakh|crore|L|Cr))?$/).first();
        await beat("आपकी कमाई", 0.2);
        await a.markTarget(
            "focus",
            hero.locator("xpath=ancestor::*[self::section or self::article][1]"),
        );
        await a.hover(hero);
        await beat("डील दर डील", 0.3);
        a.mark("focus-end");
        await a.hover(page.getByText("Sold", { exact: true }).first());
        await beat("इलाक़ा दर", 0.4);
        await a.moveTo(960, 560);
        await a.scroll(520, 1000);
        await a.hover(page.getByRole("heading", { name: "Earnings by area" }));
        await beat("आपका विन रेट", 0.6);
        await a.scroll(-520, 900);
        await a.hover(page.getByText("Win rate", { exact: true }).first());
        await beat("और पाइपलाइन में", 0.5);
        await a.moveTo(1180, 560);
        await a.scroll(520, 900);
        await a.hover(page.getByRole("heading", { name: "Money in your pipeline" }));
        await beat("आख़िरकार", 0.8);
        await a.scroll(-520, 1100);
        await a.markTarget(
            "focus",
            hero.locator("xpath=ancestor::*[self::section or self::article][1]"),
        );
        await a.hover(hero);
        await beat("असली क़ीमत", 0.2);
        await a.hold(1200);
    },
};
export default scene;
