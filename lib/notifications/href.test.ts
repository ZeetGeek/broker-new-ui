import assert from "node:assert/strict";
import test from "node:test";

import { notificationHref } from "@/lib/notifications/href";

test("old visit links open a real page", () => {
    assert.equal(notificationHref("/broker/visits/abc-1"), "/broker/visits?visit=abc-1");
    assert.equal(notificationHref("/owner/visits/abc-1"), "/owner/visits?tab=scheduled");
});

test("other links are left alone", () => {
    assert.equal(notificationHref("/broker/visits"), "/broker/visits");
    assert.equal(notificationHref("/broker/visits?visit=abc-1"), "/broker/visits?visit=abc-1");
    assert.equal(
        notificationHref("/broker/tasks?view=detail&task=1"),
        "/broker/tasks?view=detail&task=1",
    );
    assert.equal(notificationHref(null), null);
});
