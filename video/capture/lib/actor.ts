import type { Locator, Page } from "playwright";

import { VIEWPORT } from "./config.ts";
import type { Box, Recorder } from "./recorder.ts";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/**
 * Drives the page like a calm human (eased mouse moves, typed text, smooth scrolls) and logs each step
 * on the recorder's clock. Without a recorder it is a plain, faster automation helper (used for seeding).
 */
export class Actor {
    private mouse = { x: VIEWPORT.width / 2, y: VIEWPORT.height / 2 };
    readonly page: Page;
    private readonly recorder?: Recorder;
    /** 1 = natural speed for camera; lower is faster (seeding uses 0.15). */
    private readonly pace: number;
    private hidden = false;

    constructor(page: Page, recorder?: Recorder, pace?: number) {
        this.page = page;
        this.recorder = recorder;
        this.pace = pace ?? (recorder ? 1 : 0.15);
    }

    /** The recorder while the camera is rolling; undefined off camera or when seeding. */
    private get rec(): Recorder | undefined {
        return this.hidden ? undefined : this.recorder;
    }

    private t(): number {
        return this.rec?.now() ?? 0;
    }

    async pause(ms: number): Promise<void> {
        await sleep(ms * (this.rec ? this.pace : Math.min(this.pace, 0.15)));
    }

    /**
     * Run slow, dull steps off camera at seeding speed. The recording pauses and jump-cuts to the
     * state after `steps`, so a long form fits its voice line.
     */
    async offCamera(steps: () => Promise<void>): Promise<void> {
        if (!this.recorder || this.hidden) return steps();
        this.recorder.pause();
        this.hidden = true;
        try {
            await steps();
        } finally {
            this.hidden = false;
            await this.recorder.resume();
            this.recorder.log({ t: this.t(), type: "move", x: this.mouse.x, y: this.mouse.y });
        }
    }

    /** Hold on screen for real time, regardless of pace (used only while recording). */
    async hold(ms: number): Promise<void> {
        if (this.rec) await sleep(ms);
    }

    mark(name: string, box?: Box): void {
        this.rec?.log({ t: this.t(), type: "mark", name, box });
    }

    async boxOf(target: Locator): Promise<Box> {
        await target.scrollIntoViewIfNeeded();
        // Wait out open/zoom animations: a box read mid-animation sends the click to the wrong spot.
        let box = await target.boundingBox();
        for (let i = 0; i < 20; i++) {
            await sleep(60);
            const next = await target.boundingBox();
            const same =
                box &&
                next &&
                Math.abs(box.x - next.x) < 0.5 &&
                Math.abs(box.y - next.y) < 0.5 &&
                Math.abs(box.width - next.width) < 0.5 &&
                Math.abs(box.height - next.height) < 0.5;
            box = next;
            if (same) break;
        }
        if (!box) throw new Error(`No box for ${target}`);
        return box;
    }

    async markTarget(name: string, target: Locator): Promise<void> {
        this.mark(name, await this.boxOf(target));
    }

    async moveTo(x: number, y: number): Promise<void> {
        const from = { ...this.mouse };
        const distance = Math.hypot(x - from.x, y - from.y);
        const duration = this.rec && distance > 3 ? Math.min(850, 160 + distance * 0.55) : 0;
        this.rec?.log({ t: this.t(), type: "move", x: from.x, y: from.y });
        if (duration > 0) {
            // Time-based, so each step's own latency doesn't stretch the move.
            const begin = Date.now();
            for (;;) {
                const k = Math.min(1, (Date.now() - begin) / duration);
                const e = ease(k);
                await this.page.mouse.move(from.x + (x - from.x) * e, from.y + (y - from.y) * e);
                if (k >= 1) break;
                await sleep(12);
            }
        } else {
            await this.page.mouse.move(x, y);
        }
        this.mouse = { x, y };
        this.rec?.log({ t: this.t(), type: "move", x, y });
    }

    async hover(target: Locator): Promise<Box> {
        const box = await this.boxOf(target);
        await this.moveTo(box.x + box.width / 2, box.y + box.height / 2);
        return box;
    }

    async click(target: Locator, label?: string): Promise<void> {
        await target.waitFor({ state: "visible", timeout: 20_000 });
        // Buttons can render disabled while data loads; a mouse click on them does nothing.
        for (let i = 0; i < 100 && !(await target.isEnabled().catch(() => true)); i++)
            await sleep(100);
        const box = await this.hover(target);
        await this.pause(130);
        this.rec?.log({ t: this.t(), type: "click", x: this.mouse.x, y: this.mouse.y, box, label });
        await this.page.mouse.click(this.mouse.x, this.mouse.y);
        await this.pause(200);
    }

    /** Click a field and type into it, a key at a time on camera. */
    async type(
        target: Locator,
        text: string,
        opts: { clear?: boolean; delay?: number } = {},
    ): Promise<void> {
        await this.click(target);
        if (opts.clear) {
            await this.page.keyboard.press("ControlOrMeta+a");
            await this.page.keyboard.press("Backspace");
        }
        const box = await target.boundingBox().catch(() => null);
        const start = this.t();
        if (!this.rec) await target.fill(text);
        else {
            // Key events are slow while the screencast runs (~300 ms each), so text goes in as
            // small chunks. On screen it reads as quick typing.
            const size = text.length > 40 ? 6 : 2;
            for (let i = 0; i < text.length; i += size) {
                await this.page.keyboard.insertText(text.slice(i, i + size));
                await sleep(opts.delay ?? 45);
            }
        }
        this.rec?.log({
            t: start,
            type: "type",
            box: box ?? undefined,
            text,
            durationSeconds: this.t() - start,
        });
        await this.pause(200);
    }

    /**
     * Search a combobox and choose an option with the keyboard (more reliable than clicking for
     * place-search lists). `option` picks a specific entry; otherwise the first match is used.
     */
    async pick(
        combobox: Locator,
        query: string,
        option?: string | RegExp,
        opts: { cutWait?: boolean } = {},
    ): Promise<void> {
        await this.type(combobox, query, { clear: true, delay: opts.cutWait ? 40 : 70 });
        // cutWait: hide the wait for search results behind a jump cut.
        if (opts.cutWait) return this.offCamera(() => this.choosePlace(query, option));
        await this.choosePlace(query, option);
    }

    private async choosePlace(query: string, option?: string | RegExp): Promise<void> {
        const listOption = this.page.getByRole("option");
        await listOption.first().waitFor({ state: "visible", timeout: 15_000 });
        // Results lag the typing: wait until the list answers this query, not an earlier prefix.
        const wanted = option ?? new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
        await listOption
            .filter({ hasText: wanted })
            .first()
            .waitFor({ state: "visible", timeout: 10_000 })
            .catch(() => {});
        await sleep(600);
        const names = await listOption.allInnerTexts();
        let index = names.findIndex((n) =>
            typeof wanted === "string" ? n.includes(wanted) : wanted.test(n),
        );
        if (index < 0) {
            if (option) throw new Error(`Option ${option} not in [${names.join(" | ")}]`);
            index = 0;
        }
        for (let i = 0; i <= index; i++) {
            await this.page.keyboard.press("ArrowDown");
            await sleep(this.rec ? 120 : 40);
        }
        await this.page.keyboard.press("Enter");
        await sleep(this.rec ? 700 : 900);
    }

    /**
     * Press on `source` at `grab` (px from its top-left; default its centre), carry it to the
     * top part of `target` and drop. Works with dnd-kit's mouse sensor.
     */
    async drag(source: Locator, target: Locator, grab?: { x: number; y: number }): Promise<void> {
        const from = await this.boxOf(source);
        const gx = grab
            ? from.x + (grab.x < 0 ? from.width + grab.x : grab.x)
            : from.x + from.width / 2;
        const gy = grab ? from.y + grab.y : from.y + from.height / 2;
        await this.moveTo(gx, gy);
        await this.pause(200);
        this.rec?.log({ t: this.t(), type: "mark", name: "drag-start", box: from });
        await this.page.mouse.down();
        // Nudge past the drag activation distance before the long move.
        await this.moveTo(this.mouse.x + 12, this.mouse.y + 6);
        const to = await target.boundingBox();
        if (!to) throw new Error(`No box for drop target ${target}`);
        const top = Math.max(to.y, 110);
        await this.moveTo(to.x + to.width / 2, top + 150);
        await this.pause(350);
        await this.page.mouse.up();
        this.rec?.log({ t: this.t(), type: "mark", name: "drag-end", box: to });
        await this.pause(300);
    }

    /** Open a plain (non-search) combobox and click an option by name. */
    async choose(combobox: Locator, option: string | RegExp): Promise<void> {
        await this.click(combobox);
        const item = this.page.getByRole("option", { name: option }).first();
        await this.click(item);
    }

    async scroll(deltaY: number, durationMs = 1200): Promise<void> {
        const start = this.t();
        if (this.rec) {
            const begin = Date.now();
            let done = 0;
            for (;;) {
                const k = Math.min(1, (Date.now() - begin) / durationMs);
                const target = Math.round(deltaY * ease(k));
                if (target !== done) await this.page.mouse.wheel(0, target - done);
                done = target;
                if (k >= 1) break;
                await sleep(16);
            }
        } else {
            await this.page.mouse.wheel(0, deltaY);
        }
        this.rec?.log({ t: start, type: "scroll", deltaY, durationSeconds: this.t() - start });
        await this.pause(300);
    }

    async press(key: string): Promise<void> {
        await this.page.keyboard.press(key);
        await this.pause(200);
    }
}
