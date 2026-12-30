import { Actor } from "../lib/actor.ts";
import { closeSession, openSession } from "../lib/browser.ts";
import { combo, goto, textbox } from "../flows/common.ts";
const s = await openSession("en");
const a = new Actor(s.page);
const page = s.page;
await goto(a, s.baseUrl, "/broker/contacts");
await a.click(page.getByRole("tab", { name: /^Clients/ }));
await a.click(page.getByRole("button", { name: /^Add client/ }).first());
await page.getByRole("heading", { name: "Add client" }).waitFor();
await a.type(textbox(page, "Full name"), "Debug Person");
await a.pick(combo(page, "City"), "Austin", "Austin");
await page.screenshot({ path: "capture/dev/out/client-city.png" });
await a.pick(combo(page, "Preferred area"), "Zilker");
await page.waitForTimeout(1500);
await combo(page, "Preferred area").scrollIntoViewIfNeeded();
await page.screenshot({ path: "capture/dev/out/client-area.png" });
console.log(
    await page
        .locator("[role=dialog]")
        .last()
        .ariaSnapshot()
        .then((t) =>
            t
                .split("\n")
                .filter((l) => /area|Zilker|City|invalid|Remove/i.test(l))
                .join("\n"),
        ),
);
await closeSession(s);
