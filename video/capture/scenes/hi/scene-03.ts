import { ACCOUNTS } from "../../lib/config.ts";
import type { SceneScript } from "../../lib/scene.ts";

/** Shown on camera instead of the real login; the sign-up API is mocked so no account is made. */
const DEMO_EMAIL = "rahul@sharmahomes.in";

/**
 * Scene 3 — "Getting started": country, sign-up form, check-your-email, email verified, then the
 * dashboard. Sign-up and verification are answered by mocks; the real sign-in happens off camera.
 */
const scene: SceneScript = {
    signedIn: false,
    async setup({ page, baseUrl }) {
        await page.route("**/auth/register", (route) =>
            route.fulfill({
                status: 201,
                contentType: "application/json",
                body: JSON.stringify({
                    message: "Account created. Check your email to verify it.",
                    verificationEmailSent: true,
                    user: { id: "demo", email: DEMO_EMAIL, role: "broker", emailVerified: false },
                }),
            }),
        );
        await page.route("**/auth/verify-email?**", (route) =>
            route.fulfill({
                status: 200,
                contentType: "application/json",
                body: JSON.stringify({ message: "Email verified" }),
            }),
        );
        await page.goto(`${baseUrl}/register`);
        await page.getByRole("heading", { name: "Create an account" }).waitFor();
        await page.waitForLoadState("networkidle").catch(() => {});
        await page.mouse.move(720, 600);
        await page.waitForTimeout(1000);
    },
    async run({ a, page, baseUrl, lang, beat }) {
        await beat("वो देश चुनिए", 0.4);
        await a.pick(page.getByRole("combobox", { name: "Country" }), "India", /(^|\s)India$/, {
            cutWait: true,
        });
        await beat("ताकि प्राइस", 0.2);
        await a.hover(page.getByText("You will see listings and prices from this country."));
        await a.hold(500);
        await a.click(page.getByRole("button", { name: "Continue" }));
        await page.getByRole("heading", { name: "Sign up", level: 1 }).waitFor();

        await beat("गूगल से साइन अप", 0.4);
        await a.hover(page.getByRole("button", { name: "Sign up with Google" }));
        await beat("या अपने ईमेल से", 0.2);
        await a.type(page.getByRole("textbox", { name: "Email" }), DEMO_EMAIL);
        await a.click(page.getByRole("button", { name: "Generate password" }));
        await a.hold(400);
        await a.click(page.getByRole("button", { name: "Sign up", exact: true }));
        await a.offCamera(async () => {
            await page.waitForURL(/verify-pending/, { timeout: 20_000 });
            await page.waitForLoadState("networkidle").catch(() => {});
            await page.waitForTimeout(500);
        });
        await beat("ईमेल कन्फ़र्म", 0.2);
        await a.hover(page.getByRole("heading", { level: 1 }));
        await a.hold(900);
        await a.offCamera(async () => {
            await page.goto(`${baseUrl}/auth/verify-email?token=demo`);
            await page.waitForLoadState("networkidle").catch(() => {});
            await page.waitForTimeout(800);
        });
        await a.hold(1200);

        // Real sign-in, off camera (keeps the real email out of the video).
        await a.offCamera(async () => {
            const account = ACCOUNTS[lang];
            await page.goto(`${baseUrl}/login`);
            await page.getByRole("textbox", { name: "Email" }).fill(account.email);
            await page.getByRole("textbox", { name: "Password" }).fill(account.password);
            await page.getByRole("button", { name: "Sign in", exact: true }).click();
            await page.waitForURL(/\/broker\//, { timeout: 30_000 });
            await page.getByRole("navigation", { name: "Portal" }).waitFor({ timeout: 30_000 });
            await page.waitForLoadState("networkidle").catch(() => {});
            await page.waitForTimeout(1500);
        });
        await beat("और आप अंदर", 0.1);
        await a.moveTo(900, 420);
        await beat("पहले साठ दिन", 0.2);
        await a.hold(800);
    },
};
export default scene;
