import assert from "node:assert/strict";
import test from "node:test";

import type { PropertyListing } from "@/lib/api/properties";

import {
    mapPropertyListingToMyItem,
    myListingInputToCreatePayload,
    myListingInputToUpdatePayload,
} from "@/features/properties/your-listings/map-my-listing";
import { MOCK_MY_LISTINGS_SEED } from "@/features/properties/your-listings/mock-my-listings";
import type { CreateMyListingInput } from "@/features/properties/your-listings/types";

const baseInput: CreateMyListingInput = {
    ...MOCK_MY_LISTINGS_SEED[0],
    subtype: MOCK_MY_LISTINGS_SEED[0].subtype ?? undefined,
    nearbyPlaces: [],
    suitableFor: [],
    cabins: null,
    meetingRooms: null,
    workstations: null,
    ceilingHeightFt: null,
    videoUrl: "",
    virtualTourUrl: "",
    publish: true,
};

test("street and full address are saved to the server in their own private fields", () => {
    const payload = myListingInputToCreatePayload({
        ...baseInput,
        streetOrRoad: "  Canal Road ",
        fullAddress: "B-402, Shiv Residency, Canal Road, Pal, Surat",
    });
    assert.equal(payload.street, "Canal Road");
    assert.equal(payload.fullAddress, "B-402, Shiv Residency, Canal Road, Pal, Surat");
    // The public `address` stays the locality, never the private text.
    assert.equal(payload.address, baseInput.locality);
});

test("blank street and full address are not sent on create", () => {
    const payload = myListingInputToCreatePayload({
        ...baseInput,
        streetOrRoad: " ",
        fullAddress: "",
    });
    assert.equal(payload.street, undefined);
    assert.equal(payload.fullAddress, undefined);
});

test("edits send street and full address only when they were part of the change", () => {
    assert.equal("street" in myListingInputToUpdatePayload({ title: "x" }), false);
    assert.equal("fullAddress" in myListingInputToUpdatePayload({ title: "x" }), false);
    const changed = myListingInputToUpdatePayload({
        streetOrRoad: "MG Road",
        fullAddress: "12, MG Road",
    });
    assert.equal(changed.street, "MG Road");
    assert.equal(changed.fullAddress, "12, MG Road");
    const cleared = myListingInputToUpdatePayload({ streetOrRoad: "", fullAddress: "" });
    assert.equal("street" in cleared, true);
    assert.equal(cleared.street, undefined);
});

test("a saved listing reads street and full address back from the server", () => {
    const item = mapPropertyListingToMyItem({
        id: "p1",
        title: "Test",
        city: "Surat",
        address: "Pal",
        street: " Canal Road ",
        fullAddress: "B-402, Shiv Residency",
    } as unknown as PropertyListing);
    assert.equal(item.streetOrRoad, "Canal Road");
    assert.equal(item.fullAddress, "B-402, Shiv Residency");
});
