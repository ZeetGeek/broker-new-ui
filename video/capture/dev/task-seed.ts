/**
 * Seed the story tasks into a language's account: node capture/dev/task-seed.ts [en|hi]
 * Tasks come from capture/data/<lang>.ts (TASKS, `day` = days from today).
 */
import { writeFileSync } from "node:fs";
import { closeSession, openSession } from "../lib/browser.ts";
import type { Lang } from "../lib/config.ts";

const lang = (process.argv[2] ?? "en") as Lang;
const { TASKS } = (await import(`../data/${lang}.ts`)) as {
    TASKS: { day: number; text: string }[];
};

/** The tasks board names its columns "Today", "Tomorrow", then "Fri, 1 Jan" (app time zone: IST). */
const column = (day: number): string => {
    if (day === 0) return "Today";
    if (day === 1) return "Tomorrow";
    const d = new Date(Date.now() + day * 86_400_000);
    const part = (o: Intl.DateTimeFormatOptions) =>
        d.toLocaleString("en-GB", { ...o, timeZone: "Asia/Kolkata" });
    return `${part({ weekday: "short" })}, ${part({ day: "numeric" })} ${part({ month: "short" })}`;
};

const s = await openSession(lang);
const page = s.page;
await page.goto(`${s.baseUrl}/broker/tasks`);
await page.getByRole("navigation", { name: "Portal" }).waitFor();
await page.waitForLoadState("networkidle").catch(() => {});
for (const { day, text } of TASKS) {
    const col = column(day);
    const box = page.getByRole("textbox", { name: `Add a task to ${col}` });
    await box.click();
    await box.pressSequentially(text, { delay: 15 });
    await page.waitForTimeout(400);
    await page.keyboard.press("Enter");
    await page.waitForTimeout(1500);
    console.log("added", col, text);
}
await page.waitForLoadState("networkidle").catch(() => {});
await page.screenshot({ path: `capture/dev/out/task-seeded-${lang}.png` });
writeFileSync(`capture/dev/out/task-seeded-${lang}.yml`, await page.locator("main").ariaSnapshot());
await closeSession(s);
