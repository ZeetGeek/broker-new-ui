"use client";

import { type ReactNode, useId, useState } from "react";

import { copyText } from "@/lib/clipboard";
import {
    buildSupportBody,
    buildSupportMailto,
    buildSupportSubject,
    describeUserAgent,
    SUPPORT_DETAILS_MAX,
    SUPPORT_SUBJECT_MAX,
    type SupportDiagnostics,
    type SupportTopicId,
} from "@/lib/support/report";

import toast from "@/components/shared/app-toast";
import { CharacterCount } from "@/components/shared/character-count";
import { Check, CircleCheck, Copy, RotateCcw, Send } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import { APP_NAME } from "@/config";
import { useAppSelector } from "@/store/hooks";

import { SendOptionsDialog } from "./send-options-dialog";
import { SupportTopicTabs } from "./support-topic-tabs";

const DETAILS_MIN = 10;

/** How long to wait for the page to lose focus after firing mailto. */
const MAIL_APP_WAIT_MS = 1500;

const TEXTAREA_CLASS = `
  !block field-sizing-fixed resize-y rounded-control border-2 border-border-warm bg-surface
  px-4 py-3 text-control text-ink outline-none !inline-full min-block-32
  placeholder:text-ink-subtle
  hover:border-ink-subtle
  focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30
  aria-invalid:border-danger-mid
`;

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
    return (
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
            {children}
        </label>
    );
}

/** Only the path of the page they came from — never query strings with ids or search text. */
function safePath(url: string): string | null {
    try {
        const parsed = new URL(url);
        return parsed.origin === window.location.origin ? parsed.pathname : null;
    } catch {
        return null;
    }
}

function readDiagnostics(
    accountName: string | null | undefined,
    accountEmail: string | null | undefined,
): SupportDiagnostics {
    return {
        appName: APP_NAME,
        accountName,
        accountEmail,
        browser: describeUserAgent(window.navigator.userAgent),
        screen: `${window.innerWidth}×${window.innerHeight}`,
        page: document.referrer ? safePath(document.referrer) : null,
        reportedAt: new Date(),
    };
}

export function SupportReportForm({ email }: { email: string }) {
    const formId = useId();
    const user = useAppSelector((state) => state.auth.user);

    const [topic, setTopic] = useState<SupportTopicId>("bug");
    const [subject, setSubject] = useState("");
    const [details, setDetails] = useState("");
    const [shareDevice, setShareDevice] = useState(true);
    const [detailsTouched, setDetailsTouched] = useState(false);
    /**
     * "checking": mailto fired, waiting to see if the page lost focus.
     * "opened": a mail app took over. "no-app": nothing opened (no default
     * mail app on this device), so the send-options dialog opens.
     */
    const [sendState, setSendState] = useState<"idle" | "checking" | "opened" | "no-app">("idle");
    const [trimmed, setTrimmed] = useState(false);
    /** The report as it was when sent, so the dialog links match what was submitted. */
    const [sentReport, setSentReport] = useState<{ subject: string; body: string } | null>(null);
    const [optionsOpen, setOptionsOpen] = useState(false);
    const [copied, setCopied] = useState(false);
    const [copyFailed, setCopyFailed] = useState(false);

    const isBug = topic === "bug";
    const hasMessage = details.trim().length > 0;
    const hasInput = hasMessage || subject.trim().length > 0 || topic !== "bug" || !shareDevice;
    const detailsTooShort = details.trim().length < DETAILS_MIN;
    const detailsError =
        detailsTouched && detailsTooShort
            ? `Add a few words about ${isBug ? "what went wrong" : "what you need"} (at least ${DETAILS_MIN} characters).`
            : undefined;

    function buildReport() {
        const input = {
            topic,
            area: "" as const,
            subject,
            details,
            steps: "",
            // Read at send time so the screen size and page are current.
            diagnostics: shareDevice ? readDiagnostics(user?.fullName, user?.email) : null,
        };
        return { subject: buildSupportSubject(input), body: buildSupportBody(input) };
    }

    function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        setDetailsTouched(true);
        if (detailsTooShort) {
            document.getElementById(`${formId}-details`)?.focus();
            return;
        }
        openMailApp(buildReport());
    }

    function openMailApp(report: { subject: string; body: string }) {
        const mailto = buildSupportMailto(email, report.subject, report.body);
        setTrimmed(mailto.trimmed);
        setSentReport(report);
        setSendState("checking");

        // A mail app taking over blurs or hides the page. No blur within the
        // wait means mailto went nowhere — browsers give no other signal.
        let left = false;
        const markLeft = () => {
            left = true;
        };
        window.addEventListener("blur", markLeft, { once: true });
        document.addEventListener("visibilitychange", markLeft, { once: true });
        window.setTimeout(() => {
            window.removeEventListener("blur", markLeft);
            document.removeEventListener("visibilitychange", markLeft);
            setSendState(left ? "opened" : "no-app");
            if (!left) setOptionsOpen(true);
        }, MAIL_APP_WAIT_MS);

        window.location.href = mailto.href;
    }

    function handleReset() {
        setTopic("bug");
        setSubject("");
        setDetails("");
        setShareDevice(true);
        setDetailsTouched(false);
        setSendState("idle");
        setTrimmed(false);
        setSentReport(null);
        setCopied(false);
        setCopyFailed(false);
    }

    async function handleCopy() {
        const report = buildReport();
        const ok = await copyText(`To: ${email}\nSubject: ${report.subject}\n\n${report.body}`);
        setCopyFailed(!ok);
        if (!ok) return;
        setCopied(true);
        toast.success("Message copied", { description: `Paste it into an email to ${email}.` });
        window.setTimeout(() => setCopied(false), 2000);
    }

    return (
        <section
            aria-labelledby={`${formId}-heading`}
            className="
              flex flex-col gap-5 rounded-card border border-border-warm bg-surface p-4 shadow-sm
              min-inline-0
              sm:p-6
            "
        >
            <div className="flex flex-col gap-1">
                <h2 id={`${formId}-heading`} className="h5 text-ink">
                    Send us a message
                </h2>
                <p className="body-sm text-ink-muted">
                    We&apos;ll open your email app with this ready to send.
                </p>
            </div>

            <form noValidate onSubmit={handleSubmit} className="flex flex-col gap-5">
                <SupportTopicTabs value={topic} onValueChange={setTopic} />

                <div className="flex flex-col gap-2 min-inline-0">
                    <FieldLabel htmlFor={`${formId}-subject`}>Title</FieldLabel>
                    <Input
                        id={`${formId}-subject`}
                        size="lg"
                        value={subject}
                        maxLength={SUPPORT_SUBJECT_MAX}
                        onChange={(event) => setSubject(event.target.value)}
                        placeholder={
                            isBug ? "e.g. Photos won't upload" : "e.g. How do I add a client?"
                        }
                    />
                </div>

                <div className="flex flex-col gap-2 min-inline-0">
                    <FieldLabel htmlFor={`${formId}-details`}>
                        {isBug ? "What happened?" : "Message"}
                    </FieldLabel>
                    <Textarea
                        id={`${formId}-details`}
                        rows={5}
                        value={details}
                        maxLength={SUPPORT_DETAILS_MAX}
                        onChange={(event) => setDetails(event.target.value)}
                        onBlur={() => setDetailsTouched(true)}
                        aria-invalid={Boolean(detailsError) || undefined}
                        aria-describedby={`${formId}-details-help`}
                        placeholder={
                            isBug
                                ? "Where were you, what did you tap, and what went wrong?"
                                : "Write it the way you'd say it on a call."
                        }
                        className={TEXTAREA_CLASS}
                    />
                    {detailsError ? (
                        <p id={`${formId}-details-help`} className="body-xs text-danger">
                            {detailsError}
                        </p>
                    ) : (
                        <CharacterCount
                            id={`${formId}-details-help`}
                            value={details}
                            maxChars={SUPPORT_DETAILS_MAX}
                        />
                    )}
                </div>

                <label className="flex cursor-pointer items-start gap-3">
                    <Checkbox
                        checked={shareDevice}
                        onCheckedChange={(checked) => setShareDevice(checked === true)}
                        className="mbs-0.5"
                    />
                    <span className="flex flex-col gap-0.5">
                        <span className="text-sm font-medium text-ink">Include device details</span>
                        <span className="body-xs text-ink-muted">
                            Your account email, browser and screen size.
                        </span>
                    </span>
                </label>

                {sendState === "opened" ? (
                    <div role="status" className="flex items-start gap-2.5">
                        <CircleCheck
                            aria-hidden
                            className="mbs-0.5 shrink-0 text-brand block-4.5 inline-4.5"
                        />
                        <p className="body-sm text-ink-muted">
                            {trimmed
                                ? "Your email app is open with a shorter copy of the message. Tap Copy message and paste the full text before sending."
                                : "Your email app is open with the message ready — tap send there."}
                        </p>
                    </div>
                ) : null}

                {copyFailed ? (
                    <p role="alert" className="body-sm text-danger">
                        Couldn&apos;t copy on this phone. Use Open email app instead.
                    </p>
                ) : null}

                <div
                    className="
                      flex flex-col-reverse gap-2.5 border-bs border-border-warm pbs-5
                      sm:flex-row sm:items-center
                    "
                >
                    {hasInput ? (
                        <Button
                            type="button"
                            variant="ghost"
                            size="lg"
                            onClick={handleReset}
                            className="text-ink-muted hover:text-ink sm:me-auto"
                        >
                            <RotateCcw aria-hidden data-icon="inline-start" />
                            Reset
                        </Button>
                    ) : null}
                    <div className="flex flex-col-reverse gap-2.5 sm:ms-auto sm:flex-row sm:items-center">
                        {hasMessage ? (
                            <Button
                                type="button"
                                variant="outline"
                                size="lg"
                                onClick={() => void handleCopy()}
                            >
                                {copied ? (
                                    <Check aria-hidden data-icon="inline-start" />
                                ) : (
                                    <Copy aria-hidden data-icon="inline-start" />
                                )}
                                {copied ? "Copied" : "Copy message"}
                            </Button>
                        ) : null}
                        <Button
                            type="submit"
                            variant="accent"
                            size="lg"
                            loading={sendState === "checking"}
                        >
                            <Send aria-hidden data-icon="inline-start" />
                            {sendState === "checking" ? "Opening…" : "Open email app"}
                        </Button>
                    </div>
                </div>
            </form>

            {sentReport ? (
                <SendOptionsDialog
                    open={optionsOpen}
                    onOpenChange={setOptionsOpen}
                    email={email}
                    subject={sentReport.subject}
                    body={sentReport.body}
                    onCopy={() => void handleCopy()}
                    onRetryApp={() => openMailApp(sentReport)}
                />
            ) : null}
        </section>
    );
}
