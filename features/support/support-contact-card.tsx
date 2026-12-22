"use client";

import { useState } from "react";

import { copyText } from "@/lib/clipboard";

import toast from "@/components/shared/app-toast";
import { Check, Copy, MailIcon } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

/** Light strip with the support inbox — same weight as the dashboard stat row. */
export function SupportContactCard({ email }: { email: string }) {
    const [copied, setCopied] = useState(false);
    const [copyFailed, setCopyFailed] = useState(false);

    async function handleCopy() {
        const ok = await copyText(email);
        setCopyFailed(!ok);
        if (!ok) return;
        setCopied(true);
        toast.success("Email address copied");
        window.setTimeout(() => setCopied(false), 2000);
    }

    return (
        <section
            aria-labelledby="support-contact-heading"
            className="rounded-card border border-border-warm bg-surface p-4 shadow-sm sm:px-6 sm:py-5"
        >
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3 min-inline-0">
                    {/* Same tile as the tips list, in brand green. */}
                    <span
                        className="
                          flex shrink-0 items-center justify-center rounded-inner border
                          border-current/25 bg-brand-soft text-brand block-10 inline-10
                        "
                    >
                        <MailIcon aria-hidden className="block-5 inline-5" />
                    </span>
                    <div className="flex flex-col gap-0.5 min-inline-0">
                        <h2 id="support-contact-heading" className="text-sm font-semibold text-ink">
                            Email support
                        </h2>
                        <a
                            href={`mailto:${email}`}
                            className="
                              text-base font-semibold break-all text-brand underline-offset-4
                              hover:underline
                            "
                        >
                            {email}
                        </a>
                    </div>
                </div>
                <Button
                    type="button"
                    variant="outline"
                    size="default"
                    onClick={() => void handleCopy()}
                    className="self-start sm:self-auto"
                >
                    {copied ? (
                        <Check aria-hidden data-icon="inline-start" />
                    ) : (
                        <Copy aria-hidden data-icon="inline-start" />
                    )}
                    {copied ? "Copied" : "Copy address"}
                </Button>
            </div>
            {copyFailed ? (
                <p role="alert" className="body-sm mbs-3 text-danger">
                    Couldn&apos;t copy on this phone. Press and hold the address to copy it.
                </p>
            ) : null}
        </section>
    );
}
