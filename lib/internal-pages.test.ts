import assert from "node:assert/strict";
import test from "node:test";

import { internalPagesAvailable, isInternalPath } from "./internal-pages";

test("only the design system and the old landing page are internal", () => {
    for (const path of ["/design-system", "/design-system/colors", "/landing-backup"]) {
        assert.equal(isInternalPath(path), true, path);
    }
    for (const path of [
        "/",
        "/terms",
        "/design-systems",
        "/landing-backup-2",
        "/broker/dashboard",
    ]) {
        assert.equal(isInternalPath(path), false, path);
    }
});

test("internal pages show off the live site and hide on it", () => {
    assert.equal(internalPagesAvailable({ NODE_ENV: "development" }), true);
    assert.equal(internalPagesAvailable({ NODE_ENV: "production", APP_ENV: "staging" }), true);
    assert.equal(internalPagesAvailable({ NODE_ENV: "production", APP_ENV: "preview" }), true);
    assert.equal(
        internalPagesAvailable({ NODE_ENV: "production", ENABLE_INTERNAL_PAGES: "true" }),
        true,
    );
    assert.equal(internalPagesAvailable({ NODE_ENV: "production", APP_ENV: "production" }), false);
    assert.equal(internalPagesAvailable({ NODE_ENV: "production" }), false);
});
