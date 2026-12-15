import assert from "node:assert/strict";
import test from "node:test";

import {
    buildEmailShareUrl,
    buildFacebookShareUrl,
    buildPropertyShareText,
    buildPropertyShareUrl,
    buildTelegramShareUrl,
    buildWhatsAppShareUrl,
    isMachineLocalOrigin,
} from "@/lib/share/property";

import { APP_NAME } from "@/config";
import { toOwnedPropertyCardListing } from "@/features/properties/your-listings/to-owned-property-card";
import type { MyListingItem } from "@/features/properties/your-listings/types";

const share = (title: string, locality: string, city: string) =>
    buildPropertyShareText({ id: "1", title, locality, city, priceLabel: "₹50 L" });

test("share text names the place once when the title already has it", () => {
    assert.equal(
        share("Coworking Space in Bapunagar, Ahmedabad", "Bapunagar", "Ahmedabad"),
        `Coworking Space in Bapunagar, Ahmedabad · ₹50 L — view on ${APP_NAME}`,
    );
});

test("share text adds the place when the title lacks it, and skips blanks", () => {
    assert.equal(
        share("Sea-facing 2 BHK", "Bandra West", "Mumbai"),
        `Sea-facing 2 BHK · Bandra West, Mumbai · ₹50 L — view on ${APP_NAME}`,
    );
    assert.equal(share("Shop", "", "Pune"), `Shop · Pune · ₹50 L — view on ${APP_NAME}`);
    assert.equal(share("Shop", "", ""), `Shop · ₹50 L — view on ${APP_NAME}`);
});

test("owned card title never repeats or invents a broken place", () => {
    const item = (title: string, locality: string, city: string) =>
        ({
            id: "1",
            title,
            propertyType: "apartment",
            locality,
            city,
            transactionType: "sale",
            saleAmountInr: 5_000_000,
            rentAmountInr: null,
        }) as unknown as MyListingItem;

    assert.equal(
        toOwnedPropertyCardListing(
            item("Coworking Space in Bapunagar, Ahmedabad", "Bapunagar", "Ahmedabad"),
        ).title,
        "Coworking Space in Bapunagar, Ahmedabad",
    );
    assert.match(toOwnedPropertyCardListing(item("", "Baner", "Pune")).title, / in Baner, Pune$/);
    assert.doesNotMatch(toOwnedPropertyCardListing(item("", "", "")).title, / in |,/);
});

test("share URL points at the public property page and encodes the id", () => {
    assert.match(buildPropertyShareUrl("own_001"), /\/property\/own_001$/);
    assert.match(buildPropertyShareUrl("a b"), /\/property\/a%20b$/);
});

test("machine-local origins are never used as a share origin", () => {
    for (const origin of [
        "http://localhost:3000",
        "https://localhost",
        "http://127.0.0.1:3000",
        "http://0.0.0.0:3000",
        "http://[::1]:3000",
        "http://web:3000",
        "http://app.localhost",
        "not a url",
    ]) {
        assert.equal(isMachineLocalOrigin(origin), true, origin);
    }
    for (const origin of ["https://broker-new-ui.vercel.app", "http://192.168.1.5:3000"]) {
        assert.equal(isMachineLocalOrigin(origin), false, origin);
    }
});

test("channel URLs carry the link and the text", () => {
    const url = "https://example.com/property/1";
    const text = "2 BHK · ₹50 L";
    assert.equal(
        buildWhatsAppShareUrl(url, text),
        `https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`,
    );
    assert.ok(buildFacebookShareUrl(url).endsWith(encodeURIComponent(url)));
    const telegram = new URL(buildTelegramShareUrl(url, text));
    assert.equal(telegram.searchParams.get("url"), url);
    assert.equal(telegram.searchParams.get("text"), text);
    assert.ok(buildEmailShareUrl(url, text).startsWith("mailto:?subject="));
    assert.ok(decodeURIComponent(buildEmailShareUrl(url, text)).includes(url));
});
