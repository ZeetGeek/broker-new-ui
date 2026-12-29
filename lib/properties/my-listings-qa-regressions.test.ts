import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

import { api } from "@/lib/api/client";
import { myListingsApi } from "@/lib/api/my-listings";
import type { PropertyListing } from "@/lib/api/properties";
import { APP_TOAST_MESSAGES } from "@/lib/toast/messages";

import { mapPropertyListingToMyItem } from "@/features/properties/your-listings/map-my-listing";
import { toOwnedPropertyCardListing } from "@/features/properties/your-listings/to-owned-property-card";
import { DEFAULT_MY_LISTINGS_FILTERS } from "@/features/properties/your-listings/types";

/** A draft saved with only state and city, as the Save draft rule allows. */
const cityOnlyDraft = {
    id: "11111111-1111-1111-1111-111111111111",
    title: null,
    city: "Surat",
    state: "Gujarat",
    country: "India",
    address: null,
    landmark: null,
    transactionType: "rent",
    propertyType: "residential",
    subtype: "apartment",
    publishStatus: "draft",
    photos: [],
    createdAt: "2026-12-18T07:00:00.000Z",
} as unknown as PropertyListing;

test("a listing without a locality never repeats the city as its locality", () => {
    const item = mapPropertyListingToMyItem(cityOnlyDraft);
    assert.equal(item.locality, "");
    assert.equal(item.city, "Surat");
    // Edit prefilled Landmark from this field, so it must stay empty too.
    assert.equal(item.landmark, "");

    const card = toOwnedPropertyCardListing(item);
    assert.equal(card.title.includes("Surat, Surat"), false);
    assert.equal([card.locality, card.city].filter(Boolean).join(", "), "Surat");
});

test("listed-for-sale and for-rent counts come from the server's live inventory", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    let calls = 0;
    api.defaults.adapter = async (config) => {
        calls += 1;
        return {
            // The server leaves sold listings out of sale and rent.
            data: { total: 3, published: 1, draft: 1, sold: 1, deleted: 0, sale: 1, rent: 1 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };

    const summary = await myListingsApi.summary();

    assert.equal(calls, 1);
    assert.equal(summary.sale, 1);
    assert.equal(summary.rent, 1);
});

test("filtered tab counts send the list's filters but never the open tab", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const urls: URL[] = [];
    api.defaults.adapter = async (config) => {
        urls.push(new URL(config.url!, "https://qa.local"));
        return {
            data: { total: 0, published: 0, draft: 0, sold: 0, deleted: 0, sale: 0, rent: 0 },
            status: 200,
            statusText: "OK",
            headers: {},
            config,
        };
    };

    const summary = await myListingsApi.summary({
        ...DEFAULT_MY_LISTINGS_FILTERS,
        q: "villa",
        type: "sale",
        clientId: "client-1",
        status: "sold",
        sort: "price_asc",
        page: 3,
    });

    assert.equal(summary.sold, 0);
    assert.equal(urls[0].pathname, "/properties/counts");
    const sent = urls[0].searchParams;
    assert.equal(sent.get("search"), "villa");
    assert.equal(sent.get("transactionType"), "sale");
    assert.equal(sent.get("clientId"), "client-1");
    for (const key of ["status", "publishStatus", "excludeSold", "sort", "page", "limit"])
        assert.equal(sent.has(key), false, key);
});

test("saving a listing deleted elsewhere reports it gone instead of a bare not found", async (t) => {
    const previous = api.defaults.adapter;
    t.after(() => {
        api.defaults.adapter = previous;
    });
    const writes: string[] = [];
    api.defaults.adapter = async (config) => {
        if (config.method !== "get") writes.push(`${config.method} ${config.url}`);
        const error = Object.assign(new Error("Request failed with status code 404"), {
            isAxiosError: true,
            config,
            response: {
                data: { statusCode: 404, message: "Property not found" },
                status: 404,
                statusText: "Not Found",
                headers: {},
                config,
            },
        });
        throw error;
    };

    const result = await myListingsApi.update(cityOnlyDraft.id, { title: "New title" });

    // The form turns `null` into its "this listing was deleted" banner.
    assert.equal(result, null);
    assert.deepEqual(writes, []);
});

test("attach clients on a listing with no owner is blocked with a reason, not an error toast", async () => {
    const { createElement } = await import("react");
    const { renderToStaticMarkup } = await import("react-dom/server");
    const { PropertyCard } = await import("@/components/shared/property-card");
    const { ATTACH_OWNER_FIRST_MESSAGE } = await import("@/lib/properties/attach-rules");

    const item = mapPropertyListingToMyItem({
        ...cityOnlyDraft,
        publishStatus: "published",
    } as PropertyListing);
    const listing = toOwnedPropertyCardListing(item);
    const render = (ownerRowStyle: "inline" | "linked", ownerName?: string) =>
        renderToStaticMarkup(
            createElement(PropertyCard, {
                variant: "owned",
                listing: { ...listing, ownerName },
                imageSizes: "100vw",
                ownerRowStyle,
                onAttachOwner: () => {},
                onAddBuyer: () => {},
            } as never),
        );
    const attachButton = (html: string) =>
        html.match(/<button[^>]*>(?:(?!<\/button>)[\s\S])*?Attach clients[\s\S]*?<\/button>/)?.[0];

    for (const style of ["inline", "linked"] as const) {
        const blocked = attachButton(render(style));
        assert.ok(blocked, `${style}: Attach clients renders`);
        assert.match(blocked!, /aria-disabled="true"/);
        assert.ok(blocked!.includes(`data-disabled-reason="${ATTACH_OWNER_FIRST_MESSAGE}"`));
        // Screen readers hear the reason too, not just the tap tooltip.
        assert.ok(
            blocked!.includes(`<span class="sr-only">. ${ATTACH_OWNER_FIRST_MESSAGE}</span>`),
        );

        const open = attachButton(render(style, "QA Owner"));
        assert.ok(open, `${style}: Attach clients renders with an owner`);
        assert.doesNotMatch(open!, /aria-disabled="true"|data-disabled-reason/);
    }
    // The card no longer raises a toast for a blocked tap.
    assert.doesNotMatch(
        readFileSync(new URL("../../components/shared/property-card.tsx", import.meta.url), "utf8"),
        /toast\.error\(/,
    );
});

test("a client at site visit or later explains why it can't be removed, and removal toasts don't say track this deal", () => {
    const modal = readFileSync(
        new URL("../../features/properties/my-requests/attach-buyers-modal.tsx", import.meta.url),
        "utf8",
    );
    assert.match(modal, /lockedReason: LOCKED_DEAL_REASON/);
    assert.match(modal, /toAttach\.length \? "client-attached" : "client-detached"/);
    assert.match(modal, /attachedIds\.length \? "Manage clients" : "Add clients"/);

    const detached = APP_TOAST_MESSAGES.find((message) => message.id === "client-detached");
    assert.ok(detached);
    assert.doesNotMatch(`${detached.title} ${detached.description}`, /track this deal/i);

    const picker = readFileSync(
        new URL("../../components/shared/people-picker.tsx", import.meta.url),
        "utf8",
    );
    assert.match(
        picker,
        /data-disabled-reason=\{\s*person\.selectionLocked\s*\?\s*person\.lockedReason/,
    );
    assert.match(picker, /<span className="sr-only">\{person\.lockedReason\}<\/span>/);
});
