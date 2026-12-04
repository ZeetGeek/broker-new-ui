import assert from "node:assert/strict";
import test from "node:test";

import { sortDeals } from "@/lib/api/pipeline";

import {
    type DealItem,
    dealSortsForView,
    type DealStatus,
    effectiveDealSort,
} from "@/features/pipeline/types";

function deal(
    id: string,
    patch: {
        status?: DealStatus;
        stageEnteredAt?: string;
        resolvedAt?: string | null;
        nextVisitAt?: string | null;
        amountInr?: number;
        closedAmountInr?: number | null;
    } = {},
): DealItem {
    return {
        id,
        status: patch.status ?? "new",
        buyer: { id: `b-${id}`, name: id, phoneDigits: "", budgetMaxInr: null },
        property: {
            id: `p-${id}`,
            title: id,
            configLabel: "",
            propertyTypeLabel: "",
            locality: "",
            city: "",
            areaSqft: 0,
            bhk: 0,
            amountInr: patch.amountInr ?? 0,
            isRent: false,
            imageSrc: "",
        },
        owner: { name: "Owner", isRepresentationActive: true },
        stageEnteredAt: patch.stageEnteredAt ?? "2026-11-01T00:00:00Z",
        lastContactedAt: null,
        nextVisitAt: patch.nextVisitAt ?? null,
        note: "",
        resolvedAt: patch.resolvedAt ?? null,
        closedAmountInr: patch.closedAmountInr ?? null,
        offerAmountInr: null,
        offerStatus: null,
    };
}

const ids = (items: DealItem[]) => items.map((item) => item.id);

test("finished and lost tabs never offer board-only sorts", () => {
    assert.deepEqual(dealSortsForView("board"), [
        "recent",
        "stalled",
        "visit_soon",
        "price_desc",
        "price_asc",
    ]);
    for (const view of ["sold", "lost"] as const) {
        assert.ok(!dealSortsForView(view).includes("visit_soon"), view);
        assert.ok(!dealSortsForView(view).includes("stalled"), view);
        assert.equal(effectiveDealSort("visit_soon", view), "recent");
        assert.equal(effectiveDealSort("stalled", view), "recent");
        assert.equal(effectiveDealSort("price_desc", view), "price_desc");
    }
    assert.equal(effectiveDealSort("visit_soon", "board"), "visit_soon");
});

test("an unknown saved sort falls back to newest first", () => {
    assert.equal(effectiveDealSort("oldest" as never, "board"), "recent");
});

test("newest first on finished deals follows the finish date", () => {
    const items = [
        deal("early", { status: "closed", resolvedAt: "2026-10-01T00:00:00Z" }),
        deal("late", { status: "closed", resolvedAt: "2026-11-20T00:00:00Z" }),
    ];
    assert.deepEqual(ids(sortDeals(items, "recent")), ["late", "early"]);
});

test("a missing or broken date sorts last instead of scrambling the list", () => {
    const items = [
        deal("broken", { stageEnteredAt: "" }),
        deal("old", { stageEnteredAt: "2026-01-01T00:00:00Z" }),
        deal("bad", { stageEnteredAt: "not a date" }),
        deal("new", { stageEnteredAt: "2026-11-01T00:00:00Z" }),
    ];
    const sorted = ids(sortDeals(items, "recent"));
    assert.deepEqual(sorted.slice(0, 2), ["new", "old"]);
    assert.deepEqual(new Set(sorted.slice(2)), new Set(["broken", "bad"]));
});

test("next visit first puts booked visits first, soonest on top", () => {
    const items = [
        deal("none"),
        deal("later", { nextVisitAt: "2026-12-10T10:00:00Z" }),
        deal("soon", { nextVisitAt: "2026-12-05T10:00:00Z" }),
    ];
    assert.deepEqual(ids(sortDeals(items, "visit_soon")), ["soon", "later", "none"]);
});

test("price sort on finished deals uses what the deal closed at", () => {
    const items = [
        deal("ask-high", { status: "closed", amountInr: 9_000_000, closedAmountInr: 6_000_000 }),
        deal("ask-low", { status: "closed", amountInr: 7_000_000, closedAmountInr: 7_500_000 }),
        deal("no-final", { status: "closed", amountInr: 6_500_000 }),
    ];
    assert.deepEqual(ids(sortDeals(items, "price_desc")), ["ask-low", "no-final", "ask-high"]);
});
