import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import vm from "node:vm";

import { decodePushKey, isSamePushKey, type PushEnvironment, resolvePushStatus } from "./support";

const chrome: PushEnvironment = {
    hasPushApis: true,
    isIos: false,
    isStandalone: false,
    permission: "default",
    isSubscribed: false,
};

test("each browser gets the state it can act on", () => {
    assert.equal(resolvePushStatus(chrome), "off");
    assert.equal(resolvePushStatus({ ...chrome, permission: "denied" }), "blocked");
    assert.equal(resolvePushStatus({ ...chrome, permission: "granted" }), "off");
    assert.equal(resolvePushStatus({ ...chrome, permission: "granted", isSubscribed: true }), "on");
    assert.equal(resolvePushStatus({ ...chrome, hasPushApis: false }), "unavailable");
    // An iPhone Safari tab has no push APIs until the app is on the home screen.
    const safariTab = { ...chrome, isIos: true, hasPushApis: false, permission: null };
    assert.equal(resolvePushStatus(safariTab), "needs-install");
    assert.equal(resolvePushStatus({ ...chrome, isIos: true, isStandalone: true }), "off");
});

test("the server key becomes bytes, and a changed key is noticed", () => {
    const key = decodePushKey("-_8AAQ");
    assert.deepEqual([...key], [251, 255, 0, 1]);
    assert.equal(isSamePushKey(key.buffer, key), true);
    assert.equal(isSamePushKey(decodePushKey("-_8AAg").buffer, key), false);
    assert.equal(isSamePushKey(null, key), true);
});

function loadWorker(windows: unknown[] = []) {
    const handlers: Record<string, (event: unknown) => void> = {};
    const shown: { title: string; options: Record<string, unknown> }[] = [];
    const opened: string[] = [];
    const self = {
        location: { origin: "https://app.test" },
        addEventListener: (type: string, handler: (event: unknown) => void) => {
            handlers[type] = handler;
        },
        registration: {
            showNotification: async (title: string, options: Record<string, unknown>) => {
                shown.push({ title, options });
            },
        },
        clients: {
            matchAll: async () => windows,
            openWindow: async (url: string) => void opened.push(url),
        },
    };
    vm.runInNewContext(readFileSync("public/sw.js", "utf8"), { self, URL });
    const fire = async (type: string, event: object) => {
        let work: Promise<unknown> = Promise.resolve();
        handlers[type]({ ...event, waitUntil: (promise: Promise<unknown>) => (work = promise) });
        await work;
    };
    return { fire, shown, opened };
}

test("the worker shows every push, even one it can't read", async () => {
    const worker = loadWorker();
    const notice = { id: "n1", title: "Visit reminder", body: "Flat with Ravi", href: "/x" };
    await worker.fire("push", { data: { json: () => notice } });
    await worker.fire("push", {
        data: {
            json: () => {
                throw new Error("bad");
            },
        },
    });
    await worker.fire("push", { data: null });
    assert.deepEqual(
        worker.shown.map((entry) => entry.title),
        ["Visit reminder", "New notification", "New notification"],
    );
    assert.equal(worker.shown[0].options.tag, "n1");
});

test("tapping opens the notice's page, never another site", async () => {
    const tap = (href: unknown) => ({ notification: { close() {}, data: { href } } });
    const closed = loadWorker();
    await closed.fire("notificationclick", tap("/broker/visits?visit=1"));
    await closed.fire("notificationclick", tap("https://evil.test/x"));
    await closed.fire("notificationclick", tap(null));
    assert.deepEqual(closed.opened, [
        "https://app.test/broker/visits?visit=1",
        "https://app.test/broker/notifications",
        "https://app.test/broker/notifications",
    ]);

    const visited: string[] = [];
    const open = loadWorker([
        {
            focused: true,
            focus: async () => {},
            navigate: async (url: string) => visited.push(url),
        },
    ]);
    await open.fire("notificationclick", tap("/broker/tasks"));
    assert.deepEqual(visited, ["https://app.test/broker/tasks"]);
    assert.deepEqual(open.opened, []);
});
