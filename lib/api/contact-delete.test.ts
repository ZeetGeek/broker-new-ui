import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { contactsApi } from "@/lib/api/contacts";
import { exclusiveOwnersApi } from "@/lib/api/exclusive-owners";
import { pipelineApi } from "@/lib/api/pipeline";
import { mapShowing } from "@/lib/api/site-visits";

import { mapPropertyListingToMyItem } from "@/features/properties/your-listings/map-my-listing";

type Call = { method?: string; url?: string; body: unknown };

/** Answers every request with `data` and records what was sent. */
function capture(t: { after: (fn: () => void) => void }, data: unknown): Call[] {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const calls: Call[] = [];
    api.defaults.adapter = async (config) => {
        calls.push({
            method: config.method?.toUpperCase(),
            url: config.url,
            body: config.data ? JSON.parse(String(config.data)) : undefined,
        });
        return { data, status: 200, statusText: "OK", headers: {}, config };
    };
    return calls;
}

test("delete, restore and erase call the right route for clients and owners", async (t) => {
    const calls = capture(t, {});
    for (const type of ["buyer", "owner"] as const) {
        await contactsApi.remove(type, "x1");
        await contactsApi.restore(type, "x1");
        await contactsApi.restore(type, "x1", "9876543210");
        await contactsApi.erase(type, "x1");
    }
    const expected = (base: string) => [
        ["DELETE", `${base}/x1`, undefined],
        ["POST", `${base}/x1/restore`, {}],
        ["POST", `${base}/x1/restore`, { phone: "+919876543210" }],
        ["DELETE", `${base}/x1/permanent`, undefined],
    ];
    assert.deepEqual(
        calls.map((call) => [call.method, call.url, call.body]),
        [...expected("/clients"), ...expected("/exclusive-owners")],
    );
});

test("the Deleted list counts won and lost deals and linked properties", async (t) => {
    capture(t, {
        items: [
            {
                id: "c1",
                name: "Ramesh",
                phone: "+919876543210",
                deletedAt: "2026-12-17T10:00:00.000Z",
                leads: [
                    { id: "l1", propertyId: "p1", stage: "closed_won" },
                    { id: "l2", propertyId: "p2", stage: "closed_lost" },
                    { id: "l3", propertyId: "p3", stage: "contacted" },
                ],
            },
        ],
        total: 1,
        page: 1,
        totalPages: 1,
    });
    const page = await contactsApi.listDeletedPage("buyer", "", null);
    assert.equal(page.nextCursor, null);
    assert.equal(page.items[0]?.deletedAt, "2026-12-17T10:00:00.000Z");
    assert.equal(page.items[0]?.wonDealCount, 1);
    assert.equal(page.items[0]?.lostDealCount, 1);
});

test("a different person on a deleted number asks the API to release it", async (t) => {
    const calls = capture(t, { id: "o1", fullName: "Meera", phone: "+919876543210" });
    await exclusiveOwnersApi.create({
        fullName: "Meera",
        phone: "9876543210",
        email: "",
        society: "",
        area: "",
        city: "",
        notes: "",
        releaseDeletedPhone: true,
    } as Parameters<typeof exclusiveOwnersApi.create>[0]);
    assert.equal((calls[0]?.body as { releaseDeletedPhone?: boolean }).releaseDeletedPhone, true);
});

test("deleted flags reach deals, visits and listings", async (t) => {
    capture(t, {
        items: [
            {
                id: "l1",
                propertyId: "p1",
                stage: "closed_lost",
                property: { id: "p1", title: "Flat" },
                client: { id: "c1", name: "Ramesh", deleted: true },
                exclusiveOwner: { id: "o1", fullName: "Meera", deleted: true },
            },
        ],
        total: 1,
        page: 1,
        limit: 100,
        totalPages: 1,
    });
    const { items } = await pipelineApi.list({
        q: "",
        stage: "",
        dealType: "",
        locality: "",
        sort: "recent",
    } as Parameters<typeof pipelineApi.list>[0]);
    assert.equal(items[0]?.buyer.isDeleted, true);
    assert.equal(items[0]?.owner.isDeleted, true);

    const visit = mapShowing({
        id: "v1",
        leadId: "l1",
        propertyId: "p1",
        visitSlotId: null,
        scheduledDate: "2026-12-17T10:00:00.000Z",
        status: "confirmed",
        notes: null,
        createdAt: null,
        client: { id: "c1", name: "Ramesh", phone: "+919876543210", deleted: true },
        owner: { id: "o1", fullName: "Meera", deleted: true },
    });
    assert.equal(visit.isClientDeleted, true);
    assert.equal(visit.isOwnerDeleted, true);
    assert.equal(visit.clientPhone, null);

    const listing = mapPropertyListingToMyItem({
        id: "p1",
        ownerDeleted: true,
        exclusiveOwner: null,
        exclusiveOwnerId: null,
    } as unknown as Parameters<typeof mapPropertyListingToMyItem>[0]);
    assert.equal(listing.isOwnerDeleted, true);
    assert.equal(listing.ownerName, null);
});
