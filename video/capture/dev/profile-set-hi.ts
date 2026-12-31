/** Fill the Hindi account's broker profile (name, Mumbai, bio): node capture/dev/profile-set-hi.ts */
import { closeSession, openSession } from "../lib/browser.ts";

const s = await openSession("hi", { headed: false });
const { page } = s;
const combo = async (name: string, query: string, option: RegExp) => {
    const box = page.getByRole("combobox", { name });
    await box.click();
    await page.keyboard.press("Control+A");
    await page.keyboard.type(query, { delay: 40 });
    await page.getByRole("option", { name: option }).first().click({ timeout: 20_000 });
};
try {
    await page.goto(`${s.baseUrl}/broker/profile`);
    await page.getByRole("textbox", { name: "Full name" }).waitFor({ timeout: 30_000 });
    await page.waitForTimeout(1500);
    await page.getByRole("textbox", { name: "Full name" }).fill("Rahul Sharma");
    await page.getByRole("textbox", { name: "Mobile number" }).fill("9000000199");
    await combo("State", "Maharashtra", /^Maharashtra$/);
    await combo("City", "Mumbai", /^Mumbai$/);
    await page.getByRole("textbox", { name: "Years of experience" }).fill("8");
    await page
        .getByRole("textbox", { name: "What you deal in" })
        .fill("Residential, flats, rentals");
    await page
        .getByRole("textbox", { name: "About you" })
        .fill(
            "Powai, Andheri, Bandra aur Chembur mein flat kharidne ya kiraye par lene ke liye. Aath saal se Mumbai ke parivaron ko sahi ghar dhoondhne mein madad.",
        );
    await page.screenshot({ path: "capture/dev/out/profile-hi-before.png", fullPage: true });
    const save = page.getByRole("button", { name: /^Save/ }).first();
    console.log("save button:", await save.textContent());
    await save.click();
    await page.waitForTimeout(4000);
    await page.screenshot({ path: "capture/dev/out/profile-hi-after.png", fullPage: true });
    console.log("profile saved");
} catch (e) {
    await page.screenshot({ path: "capture/dev/out/profile-set-hi-fail.png" }).catch(() => {});
    throw e;
} finally {
    await closeSession(s);
}
