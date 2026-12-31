import { goto } from "../../flows/common.ts";
import type { SceneScript } from "../../lib/scene.ts";

/** Scene 4 — "Your day on one screen": the dashboard. */
const scene: SceneScript = {
    clock: "2026-12-31T16:47:00+05:30",
    async setup({ a, baseUrl }) {
        await goto(a, baseUrl, "/broker/dashboard");
        await a.page.getByRole("heading", { name: "Your next visit" }).waitFor();
        await a.page.waitForTimeout(1500);
    },
    async run({ a, page, cues, until }) {
        const tile = (name: RegExp) => page.getByRole("link", { name });
        const strip = page.getByRole("list", { name: "Your work overview" });

        await until(cues.at("आज की साइट विज़िट") - 0.6);
        await a.markTarget("focus", strip);
        await a.hover(tile(/^Visits today/));
        await until(cues.at("जिन फ़ॉलो-अप"));
        await a.hover(tile(/^Overdue tasks/));
        await until(cues.at("आपकी हर खुली डील"));
        await a.hover(tile(/^Active deals/));

        await until(cues.at("आपकी अगली विज़िट") - 0.3);
        const next = page
            .getByRole("article")
            .filter({ has: page.getByRole("heading", { name: "Your next visit" }) });
        await a.markTarget("focus", next);
        await a.hover(
            next
                .getByRole("heading", { level: 3 })
                .or(next.getByText(/Bandra|Lokhandwala/).first())
                .first(),
        );
        await until(cues.at("क्लाइंट बस एक क्लिक") - 0.4);
        await a.hover(next.getByRole("button", { name: /^Call / }));

        await until(cues.at("अब अपना दिन") - 0.2);
        a.mark("focus-end");
        await a.moveTo(1180, 640);
        await a.scroll(1000, 2600);
    },
};
export default scene;
