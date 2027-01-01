/** Contact sheet of stills: node capture/dev/sheet.ts out.jpg a.jpg b.jpg ... (3 per row, 640 wide each). */
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const [out, ...files] = process.argv.slice(2);
const imgs = files
    .map(
        (f) =>
            `<figure><img src="data:image/jpeg;base64,${fs.readFileSync(f).toString("base64")}"><figcaption>${path.basename(f)}</figcaption></figure>`,
    )
    .join("");
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 400 } });
await page.setContent(
    `<style>body{margin:0;display:grid;grid-template-columns:repeat(3,640px);background:#000;font:14px sans-serif;color:#fff}figure{margin:0;position:relative}img{width:640px;display:block}figcaption{position:absolute;left:4px;top:2px;background:#000a;padding:1px 4px}</style>${imgs}`,
);
await page.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 82 });
await browser.close();
