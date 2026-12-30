import { goto } from "../../flows/common.ts";
import type { SceneScript } from "../../lib/scene.ts";

/** Scene 4 — "Your day on one screen": the dashboard. */
const scene: SceneScript = {
    clock: "2026-12-30T16:47:00+05:30",
    async setup({ a, baseUrl }) {
        await goto(a, baseUrl, "/broker/dashboard");
        await a.page.getByRole("heading", { name: "Your next visit" }).waitFor();
        await a.page.waitForTimeout(1500);
    },
    async run({ a, page, cues, until }) {
        const tile = (name: RegExp) => page.getByRole("link", { name });
        const strip = page.getByRole("list", { name: "Your work overview" });

        await until(cues.at("Today's showings") - 0.6);
        await a.markTarget("focus", strip);
        await a.hover(tile(/^Visits today/));
        await until(cues.at("The follow-ups"));
        await a.hover(tile(/^Overdue tasks/));
        await until(cues.at("Every deal"));
        await a.hover(tile(/^Active deals/));

        await until(cues.at("Your next showing") - 0.3);
        const next = page
            .getByRole("article")
            .filter({ has: page.getByRole("heading", { name: "Your next visit" }) });
        await a.markTarget("focus", next);
        await a.hover(
            next
                .getByRole("heading", { level: 3 })
                .or(next.getByText(/Zilker|Travis/).first())
                .first(),
        );
        await until(cues.at("one click away") - 0.4);
        await a.hover(next.getByRole("button", { name: /^Call / }));

        await until(cues.at("No more piecing") - 0.2);
        a.mark("focus-end");
        await a.moveTo(1180, 640);
        await a.scroll(1000, 2600);
    },
};
export default scene;
