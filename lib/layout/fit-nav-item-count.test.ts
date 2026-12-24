import assert from "node:assert/strict";
import test from "node:test";

import { fitNavItemCount } from "@/lib/layout/fit-nav-item-count";

const base = {
    gapPx: 30,
    itemWidthsPx: [75, 65, 75, 55, 40, 40, 60],
    moreWidthPx: 60,
    activeIndex: -1,
    activeMoreWidthPx: 0,
};

test("shows every link when the whole row fits", () => {
    // 410 of links + 6 gaps of 30 = 590
    assert.equal(fitNavItemCount({ ...base, availableWidthPx: 590 }), 7);
});

test("folds the tail under More when the row is one pixel short", () => {
    // 6 links + trigger need 500 + 30 + 60 = 590 too (the trigger is as wide
    // as the link it replaces), so two links fold.
    assert.equal(fitNavItemCount({ ...base, availableWidthPx: 589 }), 5);
});

test("keeps room for the More trigger", () => {
    // 5 links: 310 + 4 gaps = 430, + gap + trigger = 520
    assert.equal(fitNavItemCount({ ...base, availableWidthPx: 520 }), 5);
    assert.equal(fitNavItemCount({ ...base, availableWidthPx: 519 }), 4);
});

test("uses the wider trigger when the active item is folded", () => {
    const input = { ...base, activeIndex: 6, activeMoreWidthPx: 80 };
    // 5 links need 430 + 30 + 80 = 540 with the active label on the trigger
    assert.equal(fitNavItemCount({ ...input, availableWidthPx: 539 }), 4);
    assert.equal(fitNavItemCount({ ...input, availableWidthPx: 540 }), 5);
});

test("uses the default trigger when the active item stays inline", () => {
    const input = { ...base, activeIndex: 1, activeMoreWidthPx: 80 };
    assert.equal(fitNavItemCount({ ...input, availableWidthPx: 520 }), 5);
});

test("never drops below one link", () => {
    assert.equal(fitNavItemCount({ ...base, availableWidthPx: 10 }), 1);
});

test("returns 0 for an empty nav", () => {
    assert.equal(fitNavItemCount({ ...base, itemWidthsPx: [], availableWidthPx: 500 }), 0);
});
