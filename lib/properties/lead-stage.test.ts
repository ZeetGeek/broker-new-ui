import assert from "node:assert/strict";
import { test } from "node:test";

import { canUnlinkLeadStage, isActiveLeadStage } from "./lead-stage";

test("only a deal still at New can be unlinked", () => {
    assert.equal(canUnlinkLeadStage("new"), true);
    assert.equal(canUnlinkLeadStage(null), true);
    for (const stage of [
        "contacted",
        "site_visit",
        "visit",
        "negotiation",
        "closed_won",
        "closed_lost",
        "lost",
    ]) {
        assert.equal(canUnlinkLeadStage(stage), false, stage);
    }
});

test("won and lost deals are not active clients on a property", () => {
    for (const stage of ["new", "contacted", "negotiation", "offer_made", null]) {
        assert.equal(isActiveLeadStage(stage), true, String(stage));
    }
    for (const stage of ["closed_won", "closed_lost", "closed", "lost"]) {
        assert.equal(isActiveLeadStage(stage), false, stage);
    }
});
