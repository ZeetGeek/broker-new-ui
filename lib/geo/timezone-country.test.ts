import assert from "node:assert/strict";
import test from "node:test";

import { parseTraceCountry } from "./ip-country";
import { countryFromTimeZone } from "./timezone-country";

test("reads the IP country from a Cloudflare trace body", () => {
    assert.equal(parseTraceCountry("ip=198.255.96.74\nloc=US\ntls=TLSv1.3\n"), "US");
    assert.equal(parseTraceCountry("loc=in\n"), "IN");
    assert.equal(parseTraceCountry("loc=XX\n"), "");
    assert.equal(parseTraceCountry(""), "");
});

test("maps device timezones to countries", () => {
    assert.equal(countryFromTimeZone("Asia/Kolkata"), "IN");
    assert.equal(countryFromTimeZone("Asia/Calcutta"), "IN");
    assert.equal(countryFromTimeZone("Asia/Dubai"), "AE");
    assert.equal(countryFromTimeZone("America/New_York"), "US");
    assert.equal(countryFromTimeZone("Europe/London"), "GB");
});

test("unknown or missing timezone gives no suggestion", () => {
    assert.equal(countryFromTimeZone("Etc/UTC"), "");
    assert.equal(countryFromTimeZone(undefined), "");
    assert.equal(countryFromTimeZone(""), "");
});
