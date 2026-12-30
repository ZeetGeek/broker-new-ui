import { closeSession, openSession } from "../lib/browser.ts";
const s = await openSession("en");
const page = s.page;
for (const status of ["draft", "published", "all"]) {
    await page.goto(`${s.baseUrl}/broker/my-listings?status=${status}`);
    await page.getByRole("navigation", { name: "Portal" }).waitFor();
    await page.waitForLoadState("networkidle").catch(() => {});
    await page.waitForTimeout(1500);
    const heads = await page
        .locator("main")
        .getByRole("button", { name: /BHK|Bath/ })
        .allInnerTexts();
    const status_ = await page
        .getByRole("combobox", { name: /^Status/ })
        .innerText()
        .catch(() => "?");
    const maple = await page.getByText(/Maple/).count();
    console.log(
        status,
        "|",
        status_.replace(/\n/g, " "),
        "| cards:",
        heads.length,
        "| maple mentions:",
        maple,
        "| url",
        page.url(),
    );
}
await page.screenshot({ path: "capture/dev/out/find-listing.png" });
await closeSession(s);
