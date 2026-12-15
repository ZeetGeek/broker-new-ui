import assert from "node:assert/strict";
import test from "node:test";

import { resolveFullAddress } from "@/lib/properties/full-address";
import { DEFAULT_PROPERTY_DRAFT } from "@/lib/schemas/property";

function location(overrides: Partial<typeof DEFAULT_PROPERTY_DRAFT.location>) {
    return { ...structuredClone(DEFAULT_PROPERTY_DRAFT.location), ...overrides };
}

const filled = {
    country: "India",
    state: "Gujarat",
    city: "Surat",
    locality: "Adajan",
    pincode: "395009",
    landmark: "Near QA Circle",
    projectOrSociety: "QA Test Residency",
};

test("Quick add rebuilds an address built before the location was filled (regression)", () => {
    // The Full details step built "India" from the country alone, then the
    // user switched to Quick add where the address is not kept in sync.
    assert.equal(
        resolveFullAddress(location({ ...filled, fullAddress: "India" })),
        "QA Test Residency, Adajan, Near QA Circle, Surat, Gujarat 395009, India",
    );
});

test("an empty address is built from the location fields", () => {
    assert.equal(
        resolveFullAddress(location({ ...filled, fullAddress: "" })),
        "QA Test Residency, Adajan, Near QA Circle, Surat, Gujarat 395009, India",
    );
});

test("an address the user wrote is kept", () => {
    assert.equal(
        resolveFullAddress(
            location({ ...filled, fullAddress: "Flat 4, Tower B\nBehind the temple" }),
        ),
        "Flat 4, Tower B, Behind the temple",
    );
});
