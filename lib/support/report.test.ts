import assert from "node:assert/strict";
import test from "node:test";

import {
    buildGmailComposeHref,
    buildOutlookComposeHref,
    buildOutlookWorkComposeHref,
    buildSupportBody,
    buildSupportMailto,
    buildSupportSubject,
    buildYahooComposeHref,
    describeUserAgent,
} from "./report";

test("subject carries the topic tag and area, and falls back when empty", () => {
    assert.equal(
        buildSupportSubject({ topic: "bug", area: "Pipeline", subject: "  Card  won't move " }),
        "[Bug · Pipeline] Card won't move",
    );
    assert.equal(
        buildSupportSubject({ topic: "question", area: "Somewhere else", subject: "" }),
        "[Question] Help request",
    );
});

test("steps and the screenshot note appear only on bug reports", () => {
    const base = { area: "" as const, subject: "x", details: "It broke", steps: "Tap save" };
    const bug = buildSupportBody({ ...base, topic: "bug" });
    assert.match(bug, /Steps to repeat it:\nTap save/);
    assert.match(bug, /screenshots/);
    const idea = buildSupportBody({ ...base, topic: "idea" });
    assert.doesNotMatch(idea, /Steps to repeat/);
    assert.doesNotMatch(idea, /screenshots/);
});

test("diagnostics are listed when shared", () => {
    const body = buildSupportBody({
        topic: "bug",
        area: "",
        subject: "",
        details: "d",
        steps: "",
        diagnostics: {
            appName: "Ogently",
            accountEmail: "a@b.co",
            page: "/broker/pipeline",
            reportedAt: new Date("2026-01-02T03:04:05Z"),
        },
    });
    assert.match(body, /Account email: a@b.co/);
    assert.match(body, /Page: \/broker\/pipeline/);
    assert.match(body, /Sent: 2026-01-02T03:04:05.000Z/);
});

test("long mailto links are trimmed under the limit and flagged", () => {
    const short = buildSupportMailto("s@x.co", "Hi", "short body");
    assert.equal(short.trimmed, false);
    assert.match(short.href, /^mailto:s@x\.co\?subject=Hi&body=short%20body$/);

    const body = Array.from({ length: 200 }, (_, i) => `Line ${i} with some words`).join("\n");
    const long = buildSupportMailto("s@x.co", "Hi", body, 600);
    assert.equal(long.trimmed, true);
    assert.ok(long.href.length <= 600);
});

test("user agent is described in plain words", () => {
    assert.equal(
        describeUserAgent(
            "Mozilla/5.0 (Linux; Android 14; SM-A145F) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36",
        ),
        "Chrome 131 on Android 14",
    );
});

test("web compose links carry the full report", () => {
    const gmail = new URL(buildGmailComposeHref("s@x.co", "Hi there", "Line 1\nLine 2"));
    assert.equal(gmail.hostname, "mail.google.com");
    assert.equal(gmail.searchParams.get("to"), "s@x.co");
    assert.equal(gmail.searchParams.get("su"), "Hi there");
    assert.equal(gmail.searchParams.get("body"), "Line 1\nLine 2");

    const outlook = new URL(buildOutlookComposeHref("s@x.co", "Hi", "Body"));
    assert.equal(outlook.hostname, "outlook.live.com");
    assert.equal(outlook.searchParams.get("subject"), "Hi");
    assert.equal(outlook.searchParams.get("body"), "Body");
});

test("web compose links encode spaces as %20, never +", () => {
    const href = buildOutlookComposeHref("s@x.co", "Card won't move", "a b");
    assert.doesNotMatch(href, /\+/);
    assert.match(href, /subject=Card%20won/);
});

test("work Outlook and Yahoo links use their own hosts", () => {
    const work = new URL(buildOutlookWorkComposeHref("s@x.co", "Hi", "Body"));
    assert.equal(work.hostname, "outlook.office.com");
    assert.equal(work.searchParams.get("to"), "s@x.co");
    const yahoo = new URL(buildYahooComposeHref("s@x.co", "Hi", "Body"));
    assert.equal(yahoo.hostname, "compose.mail.yahoo.com");
    assert.equal(yahoo.searchParams.get("subject"), "Hi");
});
