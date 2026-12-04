import { QueryClient } from "@tanstack/react-query";
import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import type { AttachedClientRef } from "@/lib/api/clients";
import { myListingsApi } from "@/lib/api/my-listings";
import { pipelineApi } from "@/lib/api/pipeline";
import { propertiesApi, type PropertyListing, type PropertyListQuery } from "@/lib/api/properties";
import { EMPTY_PROPERTY_CRITERIA } from "@/lib/properties/list-criteria";

import { DEFAULT_DEALS_FILTERS } from "@/features/pipeline/types";

test(
    "inventory loads before optional client details, while client filters wait for complete data",
    { timeout: 5_000 },
    async (t) => {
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
        const cache = new QueryClient();
        t.after(() => cache.clear());
        let resolveClients!: (value: Map<string, AttachedClientRef[]>) => void;
        const clients = new Promise<Map<string, AttachedClientRef[]>>((resolve) => {
            resolveClients = resolve;
        });
        t.after(() => resolveClients(new Map()));
        let scans = 0;
        const attachedClients = () =>
            cache.fetchQuery({
                queryKey: ["inventory-lead-summary", "account"],
                queryFn: () => {
                    scans++;
                    return clients;
                },
                staleTime: 30_000,
            });
        // The page starts this request independently of the property request.
        const summary = attachedClients();
        const options = { withAttachedClients: false, attachedClients };
        const first = await myListingsApi.list({}, undefined, options);
        const filtered = await myListingsApi.list(
            { propertyFilters: { ...EMPTY_PROPERTY_CRITERIA, minAreaSqft: "500" } },
            undefined,
            options,
        );
        assert.equal(first.items[0].id, "property");
        assert.equal(filtered.items[0].id, "property");
        assert.equal(cache.getQueryState(["inventory-lead-summary", "account"])?.status, "pending");

        let filteredSettled = false;
        const clientFiltered = myListingsApi
            .list({ clientId: "buyer" }, undefined, options)
            .then((result) => {
                filteredSettled = true;
                return result;
            });
        await new Promise<void>((resolve) => setImmediate(resolve));
        assert.equal(filteredSettled, false);
        assert.equal(scans, 1);
        resolveClients(new Map([["property", [{ id: "buyer", name: "Buyer" }]]]));
        const [enrichment, result] = await Promise.all([summary, clientFiltered]);
        assert.equal(enrichment.get(first.items[0].id)?.[0].name, "Buyer");
        assert.equal(result.total, 1);
        assert.equal(result.items[0].attachedClients?.[0].id, "buyer");
    },
);

test("filtered inventory pages load one server page at a time and share the lead scan", async (t) => {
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
    let leadScans = 0;
    const client = new QueryClient();
    t.after(() => client.clear());
    const options = {
        attachedClients: () =>
            client.fetchQuery({
                queryKey: ["inventory-lead-summary", "account-a"],
                queryFn: async () => {
                    leadScans++;
                    return new Map([["property-1-0", [{ id: "buyer", name: "Buyer" }]]]);
                },
                staleTime: 30_000,
            }),
    };
    const filters = { propertyFilters: { ...EMPTY_PROPERTY_CRITERIA, minAreaSqft: "500" } };
    const first = await myListingsApi.list({ ...filters, page: 1 }, undefined, options);
    const second = await myListingsApi.list({ ...filters, page: 2 }, undefined, options);

    assert.equal(requests.length, 2);
    assert.deepEqual(
        requests.map((query) => query.page),
        [1, 2],
    );
    assert.equal(requests[0].listing?.minAreaSqft, "500");
    assert.equal(first.total, 40);
    assert.equal(first.totalPages, 2);
    assert.ok(!first.items.some((item) => second.items.some((later) => later.id === item.id)));
    assert.equal(first.items[0].attachedClients?.[0]?.name, "Buyer");
    assert.equal(leadScans, 1);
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
