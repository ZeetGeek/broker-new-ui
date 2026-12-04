import assert from "node:assert/strict";
import test from "node:test";

import { clientsApi } from "@/lib/api/clients";
import { contactsApi } from "@/lib/api/contacts";
import { exclusiveOwnersApi } from "@/lib/api/exclusive-owners";
import { updateBuyerContact, updateOwnerContact } from "@/lib/contacts/contact-actions";

import type { BuyerRow, OwnerRow } from "@/features/contacts/types";

test("a quick note save sends only the note and keeps the rest of the client", async (t) => {
    const previous = clientsApi.updateNotes;
    t.after(() => {
        clientsApi.updateNotes = previous;
    });
    const buyer = {
        id: "client-1",
        name: "rahul mehta",
        phoneDigits: "9876543210",
        email: "r@example.test",
        lookingFor: "buy",
        propertyKind: "apartment",
        preferredLocalities: ["Vesu"],
        budgetMaxInr: 9000000,
        attachedProperties: [{ id: "property-1" }],
        details: { notes: "Old note" },
    } as BuyerRow;
    const calls: Array<[string, string | null]> = [];
    clientsApi.updateNotes = async (id, notes) => {
        calls.push([id, notes]);
    };
    const updated = await updateBuyerContact(buyer, { notes: "New note" });
    assert.deepEqual(calls, [["client-1", "New note"]]);
    assert.equal(updated.notes, "New note");
    assert.equal(updated.name, "rahul mehta");
    assert.equal(updated.attachedProperties, buyer.attachedProperties);
    assert.equal(buyer.details?.notes, "Old note");
});

test("a broker-added owner's note save sends only the note", async (t) => {
    const previousNotes = exclusiveOwnersApi.updateNotes;
    const previousSave = contactsApi.saveOwner;
    t.after(() => {
        exclusiveOwnersApi.updateNotes = previousNotes;
        contactsApi.saveOwner = previousSave;
    });
    const owner = {
        id: "owner-1",
        name: "bhavna shah",
        origin: "custom",
        phoneDigits: "9876543210",
        details: { city: "Surat", notes: "Old" },
    } as OwnerRow;
    const calls: Array<[string, string | null]> = [];
    exclusiveOwnersApi.updateNotes = async (id, notes) => {
        calls.push([id, notes]);
    };
    contactsApi.saveOwner = async () => {
        throw new Error("A note save must not rewrite the whole owner");
    };
    const updated = await updateOwnerContact(owner, { notes: " New " });
    assert.deepEqual(calls, [["owner-1", "New"]]);
    assert.equal(updated.notes, "New");
    assert.equal(updated.details?.city, "Surat");
    assert.equal(updated.details?.notes, "New");
});

test("shared owner updates preserve contact identity, consent origin and saved details", async (t) => {
    const previous = contactsApi.saveOwner;
    t.after(() => {
        contactsApi.saveOwner = previous;
    });
    const owner = {
        id: "owner-1",
        name: "bhavna shah",
        origin: "custom",
        phoneDigits: "9876543210",
        details: { city: "Surat", notes: "Old" },
    } as OwnerRow;
    contactsApi.saveOwner = async (values, id, origin) => {
        assert.equal(id, "owner-1");
        assert.equal(origin, "custom");
        assert.equal(values.city, "Surat");
        assert.equal(values.name, "bhavna shah");
        assert.equal(values.notes, "New");
        assert.equal(values.status, "follow_up");
        return { ...owner, notes: values.notes };
    };
    // More than notes goes through the full owner save.
    assert.equal(
        (await updateOwnerContact(owner, { notes: "New", status: "follow_up" })).notes,
        "New",
    );
});
