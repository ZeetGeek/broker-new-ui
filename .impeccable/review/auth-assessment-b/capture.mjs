import { createRequire } from "node:module";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(
  pathToFileURL(
    path.resolve(".impeccable/review/auth-assessment-b/node_modules/playwright/package.json"),
  ).href,
);
const { chromium } = require("playwright");

const outDir = path.resolve(".impeccable/review/auth-assessment-b");
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
const out = { mutation: null, pages: [], console: [], liveInject: null, busyCapture: null };

page.on("console", (msg) => {
  const t = msg.text();
  if (/impeccable/i.test(t) || msg.type() === "error") {
    out.console.push({ type: msg.type(), text: t.slice(0, 800) });
  }
});

await page.goto("http://localhost:3000/login", { waitUntil: "networkidle", timeout: 60000 });

try {
  const titleBefore = await page.title();
  await page.evaluate(() => {
    document.title = "IMPECCABLE_MUTATION_PROBE";
  });
  const titleAfter = await page.title();
  const scriptOk = await page.evaluate(() => {
    const s = document.createElement("script");
    s.id = "impeccable-mutation-probe";
    s.textContent = "window.__impeccableMutationProbe = true;";
    document.documentElement.appendChild(s);
    return !!window.__impeccableMutationProbe;
  });
  out.mutation = {
    available: titleAfter === "IMPECCABLE_MUTATION_PROBE" && scriptOk,
    titleBefore,
    titleAfter,
    scriptOk,
  };
  await page.evaluate(() => {
    document.title = "YesBroker";
    document.getElementById("impeccable-mutation-probe")?.remove();
  });
} catch (e) {
  out.mutation = { available: false, error: String(e) };
}

await page.screenshot({ path: path.join(outDir, "login-390.png"), fullPage: true });
out.pages.push("login");

await page.goto("http://localhost:3000/register", {
  waitUntil: "networkidle",
  timeout: 60000,
});
await page.waitForTimeout(1500);
await page.screenshot({ path: path.join(outDir, "register-390.png"), fullPage: true });
out.pages.push("register");

await page.goto("http://localhost:3000/forgot-password", {
  waitUntil: "networkidle",
  timeout: 60000,
});
await page.screenshot({
  path: path.join(outDir, "forgot-password-390.png"),
  fullPage: true,
});
out.pages.push("forgot-password");

try {
  const email = page.locator('input[type="email"], input[name="email"]').first();
  if ((await email.count()) > 0) {
    await email.fill("probe@example.com");
    const btn = page.getByRole("button", { name: /send|reset|continue|submit/i }).first();
    if ((await btn.count()) > 0) {
      await btn.click({ noWaitAfter: true }).catch(() => {});
      await page.waitForTimeout(500);
      await page.screenshot({
        path: path.join(outDir, "forgot-password-busy-attempt-390.png"),
        fullPage: true,
      });
      const busyText = await page.locator("text=/Sending reset link/i").count();
      out.busyCapture = { found: busyText > 0 };
      out.pages.push("forgot-password-busy-attempt");
    }
  }
} catch (e) {
  out.busyCapture = { error: String(e) };
}

if (out.mutation?.available) {
  try {
    const healthRes = await fetch("http://127.0.0.1:8400/health");
    const health = healthRes.status;
    const healthBody = await healthRes.text().catch(() => "");
    out.liveInject = { health, healthBody: healthBody.slice(0, 200) };
    if (health === 200) {
      await page.goto("http://localhost:3000/forgot-password", {
        waitUntil: "networkidle",
        timeout: 60000,
      });
      const consoleBefore = out.console.length;
      await page.addScriptTag({ url: "http://127.0.0.1:8400/detect.js" });
      await page.waitForTimeout(3000);
      await page.screenshot({
        path: path.join(outDir, "forgot-password-detect-overlay-390.png"),
        fullPage: true,
      });
      const badge = await page.locator("text=/\\d+ issues?/i").allTextContents();
      out.liveInject.badgeTexts = badge;
      out.liveInject.consoleAfterInject = out.console.slice(consoleBefore);
      out.pages.push("forgot-password-detect-overlay");
    }
  } catch (e) {
    out.liveInject = { ...(out.liveInject || {}), error: String(e) };
  }
}

await writeFile(path.join(outDir, "capture-result.json"), JSON.stringify(out, null, 2));
console.log(JSON.stringify(out, null, 2));
await browser.close();
