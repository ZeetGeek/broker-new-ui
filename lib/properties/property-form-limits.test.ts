import assert from "node:assert/strict";
import test from "node:test";

import { quickAddValidationIssues } from "@/lib/properties/form-validation";
import { DEFAULT_PROPERTY_DRAFT } from "@/lib/schemas/property";

function quickDraft() {
    const values = structuredClone(DEFAULT_PROPERTY_DRAFT);
    values.basics.listingFor = "sell";
    values.basics.category = "residential";
    values.basics.propertyType = "apartment";
    return values;
}

const messageFor = (values: ReturnType<typeof quickDraft>, path: string) =>
    quickAddValidationIssues(values, "broker", "draft").find((issue) => issue.path === path)
        ?.message;

test("an area too large for the database is caught in the form, not by a server error", () => {
    const values = quickDraft();
    values.area.plotArea = 99_999_999_999;
    values.area.areaSqft = 99_999_999_999;
    assert.match(messageFor(values, "area.plotArea") ?? "", /too large/i);
});

test("a negative area gets a plain message, not a raw validator message", () => {
    const values = quickDraft();
    values.area.plotArea = -5;
    const message = messageFor(values, "area.plotArea") ?? "";
    assert.ok(message, "negative area is an error");
    assert.doesNotMatch(message, /expected number|>=/);
});

test("required BHK keeps its capitals in the message", () => {
    const values = quickDraft();
    values.details.bedrooms = "";
    assert.equal(messageFor(values, "details.bedrooms"), "Enter BHK");
});

test("required choices name the field the broker sees", async () => {
    const { requiredFieldMessage } = await import("@/lib/visibility/rules");
    const values = quickDraft();
    assert.equal(requiredFieldMessage("furnishing.status", values), "Choose a furnishing status");
    assert.equal(
        requiredFieldMessage("details.propertyCondition", values),
        "Choose the property condition",
    );
});
