import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { myListingsApi } from "@/lib/api/my-listings";
import type { PropertyListing } from "@/lib/api/properties";
import { EMPTY_PROPERTY_CRITERIA } from "@/lib/properties/list-criteria";

import { mapPropertyListingToMyItem } from "@/features/properties/your-listings/map-my-listing";

/** Records every API request and answers each with an empty page of `totalPages`. */
function captureRequests(t: test.TestContext, totalPages = 1) {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const urls: URL[] = [];
    api.defaults.adapter = async (config) => {
        urls.push(new URL(config.url ?? "", "https://api.test"));
        return {
            data: { items: [], total: 0, page: 1, totalPages, limit: 20 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    return urls;
}

test("every listings filter is sent to the server in one paged request", async (t) => {
    const urls = captureRequests(t, 9);
    await myListingsApi.list(
        {
            type: "sale",
            status: "published",
            page: 2,
            ownerId: "11111111-1111-4111-8111-111111111111",
            propertyFilters: {
                ...EMPTY_PROPERTY_CRITERIA,
                where: "Vesu",
                category: "residential",
                propertyType: "apartment",
                min: "5000000",
                max: "15000000",
                minAreaSqft: "800",
                bhk: ["2", "3"],
                bathrooms: ["2"],
                furnishing: "semi",
                listedWithinDays: "7",
                minCommissionPercent: "1",
            },
        },
        undefined,
        { withAttachedClients: false },
    );

    // One page, not the whole inventory.
    assert.equal(urls.length, 1);
    const params = urls[0].searchParams;
    assert.equal(urls[0].pathname, "/properties");
    assert.equal(params.get("page"), "2");
    assert.equal(params.get("limit"), "20");
    assert.equal(params.get("publishStatus"), "published");
    assert.equal(params.get("transactionType"), "sale");
    assert.equal(params.get("where"), "Vesu");
    assert.equal(params.get("propertyType"), "residential");
    assert.deepEqual(params.getAll("subtypes").length + params.getAll("subtype").length > 0, true);
    assert.equal(params.get("minPrice"), "5000000");
    assert.equal(params.get("maxPrice"), "15000000");
    assert.equal(params.get("minAreaSqft"), "800");
    assert.deepEqual(params.getAll("bhk"), ["2", "3"]);
    assert.deepEqual(params.getAll("bathrooms"), ["2"]);
    assert.equal(params.get("furnishingStatus"), "semi");
    assert.equal(params.get("listedWithinDays"), "7");
    assert.equal(params.get("minCommissionPercent"), "1");
    assert.equal(params.get("exclusiveOwnerId"), "11111111-1111-4111-8111-111111111111");
});

test("the client filter is applied by the server", async (t) => {
    const urls = captureRequests(t);
    await myListingsApi.list({ clientId: "22222222-2222-4222-8222-222222222222" }, undefined, {
        withAttachedClients: false,
        attachedClients: async () => new Map(),
    });
    const listRequests = urls.filter((url) => url.pathname === "/properties");
    assert.equal(listRequests.length, 1);
    assert.equal(
        listRequests[0].searchParams.get("clientId"),
        "22222222-2222-4222-8222-222222222222",
    );
});

test("the deleted bin sends its filters to the deleted endpoint", async (t) => {
    const urls = captureRequests(t);
    await myListingsApi.list(
        {
            status: "deleted",
            propertyFilters: { ...EMPTY_PROPERTY_CRITERIA, where: "Pal" },
        },
        undefined,
        { withAttachedClients: false },
    );
    assert.equal(urls.length, 1);
    assert.equal(urls[0].pathname, "/properties/deleted");
    assert.equal(urls[0].searchParams.get("where"), "Pal");
});

test("missing or unrecognized furnishing shows no label", () => {
    const inventory: PropertyListing[] = [
        { id: "missing" },
        { id: "null", furnishingStatus: null },
        { id: "empty", furnishingStatus: "" },
        { id: "unknown", furnishingStatus: "not-recorded" },
    ];
    for (const listing of inventory) {
        const mapped = mapPropertyListingToMyItem(listing);
        assert.equal(mapped.furnishing, "");
        assert.equal(mapped.furnishingLabel, "");
    }
});
