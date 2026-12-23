import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";

const source = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");

function luminance(hex: string): number {
    const rgb = hex.match(/[\da-f]{2}/gi)!.map((part) => {
        const value = parseInt(part, 16) / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
}

test("functional secondary text tokens meet 4.5:1 on app light surfaces", () => {
    const css = source("app/globals.css");
    const token = (name: string) =>
        css.match(new RegExp(`--color-${name}:\\s*(#[a-f0-9]{6})`, "i"))![1];
    const reference = source("features/design-system/theme/color-tokens.ts").toLowerCase();
    for (const foreground of ["ink-muted", "ink-subtle"]) {
        assert.ok(reference.includes(token(foreground)));
        for (const background of [
            "canvas",
            "surface",
            "surface-muted",
            "brand-soft",
            "brand-soft-hover",
        ]) {
            const ratio =
                (luminance(token(background)) + 0.05) / (luminance(token(foreground)) + 0.05);
            assert.ok(ratio >= 4.5, `${foreground} on ${background}: ${ratio}`);
        }
    }
});

test("cited visit and notes fields have accessible names", () => {
    const reschedule = source("features/site-visits/broker/panels/reschedule-modal.tsx");
    assert.match(reschedule, /htmlFor=\{timeId\}/);
    assert.match(reschedule, /aria-describedby=/);
    // The visit client picker searches through the shared inline select, whose
    // search box carries its own name.
    assert.match(
        source("features/site-visits/broker/panels/buyer-picker.tsx"),
        /<PeopleInlineSelect[\s\S]*?label="Client · one per visit"/,
    );
    assert.match(
        source("components/shared/people-inline-select.tsx"),
        /aria-label="Search people"/,
    );
    // Notes are a shared field named "<label> notes": "Client notes", "Owner notes".
    assert.match(
        source("features/contacts/contact-notes.tsx"),
        /aria-label=\{`\$\{label\} notes`\}/,
    );
    const contact = source("features/contacts/contact-detail-panel.tsx");
    assert.match(contact, /<ContactNotes[\s\S]*?label="Client"/);
    assert.match(contact, /<ContactNotes[\s\S]*?label="Owner"/);
});

test("phone fields and full-size actions reserve tap space by viewport width", () => {
    const css = source("app/globals.css");
    const phoneTargets = css.match(
        /@media \(width < 48rem\) \{\s*(\[data-slot="input"\],[^}]+)}/,
    )?.[1];
    assert.ok(phoneTargets);
    // Buttons keep their face size; an invisible ::after grows only the tap area.
    assert.doesNotMatch(phoneTargets, /\.touch-target/);
    assert.match(css, /\.touch-target::after\s*\{[^}]*content:\s*""/);
    assert.match(css, /--touch-target-min:\s*calc\(2\.75rem \/ var\(--layout-font-scale\)\)/);
    assert.match(phoneTargets, /\[data-slot="input"\]/);
    assert.match(phoneTargets, /min-block-size:\s*var\(--touch-target-min\)/);
    assert.match(phoneTargets, /min-inline-size:\s*var\(--touch-target-min\)/);
    assert.doesNotMatch(phoneTargets, /\[data-slot="button"\]|\.t-tab\b|\.person-name\b/);
});
