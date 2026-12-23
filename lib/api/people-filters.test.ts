import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { myListingsApi } from "@/lib/api/my-listings";
import { pipelineApi } from "@/lib/api/pipeline";
import { collectPeopleFilterOptions } from "@/lib/properties/people-filters";

import { DEFAULT_DEALS_FILTERS, hasActiveDealsFilters } from "@/features/pipeline/types";
import {
    hasActiveMyListingsFilters,
    normalizeMyListingsStoredFilters,
    parseMyListingsFilters,
    serializeMyListingsFilters,
    stripHiddenMyListingsFilters,
} from "@/features/properties/your-listings/filter-my-listings";

const property = (id: string, ownerId: string) => ({
    id,
    title: id,
    publishStatus: "published",
    transactionType: "sale",
    salePrice: "1000000",
    exclusiveOwnerId: ownerId,
    exclusiveOwner: { id: ownerId, fullName: "Same owner name" },
});

test("listing owner and client filters are sent to the server, one page at a time", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const requests: URLSearchParams[] = [];
    api.defaults.adapter = async (config) => {
        const q = new URL(config.url!, "https://qa.local").searchParams;
        requests.push(q);
        return {
            data: { items: [property("match", "owner-1")], total: 1, page: 1, totalPages: 1 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    const attachedClients = async () =>
        new Map([["match", [{ id: "client-1", name: "Client one", stage: "new" }]]]);
    const both = await myListingsApi.list({ ownerId: "owner-1", clientId: "client-1" }, undefined, {
        attachedClients,
    });
    assert.equal(requests.length, 1);
    assert.equal(requests[0].get("exclusiveOwnerId"), "owner-1");
    assert.equal(requests[0].get("clientId"), "client-1");
    assert.equal(requests[0].has("ownerId"), false);
    assert.deepEqual(
        both.items.map((item) => item.id),
        ["match"],
    );
    assert.equal(both.total, 1);
    assert.equal(both.items[0].attachedClients?.[0].stage, "new");
});

test("listing pagination and totals are computed after people filtering", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const items = Array.from({ length: 25 }, (_, i) => property(`match-${i}`, "owner-1"));
    api.defaults.adapter = async (config) => {
        const page = Number(new URL(config.url!, "https://qa.local").searchParams.get("page") ?? 1);
        return {
            data: {
                items: items.slice((page - 1) * 20, page * 20),
                total: 25,
                page,
                totalPages: 2,
            },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    const first = await myListingsApi.list({ ownerId: "owner-1" }, undefined, {
        withAttachedClients: false,
    });
    const second = await myListingsApi.list({ ownerId: "owner-1", page: 2 }, undefined, {
        withAttachedClients: false,
    });
    assert.equal(first.total, 25);
    assert.equal(first.totalPages, 2);
    assert.equal(first.items.length, 20);
    assert.equal(second.items.length, 5);
    assert.equal(second.page, 2);
    assert.equal(second.items[0].id, "match-20");
});

const lead = (id: string, ownerId: string, clientId: string, stage: string) => ({
    id,
    propertyId: `property-${id}`,
    stage,
    property: { ...property(`property-${id}`, ownerId), city: "Surat", address: "Adajan" },
    exclusiveOwner: { id: ownerId, fullName: "Same owner name" },
    client: { id: clientId, name: clientId },
});

test("pipeline filters people across all lead pages and recalculates stage counts", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const pages = [
        [lead("one", "owner-1", "client-1", "new")],
        [
            lead("two", "owner-2", "client-1", "contacted"),
            lead("three", "owner-1", "client-2", "negotiation"),
        ],
    ];
    api.defaults.adapter = async (config) => {
        const page = Number(new URL(config.url!, "https://qa.local").searchParams.get("page") ?? 1);
        return {
            data: { items: pages[page - 1], totalPages: 2 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };
    const both = await pipelineApi.list({
        ...DEFAULT_DEALS_FILTERS,
        ownerId: "owner-1",
        clientId: "client-1",
    });
    assert.deepEqual(
        both.items.map((item) => item.id),
        ["one"],
    );
    assert.equal(both.summary.liveTotal, 1);
    assert.equal(both.summary.counts.new, 1);
    assert.equal(both.summary.counts.contacted, 0);
    const owner = await pipelineApi.list({ ...DEFAULT_DEALS_FILTERS, ownerId: "owner-1" });
    assert.equal(owner.items.length, 2);
    const client = await pipelineApi.list({ ...DEFAULT_DEALS_FILTERS, clientId: "client-1" });
    assert.equal(client.items.length, 2);
    const options = await pipelineApi.peopleOptions();
    assert.deepEqual(options.owners.map((item) => item.id).sort(), ["owner-1", "owner-2"]);
    assert.deepEqual(options.clients.map((item) => item.id).sort(), ["client-1", "client-2"]);
});

test("people filters survive listing URLs and old saved preferences remain compatible", () => {
    const filters = parseMyListingsFilters({
        ownerId: "owner-1",
        clientId: "client-1",
        status: "sold",
    });
    assert.equal(hasActiveMyListingsFilters(filters), true);
    const stored = normalizeMyListingsStoredFilters(filters);
    const restored = parseMyListingsFilters(Object.fromEntries(serializeMyListingsFilters(stored)));
    assert.equal(restored.ownerId, "owner-1");
    assert.equal(restored.clientId, "client-1");
    assert.equal(restored.status, "sold");
    const cleared = serializeMyListingsFilters({ ...restored, ownerId: "", clientId: "" });
    assert.equal(cleared.has("ownerId"), false);
    assert.equal(cleared.has("clientId"), false);
    assert.equal(hasActiveMyListingsFilters(parseMyListingsFilters({})), false);
    assert.equal(hasActiveDealsFilters({ ...DEFAULT_DEALS_FILTERS, ownerId: "owner-1" }), true);
    assert.equal(hasActiveDealsFilters({ ...DEFAULT_DEALS_FILTERS, clientId: "client-1" }), true);
});

test("people options deduplicate by ID without merging people who share names", () => {
    const row = {
        owner: { id: "owner-1", name: "Ramesh" },
        clients: [{ id: "client-1", name: "Jeet" }],
    };
    const options = collectPeopleFilterOptions([
        row,
        row,
        { owner: { id: "owner-2", name: "Ramesh" }, clients: [] },
    ]);
    assert.equal(options.owners.length, 2);
    assert.equal(options.clients.length, 1);
});

test("listing people choices come from one server call, not the whole inventory", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const paths: string[] = [];
    api.defaults.adapter = async (config) => {
        const url = new URL(config.url!, "https://qa.local");
        paths.push(url.pathname);
        const data = {
            owners: [
                {
                    id: "owner-1",
                    name: "Vecna",
                    phone: "+91 98765 43210",
                    ownerType: "individual",
                    imageUrl: null,
                },
            ],
            clients: [
                { id: "client-1", name: " ", phone: null, clientType: "buyer", imageUrl: "a.jpg" },
            ],
        };
        return { data, status: 200, statusText: "OK", headers: {}, config };
    };
    const choices = await myListingsApi.peopleOptions();
    assert.deepEqual(paths, ["/properties/people-options"]);
    assert.deepEqual(choices.owners, [
        {
            id: "owner-1",
            name: "Vecna",
            phoneDigits: "9876543210",
            imageUrl: null,
            ownerType: "individual",
            clientType: null,
            dealStatus: null,
        },
    ]);
    assert.deepEqual(choices.clients, [
        {
            id: "client-1",
            name: "Client",
            phoneDigits: null,
            imageUrl: "a.jpg",
            ownerType: null,
            clientType: "buyer",
            dealStatus: null,
        },
    ]);
});

test("My listings drops filters the sheet would hide, from links and saved sessions", () => {
    const land = parseMyListingsFilters({
        status: "published",
        propertyFilters: JSON.stringify({ category: "land", bhk: ["2"], furnishing: "furnished" }),
    });
    const cleaned = normalizeMyListingsStoredFilters(land);
    assert.equal(cleaned.propertyFilters?.category, "land");
    assert.deepEqual(cleaned.propertyFilters?.bhk, []);
    assert.equal(cleaned.propertyFilters?.furnishing, "");

    // Old top-level ?bhk= obeys the same rule.
    const legacy = parseMyListingsFilters({
        bhk: "2",
        propertyFilters: JSON.stringify({ category: "commercial" }),
    });
    assert.deepEqual(stripHiddenMyListingsFilters(legacy).bhk, []);

    // Looking for Rent drops the sale commission range, and the reverse.
    const rent = parseMyListingsFilters({
        type: "rent",
        propertyFilters: JSON.stringify({ minCommissionPercent: "2", minCommissionAmount: "5000" }),
    });
    const rentCleaned = stripHiddenMyListingsFilters(rent);
    assert.equal(rentCleaned.propertyFilters?.minCommissionPercent, "");
    assert.equal(rentCleaned.propertyFilters?.minCommissionAmount, "5000");

    // A residential search keeps its BHK untouched.
    const flat = parseMyListingsFilters({
        propertyFilters: JSON.stringify({ category: "residential", bhk: ["2"] }),
    });
    assert.equal(stripHiddenMyListingsFilters(flat), flat);
});
