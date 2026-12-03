import assert from "node:assert/strict";
import test from "node:test";

import { myListingsApi } from "./my-listings";
import { propertiesApi, type PropertyListQuery } from "./properties";

test("pins are ordered by the server: one paged request, pinned flag mapped", async (t) => {
    const previous = propertiesApi.list;
    t.after(() => {
        propertiesApi.list = previous;
    });
    const queries: (PropertyListQuery | undefined)[] = [];
    propertiesApi.list = async (query) => {
        queries.push(query);
        return {
            items: [
                { id: "pinned", publishStatus: "published", pinned: true },
                { id: "plain", publishStatus: "published", pinned: false },
            ],
            total: 25,
            page: query?.page ?? 1,
            totalPages: 2,
            limit: 20,
        };
    };
    const result = await myListingsApi.list({ status: "published" }, undefined, {
        withAttachedClients: false,
        pinnedFirst: true,
    });
    assert.equal(queries.length, 1);
    assert.equal(queries[0]?.pinnedFirst, true);
    assert.deepEqual(
        result.items.map((item) => [item.id, item.isPinned]),
        [
            ["pinned", true],
            ["plain", false],
        ],
    );
    assert.equal(result.total, 25);

    await myListingsApi.list({ status: "deleted" }, undefined, {
        withAttachedClients: false,
        pinnedFirst: true,
    });
    assert.equal(queries[1]?.pinnedFirst, undefined, "the Deleted bin is never pin-ordered");
    await myListingsApi.list({}, undefined, { withAttachedClients: false });
    assert.equal(queries[2]?.pinnedFirst, undefined, "owners and other callers keep plain order");
});

test("pinning calls the server pin endpoints", async (t) => {
    const previousPin = propertiesApi.pin;
    const previousUnpin = propertiesApi.unpin;
    t.after(() => {
        propertiesApi.pin = previousPin;
        propertiesApi.unpin = previousUnpin;
    });
    const calls: string[] = [];
    propertiesApi.pin = async (id) => {
        calls.push(`pin:${id}`);
        return { propertyId: id, pinned: true };
    };
    propertiesApi.unpin = async (id) => {
        calls.push(`unpin:${id}`);
        return { propertyId: id, pinned: false };
    };
    await myListingsApi.setPinned("a", true);
    await myListingsApi.setPinned("a", false);
    assert.deepEqual(calls, ["pin:a", "unpin:a"]);
});

test("client enrichment failures preserve inventory but never fabricate client-filter results", async (t) => {
    const previous = propertiesApi.list;
    t.after(() => {
        propertiesApi.list = previous;
    });
    propertiesApi.list = async () => ({
        items: [{ id: "property", publishStatus: "published" }],
        total: 1,
        page: 1,
        totalPages: 1,
        limit: 20,
    });
    const attachedClients = async () => {
        throw new Error("Client details unavailable");
    };
    const result = await myListingsApi.list({}, undefined, { attachedClients });
    assert.equal(result.items[0].id, "property");
    assert.equal(result.total, 1);
    assert.equal(result.clientsUnavailable, true);
    await assert.rejects(
        myListingsApi.list({ clientId: "client-1" }, undefined, { attachedClients }),
        /Client details unavailable/,
    );
});
