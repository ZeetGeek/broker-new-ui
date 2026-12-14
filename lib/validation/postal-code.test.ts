import assert from "node:assert/strict";
import test from "node:test";

import { isValidPostalCode } from "@/lib/validation/postal-code";

test("accepts 4, 5 and 6 digit codes and alphanumeric postcodes", () => {
    for (const code of ["1010", "90210", "400001", "SW1A 1AA", "K1A 0B6", "1234-567", " 40005 "]) {
        assert.equal(isValidPostalCode(code), true, code);
    }
});

test("rejects too short, too long and malformed codes", () => {
    for (const code of ["", "12", "12345678901", "40@01", "-4000", "4000-", "40  01", "40 -01"]) {
        assert.equal(isValidPostalCode(code), false, code);
    }
});
