import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
await s.page.goto(`${s.baseUrl}/broker/properties/new`);
await s.page.getByRole("heading", { name: "Basics", level: 1 }).waitFor();
await s.page
    .getByRole("button", { name: "Media & clients" })
    .click()
    .catch(() => {});
await s.page.waitForTimeout(2500);
const info = await s.page.$$eval("input[type=file]", (els) =>
    els.map((e) => ({
        multiple: (e as HTMLInputElement).multiple,
        accept: e.getAttribute("accept"),
        aria: e.getAttribute("aria-label"),
        id: e.id,
        name: e.getAttribute("name"),
        parent: e.parentElement?.textContent?.slice(0, 60),
    })),
);
console.log(JSON.stringify(info, null, 1));
console.log("heading:", await s.page.getByRole("heading", { level: 1 }).first().innerText());
await closeSession(s);
