import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import {
    type AttachedClientRef,
    attachedClientsForProperties,
    soldToClientsForProperties,
} from "@/lib/api/clients";
import { myListingsApi } from "@/lib/api/my-listings";
import { pipelineApi } from "@/lib/api/pipeline";
import { propertiesApi, type PropertyListing, type PropertyListQuery } from "@/lib/api/properties";
import { EMPTY_PROPERTY_CRITERIA } from "@/lib/properties/list-criteria";

import { DEFAULT_DEALS_FILTERS } from "@/features/pipeline/types";

test("each inventory page asks for the clients of its own listings only", async (t) => {
    const previous = propertiesApi.list;
    t.after(() => {
        propertiesApi.list = previous;
    });
    const requests: PropertyListQuery[] = [];
    propertiesApi.list = async (query?: PropertyListQuery) => {
        requests.push(query ?? {});
        const page = query?.page ?? 1;
        const items: PropertyListing[] = Array.from({ length: 20 }, (_, index) => ({
            id: `property-${page}-${index}`,
            title: `Property ${index}`,
            publishStatus: "published",
        }));
        return { items, total: 40, page, totalPages: 2, limit: 20 };
    };
    const asked: string[][] = [];
    const options = {
        attachedClients: async (propertyIds: string[]) => {
            asked.push(propertyIds);
            return new Map<string, AttachedClientRef[]>([
                ["property-1-0", [{ id: "buyer", name: "Buyer" }]],
                ["property-2-3", [{ id: "tenant", name: "Tenant" }]],
            ]);
        },
    };
    const filters = { propertyFilters: { ...EMPTY_PROPERTY_CRITERIA, minAreaSqft: "500" } };
    const first = await myListingsApi.list({ ...filters, page: 1 }, undefined, options);
    const second = await myListingsApi.list({ ...filters, page: 2 }, undefined, options);

    assert.deepEqual(
        requests.map((query) => query.page),
        [1, 2],
    );
    assert.equal(requests[0].listing?.minAreaSqft, "500");
    assert.equal(first.total, 40);
    assert.equal(first.totalPages, 2);
    assert.ok(!first.items.some((item) => second.items.some((later) => later.id === item.id)));
    // One small client request per page, for exactly the listings on it.
    assert.deepEqual(asked, [
        first.items.map((item) => item.id),
        second.items.map((item) => item.id),
    ]);
    assert.equal(first.items[0].attachedClients?.[0]?.name, "Buyer");
    assert.equal(second.items[3].attachedClients?.[0]?.name, "Tenant");
    assert.equal(first.clientsUnavailable, false);
});

test("failed client details still show the page, but a client filter needs them", async (t) => {
    const previous = propertiesApi.list;
    t.after(() => {
        propertiesApi.list = previous;
    });
    propertiesApi.list = async () => ({
        items: [{ id: "property", title: "Property", publishStatus: "published" }],
        total: 1,
        page: 1,
        totalPages: 1,
        limit: 20,
    });
    const options = {
        attachedClients: async () => {
            throw new Error("offline");
        },
    };
    const page = await myListingsApi.list({}, undefined, options);
    assert.equal(page.items[0].id, "property");
    assert.deepEqual(page.items[0].attachedClients, []);
    assert.equal(page.clientsUnavailable, true);

    await assert.rejects(myListingsApi.list({ clientId: "buyer" }, undefined, options));
});

test("listing cards ask the API for active leads on their properties, 100 ids at a time", async (t) => {
    const previousAdapter = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previousAdapter;
    });
    const queries: URLSearchParams[] = [];
    api.defaults.adapter = async (config) => {
        const params = new URL(`${config.url}`, "https://api.test").searchParams;
        queries.push(params);
        const ids = (params.get("propertyIds") ?? "").split(",");
        return {
            data: {
                items: [
                    {
                        id: `lead-${ids[0]}`,
                        propertyId: ids[0],
                        clientId: "buyer",
                        client: { id: "buyer", name: "Buyer" },
                        stage: "negotiation",
                    },
                    {
                        id: `won-${ids[0]}`,
                        propertyId: ids[0],
                        clientId: "old",
                        client: { id: "old", name: "Old buyer" },
                        stage: "closed_won",
                    },
                ],
                totalPages: 1,
            },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    const ids = Array.from({ length: 150 }, (_, index) => `property-${index}`);
    const grouped = await attachedClientsForProperties([...ids, ids[0]]);

    assert.equal(queries.length, 2);
    assert.deepEqual(
        queries.map((params) => params.get("propertyIds")?.split(",").length),
        [100, 50],
    );
    assert.ok(queries.every((params) => params.get("activeOnly") === "true"));
    assert.ok(queries.every((params) => params.get("propertyId") === null));
    assert.deepEqual(
        grouped.get("property-0")?.map((client) => client.name),
        ["Buyer"],
    );
    assert.deepEqual(
        grouped.get("property-100")?.map((client) => client.name),
        ["Buyer"],
    );
    // No request at all when there is nothing on screen.
    assert.equal((await attachedClientsForProperties([])).size, 0);
    assert.equal(queries.length, 2);
});

test("sold listing cards ask only for the won deal, to show who it was sold to", async (t) => {
    const previousAdapter = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previousAdapter;
    });
    const queries: URLSearchParams[] = [];
    api.defaults.adapter = async (config) => {
        const params = new URL(`${config.url}`, "https://api.test").searchParams;
        queries.push(params);
        return {
            data: {
                items: [
                    {
                        id: "won",
                        propertyId: "sold-1",
                        clientId: "buyer",
                        client: { id: "buyer", name: "Suresh Raina" },
                        stage: "closed_won",
                    },
                    // A stray lost deal never reads as the buyer.
                    {
                        id: "lost",
                        propertyId: "sold-1",
                        clientId: "other",
                        client: { id: "other", name: "Other" },
                        stage: "closed_lost",
                    },
                ],
                totalPages: 1,
            },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    const soldTo = await soldToClientsForProperties(["sold-1", "sold-2"]);

    assert.equal(queries.length, 1);
    assert.equal(queries[0].get("stage"), "closed_won");
    assert.equal(queries[0].get("propertyIds"), "sold-1,sold-2");
    assert.deepEqual(
        soldTo.get("sold-1")?.map((client) => client.name),
        ["Suresh Raina"],
    );
    assert.equal(soldTo.has("sold-2"), false);
    assert.equal((await soldToClientsForProperties([])).size, 0);
    assert.equal(queries.length, 1);
});

test("cancelled Pipeline searches stop before reading later lead pages", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const controller = new AbortController();
    let pages = 0;
    api.defaults.adapter = async (config) => {
        pages++;
        assert.ok(config.signal);
        controller.abort();
        return {
            data: { items: [], totalPages: 10 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    await assert.rejects(
        pipelineApi.list({ ...DEFAULT_DEALS_FILTERS, q: "Office" }, controller.signal),
    );
    assert.equal(pages, 1);
});

test("a property's attention card asks the API for that property's deals only", async (t) => {
    const previousAdapter = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previousAdapter;
    });
    const urls: string[] = [];
    api.defaults.adapter = async (config) => {
        urls.push(`${config.url}`);
        return {
            data: { items: [], totalPages: 1 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    await pipelineApi.list({ ...DEFAULT_DEALS_FILTERS, propertyId: "property-1" });
    assert.equal(urls.length, 1);
    assert.equal(new URL(urls[0], "https://api.test").searchParams.get("propertyId"), "property-1");
});
