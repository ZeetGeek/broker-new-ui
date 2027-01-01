import { goto } from "../../flows/common.ts";
import type { SceneScript } from "../../lib/scene.ts";

const TASK = "Send Sarah the floor plan tomorrow 9am";

/** Scene 8 — "Keep every promise": type a task in plain words; the date sets itself. */
const scene: SceneScript = {
    async setup({ a, baseUrl, page }) {
        await goto(a, baseUrl, "/broker/tasks");
        await page.getByRole("region", { name: "Task planner" }).waitFor({ timeout: 20_000 });
        if (
            await page
                .getByText("Send Sarah the floor plan")
                .first()
                .isVisible()
                .catch(() => false)
        ) {
            throw new Error(
                "The floor-plan task already exists. Delete it before re-recording scene 8.",
            );
        }
        await page.mouse.move(720, 600);
        await page.waitForTimeout(1000);
    },
    async run({ a, page, beat }) {
        const planner = page.getByRole("tabpanel", { name: "Planner days" });
        const box = page.getByRole("textbox", { name: "Add a task to Tomorrow" });
        const tomorrow = planner.getByRole("region").filter({ has: box });

        await beat("And all those", 0.2);
        a.mark("focus", (await planner.boundingBox()) ?? undefined);
        await a.hover(tomorrow.getByRole("heading", { level: 2 }));
        await beat("become tasks", 0.4);
        await a.click(box);
        await beat("Type it", 0.3);
        await a.type(box, TASK, { delay: 60 });
        await a.hold(500);
        await beat("Ogently sets", 0.3);
        await a.press("Enter");
        const task = page
            .getByRole("listitem", { name: /^Move Send Sarah the floor plan/ })
            .first();
        await task.waitFor({ timeout: 15_000 });
        await a.markTarget("focus", task);
        await a.hover(task);
        await beat("You keep", 0.2);
        await a.hold(900);
    },
};
export default scene;
