import assert from "node:assert/strict";
import test from "node:test";

import { ApiError } from "@/lib/api/client";
import { deletedPhoneHolderFrom, isPhoneInUse } from "@/lib/contacts/contact-conflict";

const refused = (message: unknown, status = 409) =>
    new ApiError("Refused", status, { success: false, statusCode: status, message });

test("reads the deleted contact that holds a number", () => {
    assert.deepEqual(
        deletedPhoneHolderFrom(
            refused({ code: "contact_deleted", contact: { id: "c1", name: "Ramesh" } }),
        ),
        { contact: { id: "c1", name: "Ramesh" } },
    );
    // A teammate's contact: the number is held, but not whose it is.
    assert.deepEqual(deletedPhoneHolderFrom(refused({ code: "contact_deleted" })), {
        contact: null,
    });
});

test("leaves every other failure to the normal error message", () => {
    assert.equal(deletedPhoneHolderFrom(refused("Client already exists")), null);
    assert.equal(deletedPhoneHolderFrom(refused({ code: "contact_deleted" }, 400)), null);
    assert.equal(deletedPhoneHolderFrom(new Error("contact_deleted")), null);
    assert.equal(isPhoneInUse(refused({ code: "contact_deleted" })), false);
    assert.equal(isPhoneInUse(refused({ code: "phone_in_use" })), true);
});
