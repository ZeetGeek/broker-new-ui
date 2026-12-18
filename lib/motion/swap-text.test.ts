import assert from "node:assert/strict";
import test from "node:test";

import { swapText } from "@/lib/motion/swap-text";

test("going back to the shown text cancels the swap that was on its way", (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const stubs = {
        window: globalThis,
        document: { documentElement: {} },
        getComputedStyle: () => ({ getPropertyValue: () => "200ms" }),
    };
    for (const [name, value] of Object.entries(stubs)) {
        const previous = Reflect.get(globalThis, name);
        Reflect.set(globalThis, name, value);
        t.after(() => Reflect.set(globalThis, name, previous));
    }

    const classes = new Set<string>();
    const element = {
        textContent: "India (+91) mobile number",
        offsetHeight: 0,
        classList: {
            add: (name: string) => classes.add(name),
            remove: (name: string) => classes.delete(name),
        },
    } as unknown as HTMLElement;

    swapText(element, "Enter a valid mobile number");
    swapText(element, "India (+91) mobile number");
    t.mock.timers.tick(1_000);

    assert.equal(element.textContent, "India (+91) mobile number");
    assert.equal(classes.has("is-exit"), false);
});
