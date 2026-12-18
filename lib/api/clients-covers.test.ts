import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { getClientWithLeadSummary, listClientsPageWithLeadSummary } from "@/lib/api/clients";

import { USE_MOCK_DATA } from "@/config";

test(
    "client lists and details use the covers the API sends, with no request per property",
    { skip: USE_MOCK_DATA },
    async (t) => {
        const previous = api.defaults.adapter;
        t.after(() => {
            api.defaults.adapter = previous;
        });
        const lead = (id: string, photos: string[]) => ({
            id: `lead-${id}`,
            propertyId: id,
            stage: "new",
            property: { id, title: `Listing ${id}`, photos },
        });
        const contact = {
            id: "c1",
            name: "Asha",
            phone: "+919876543210",
            leads: [lead("with", ["https://x.test/1.jpg"]), lead("without", [])],
        };
        const urls: string[] = [];
        api.defaults.adapter = async (config) => {
            urls.push(config.url!);
            const data = config.url!.startsWith("/clients?")
                ? { items: [contact], total: 1, page: 1, totalPages: 1 }
                : contact;
            return { data, status: 200, statusText: "OK", headers: {}, config };
        };

        const page = await listClientsPageWithLeadSummary({ page: 1, limit: 20 });
        const one = await getClientWithLeadSummary("c1");

        assert.equal(urls.length, 2);
        for (const client of [page.items[0], one]) {
            assert.deepEqual(
                client?.attachedProperties.map((item) => item.coverUrl),
                ["https://x.test/1.jpg", undefined],
            );
        }
    },
);
