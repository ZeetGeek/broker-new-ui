import { AxiosError } from "axios";
import assert from "node:assert/strict";
import test from "node:test";

import { api } from "@/lib/api/client";
import { contactsApi } from "@/lib/api/contacts";
import { brokerContactHref } from "@/lib/routes/broker";

import type { BuyerRow } from "@/features/contacts/types";

test("duplicate links preserve contact identity and select the correct tab", () => {
    for (const type of ["buyer", "owner"] as const) {
        const id = "contact/one?&unexpected=value";
        const url = new URL(brokerContactHref(id, type), "https://qa.local");
        assert.equal(url.searchParams.get("contact"), id);
        assert.equal(url.searchParams.get("tab"), type === "buyer" ? "buyers" : "owners");
        assert.equal(url.searchParams.has("open"), false);
        assert.equal(url.searchParams.has("unexpected"), false);
    }
});

test("deep links fetch a client by id instead of walking list pages", async (t) => {
    const previousGet = contactsApi.getBuyer;
    const previousList = contactsApi.listBuyersPage;
    t.after(() => {
        contactsApi.getBuyer = previousGet;
        contactsApi.listBuyersPage = previousList;
    });
    const ids: string[] = [];
    contactsApi.getBuyer = async (id) => {
        ids.push(id);
        return id === "target" ? ({ id } as BuyerRow) : null;
    };
    contactsApi.listBuyersPage = async () => {
        throw new Error("List pages should not be walked");
    };
    const contact = await contactsApi.findContact("target", "buyer");
    assert.equal(contact?.type, "buyer");
    assert.equal(contact?.row.id, "target");
    assert.deepEqual(ids, ["target"]);
    assert.equal(await contactsApi.findContact("missing", "buyer"), null);
});

test("owner lookup skips buyers and reports missing and network failures distinctly", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const respond = (status: number, data: unknown) => {
        api.defaults.adapter = async (config) => {
            assert.doesNotMatch(String(config.url), /clients/, "Buyer lookup should not run");
            const isOwner = /exclusive-owners\//.test(String(config.url));
            const response = {
                data: isOwner ? data : { items: [], total: 0, page: 1, totalPages: 1 },
                status: isOwner ? status : 200,
                statusText: "",
                headers: {},
                config,
            };
            if (response.status < 400) return response;
            throw new AxiosError("Refused", "ERR", config, null, response);
        };
    };
    respond(200, {
        id: "owner-contact",
        fullName: "Meera",
        phone: "+919876543210",
        deletedAt: "2026-12-17T00:00:00Z",
    });
    const found = await contactsApi.findContact("owner-contact", "owner");
    assert.equal(found?.type, "owner");
    // A deleted owner is still found, so an old link can offer Restore.
    assert.equal(found?.row.deletedAt, "2026-12-17T00:00:00Z");
    respond(404, { message: "Owner not found" });
    assert.equal(await contactsApi.findContact("missing", "owner"), null);
    respond(500, { message: "Broken" });
    await assert.rejects(contactsApi.findContact("owner-contact", "owner"));
});
