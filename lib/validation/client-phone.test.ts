import assert from "node:assert/strict";
import test from "node:test";

import {
    formatMaskedPhoneIn,
    formatPhoneIn,
    formatTelUrl,
    formatWhatsAppUrl,
    hasDialablePhone,
    storedPhoneDigits,
    toE164Phone,
} from "@/lib/format/phone";
import { createBuyerFormSchema } from "@/lib/validation/buyer";
import {
    clientCallingCode,
    clientPhoneForStorage,
    isSavableMobile,
    parseClientMobile,
    savableMobile,
} from "@/lib/validation/client-phone";
import { createExclusiveOwnerFormSchema } from "@/lib/validation/exclusive-owner";
import { createProfileFormSchema } from "@/lib/validation/profile";
import { createReferralInviteSchema } from "@/lib/validation/referral";

test("account countries provide dialling codes and fail closed when unavailable", () => {
    assert.equal(clientCallingCode("IN"), "+91");
    assert.equal(clientCallingCode("GB"), "+44");
    assert.equal(clientCallingCode("AE"), "+971");
    assert.equal(clientCallingCode("ZZ"), undefined);
    assert.equal(parseClientMobile("9876543210", undefined), undefined);
});

test("valid national and international mobiles match their exact country", () => {
    for (const [country, national, international] of [
        ["IN", "9876543210", "+919876543210"],
        ["GB", "07400123456", "+447400123456"],
        ["AE", "0501234567", "+971501234567"],
        ["US", "2133734253", "+12133734253"],
    ]) {
        assert.equal(parseClientMobile(national, country)?.number, international);
        assert.equal(parseClientMobile(international, country)?.number, international);
    }
});

test("reject foreign, shared-code foreign, malformed, landline and extension numbers", () => {
    assert.equal(parseClientMobile("+447911123456", "IN"), undefined);
    assert.equal(parseClientMobile("+12133734253", "CA"), undefined);
    assert.equal(parseClientMobile("1234", "IN"), undefined);
    assert.equal(parseClientMobile("Call +919876543210", "IN"), undefined);
    assert.equal(parseClientMobile("+442079460018", "GB"), undefined);
    assert.equal(parseClientMobile("+919876543210 ext 12", "IN"), undefined);
});

test("stored phone numbers survive formatting and contact actions", () => {
    assert.equal(clientPhoneForStorage("+919876543210", "IN"), "9876543210");
    const overseas = clientPhoneForStorage("0501234567", "AE");
    assert.equal(overseas, "+971501234567");
    assert.equal(formatTelUrl(overseas), "tel:+971501234567");
    assert.equal(formatWhatsAppUrl(overseas), "https://wa.me/971501234567");
    assert.equal(formatPhoneIn(overseas), overseas);
    assert.equal(formatWhatsAppUrl("+12423591234"), "https://wa.me/12423591234");
    assert.throws(() => clientPhoneForStorage("+447911123456", "IN"));
});

test("form schema enforces account country rather than editable form country", () => {
    const values = {
        name: "Test client",
        phone: "+971501234567",
        email: "",
        lookingFor: "buy",
        propertyKind: "any",
        country: "India",
        state: "Gujarat",
        city: "Mumbai",
        localities: "Andheri West",
        saleBudgetMin: "",
        saleBudgetMax: "",
        rentBudgetMin: "",
        rentBudgetMax: "",
        bhk: "",
        source: "walk_in",
        note: "",
    };
    assert.equal(
        createBuyerFormSchema("AE", "United Arab Emirates").safeParse(values).success,
        true,
    );
    const rejected = createBuyerFormSchema("IN", "India").safeParse(values);
    assert.equal(rejected.success, false);
    if (!rejected.success)
        assert.ok(rejected.error.issues.some((issue) => issue.path[0] === "phone"));
});

test("API numbers keep their country in display, call and WhatsApp links", () => {
    for (const [api, stored, shown, e164] of [
        ["+919876543210", "9876543210", "+91 98765 43210", "+919876543210"],
        ["+91 98765 43210", "9876543210", "+91 98765 43210", "+919876543210"],
        ["9876543210", "9876543210", "+91 98765 43210", "+919876543210"],
        ["+12133734253", "+12133734253", "+1 213 373 4253", "+12133734253"],
        ["12133734253", "+12133734253", "+1 213 373 4253", "+12133734253"],
        // Ten digits with the country code, so easily mistaken for an Indian mobile.
        ["+6591234567", "+6591234567", "+6591234567", "+6591234567"],
    ] as const) {
        assert.equal(storedPhoneDigits(api), stored);
        assert.equal(storedPhoneDigits(stored), stored);
        assert.equal(formatPhoneIn(stored), shown);
        assert.equal(toE164Phone(stored), e164);
        assert.equal(formatTelUrl(stored), `tel:${e164}`);
        assert.equal(formatWhatsAppUrl(stored), `https://wa.me/${e164.slice(1)}`);
        assert.ok(hasDialablePhone(stored));
    }
    assert.equal(storedPhoneDigits(null), "");
    assert.equal(toE164Phone(""), "");
    assert.equal(hasDialablePhone("98765"), false);
});

test("masking hides all but the last four digits in every country", () => {
    assert.equal(formatMaskedPhoneIn("9876543210"), "+•• ••••• •3210");
    assert.equal(formatMaskedPhoneIn("+971501234567"), "+••••••••4567");
});

test("a saved number from another country can be kept but not typed", () => {
    const saved = "+919876543210";
    assert.equal(isSavableMobile(saved, "US", saved), true);
    assert.equal(savableMobile(saved, "US", saved), "9876543210");
    assert.equal(isSavableMobile(saved, "US"), false);
    assert.equal(isSavableMobile("", "US", ""), false);
    assert.equal(savableMobile("2133734253", "US", saved), "+12133734253");
});

test("profile, owner and referral forms follow the account country", () => {
    const schemas = [
        createProfileFormSchema("US", "United States"),
        createExclusiveOwnerFormSchema("US", "United States"),
        createReferralInviteSchema("US", "United States"),
    ];
    for (const schema of schemas) {
        const phone = schema.shape.phone;
        assert.ok(phone.safeParse("2133734253").success);
        const rejected = phone.safeParse("9820022001");
        assert.equal(
            rejected.error?.issues[0]?.message,
            "Enter a valid United States mobile number",
        );
    }
});
