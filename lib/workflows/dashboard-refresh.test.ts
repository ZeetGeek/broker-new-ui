import assert from "node:assert/strict";
import test from "node:test";

import reducer, { fetchBrokerDashboard, resetDashboard } from "@/store/slices/dashboard-slice";

test("workflow refresh keeps the dashboard mounted and ignores obsolete account requests", () => {
    const initial = reducer(undefined, { type: "init" });
    const loading = reducer(initial, fetchBrokerDashboard.pending("initial", undefined));
    const data = { data: null, profile: null } as unknown as Parameters<
        typeof fetchBrokerDashboard.fulfilled
    >[0];
    const ready = reducer(loading, fetchBrokerDashboard.fulfilled(data, "initial", undefined));
    const refreshing = reducer(
        ready,
        fetchBrokerDashboard.pending("refresh", { background: true }),
    );
    assert.equal(
        refreshing.status,
        "succeeded",
        "background refresh must not replace the page with its loading screen",
    );
    const offline = reducer(
        refreshing,
        fetchBrokerDashboard.rejected(new Error("Offline"), "refresh", { background: true }),
    );
    assert.equal(offline.status, "succeeded");
    assert.equal(offline.data, ready.data);
    const reset = reducer(refreshing, resetDashboard());
    const obsolete = reducer(
        reset,
        fetchBrokerDashboard.fulfilled(data, "refresh", { background: true }),
    );
    assert.equal(obsolete.status, "idle");
    assert.equal(obsolete.profile, null);
});

test("a refresh without a profile keeps the profile already loaded", () => {
    type Payload = Parameters<typeof fetchBrokerDashboard.fulfilled>[0];
    const profile = { id: "u1", fullName: "Vikram" } as unknown as Payload["profile"];
    const withProfile = { data: null, profile } as unknown as Payload;
    const withoutProfile = { data: null, profile: null } as unknown as Payload;
    const initial = reducer(undefined, { type: "init" });
    const loading = reducer(initial, fetchBrokerDashboard.pending("first", undefined));
    const ready = reducer(loading, fetchBrokerDashboard.fulfilled(withProfile, "first", undefined));
    const refreshing = reducer(ready, fetchBrokerDashboard.pending("again", { background: true }));
    const refreshed = reducer(
        refreshing,
        fetchBrokerDashboard.fulfilled(withoutProfile, "again", { background: true }),
    );
    assert.equal(refreshed.status, "succeeded");
    assert.equal(refreshed.profile, profile, "a failed profile call must not blank the header");
});

test("revisiting the dashboard keeps cached data on screen while it refreshes", () => {
    const empty = { data: null, profile: null } as unknown as Parameters<
        typeof fetchBrokerDashboard.fulfilled
    >[0];
    const initial = reducer(undefined, { type: "init" });
    const loading = reducer(initial, fetchBrokerDashboard.pending("first", undefined));
    const ready = reducer(loading, fetchBrokerDashboard.fulfilled(empty, "first", undefined));
    // The page dispatches its mount fetch as a background refresh.
    const revisit = reducer(ready, fetchBrokerDashboard.pending("mount", { background: true }));
    assert.equal(revisit.status, "succeeded");
    // A first visit still shows the loading screen.
    const first = reducer(initial, fetchBrokerDashboard.pending("mount", { background: true }));
    assert.equal(first.status, "loading");
});
