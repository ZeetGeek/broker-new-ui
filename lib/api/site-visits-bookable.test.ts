import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { siteVisitsApi } from "@/lib/api/site-visits";

test("bookable deals carry the client photo and the listing's photo and price", async (t) => {
    const lead = { clientId: "c1", buyerName: "Asha", ownerOptionId: null };
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    api.defaults.adapter = async (config) => ({
        data: {
            leadOptions: [
                {
                    ...lead,
                    id: "l1",
                    clientAvatarUrl: "asha.jpg",
                    propertyId: "p1",
                    propertyTitle: "Flat",
                },
                { ...lead, id: "l2", propertyId: "p2", propertyTitle: "Villa" },
            ],
            propertyOptions: [
                {
                    id: "p1",
                    title: "Flat",
                    coverImage: "front.jpg",
                    salePrice: "8500000",
                    transactionType: "sale",
                },
            ],
        },
        status: 200,
        statusText: "OK",
        headers: {},
        config,
    });
    const [first, second] = await siteVisitsApi.bookable();
    assert.equal(first.clientAvatarUrl, "asha.jpg");
    assert.equal(first.property?.imageUrl, "front.jpg");
    assert.equal(first.property?.saleAmountInr, 8500000);
    // No listing details: the picker falls back to the title.
    assert.equal(second.property, undefined);
    assert.equal(second.propertyTitle, "Villa");
});
