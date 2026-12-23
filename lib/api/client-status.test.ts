import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { clientsApi } from "@/lib/api/clients";

import { mapClientItemToPicker } from "@/components/shared/map-to-people-picker-person";
import { clientStatusBadge } from "@/components/shared/people-person-meta";

function mockApi(t: test.TestContext, reply: unknown) {
    const requests: { url?: string; method?: string; body: unknown }[] = [];
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    api.defaults.adapter = async (config) => {
        requests.push({
            url: config.url,
            method: config.method?.toUpperCase(),
            body: config.data ? JSON.parse(String(config.data)) : undefined,
        });
        return { data: reply, status: 200, statusText: "OK", headers: {}, config };
    };
    return requests;
}

test("the badge says Bought or Rented once a deal is won, else what they look for", () => {
    const label = (client: Parameters<typeof clientStatusBadge>[0]) =>
        clientStatusBadge(client)?.label;
    assert.equal(label({ lookingFor: "buy", dealStatus: null }), "Buying");
    assert.equal(label({ lookingFor: "rent" }), "Renting");
    assert.equal(label({ lookingFor: "both" }), "Buying or renting");
    assert.equal(label({ lookingFor: "rent", dealStatus: "bought" }), "Bought");
    assert.equal(label({ lookingFor: "buy", dealStatus: "rented" }), "Rented");
    assert.equal(label({}), undefined);
});

test("reads dealStatus from the API, and an older API without it as still looking", async (t) => {
    const client = (over: object) => ({ id: "c", name: "A", phone: "+919876543210", ...over });
    mockApi(t, {
        items: [
            client({ clientType: "buyer", dealStatus: "bought" }),
            client({ clientType: "renter" }),
            client({ clientType: "renter", dealStatus: "something_new" }),
        ],
        total: 3,
        page: 1,
        limit: 100,
        totalPages: 1,
    });
    const clients = await clientsApi.list();
    assert.deepEqual(
        clients.map((item) => item.dealStatus),
        ["bought", null, null],
    );
    assert.equal(clientStatusBadge(mapClientItemToPicker(clients[0]!))?.label, "Bought");
});

test("looking again sends only the new intent, so nothing else is overwritten", async (t) => {
    const requests = mockApi(t, {});
    await clientsApi.setLookingFor("client-1", "rent");
    assert.equal(requests.length, 1);
    assert.match(requests[0]!.url ?? "", /\/clients\/client-1$/);
    assert.equal(requests[0]!.method, "PATCH");
    assert.deepEqual(requests[0]!.body, { clientType: "renter", lookingAgain: true });
});
