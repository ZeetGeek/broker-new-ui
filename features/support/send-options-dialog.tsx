"use client";

import type { ReactNode } from "react";

import { addCollection, Icon } from "@iconify/react/offline";

import {
    buildGmailComposeHref,
    buildOutlookComposeHref,
    buildOutlookWorkComposeHref,
    buildYahooComposeHref,
} from "@/lib/support/report";
import { cn } from "@/lib/utils";

import { AppModal } from "@/components/shared/app-modal";
import {
    type AppIcon,
    ChevronRight,
    Copy,
    ExternalLink,
    MailIcon,
} from "@/components/shared/icons";

import providerIcons from "./email-provider-icons.json";

// Brand logos are bundled offline (Iconify JSON), same as the share menu.
addCollection(providerIcons);

type Provider = {
    id: string;
    name: string;
    hint: string;
    icon: string;
    buildHref: (email: string, subject: string, body: string) => string;
};

const PROVIDERS: Provider[] = [
    {
        id: "gmail",
        name: "Gmail",
        hint: "gmail.com",
        icon: "support-mail:gmail",
        buildHref: buildGmailComposeHref,
    },
    {
        id: "outlook",
        name: "Outlook",
        hint: "Outlook.com, Hotmail, Live",
        icon: "support-mail:outlook",
        buildHref: buildOutlookComposeHref,
    },
    {
        id: "outlook-work",
        name: "Outlook for work",
        hint: "Microsoft 365 work or school",
        icon: "support-mail:outlook",
        buildHref: buildOutlookWorkComposeHref,
    },
    {
        id: "yahoo",
        name: "Yahoo Mail",
        hint: "yahoo.com",
        icon: "support-mail:yahoo",
        buildHref: buildYahooComposeHref,
    },
];

const ROW_CLASS = `
  flex items-center gap-3 px-3 py-3 text-start transition-colors duration-160 outline-none
  min-block-16
  hover:bg-surface-muted/60
  focus-visible:bg-surface-muted/60 focus-visible:ring-3 focus-visible:ring-ring/30
  focus-visible:ring-inset
`;

const TILE_CLASS = `
  flex shrink-0 items-center justify-center rounded-inner border border-border-warm bg-surface
  block-10 inline-10
`;

function OptionText({ title, hint }: { title: string; hint: string }) {
    return (
        <span className="flex flex-1 flex-col gap-0.5 min-inline-0">
            <span className="text-sm font-semibold text-ink">{title}</span>
            <span className="body-xs text-ink-muted">{hint}</span>
        </span>
    );
}

function OptionList({ children, label }: { children: ReactNode; label: string }) {
    return (
        <ul
            aria-label={label}
            className="
              flex flex-col divide-y divide-border-warm overflow-hidden rounded-inner border
              border-border-warm bg-surface
            "
        >
            {children}
        </ul>
    );
}

function ActionRow({
    Icon: RowIcon,
    title,
    hint,
    onClick,
}: {
    Icon: AppIcon;
    title: string;
    hint: string;
    onClick: () => void;
}) {
    return (
        <li>
            <button type="button" onClick={onClick} className={cn(ROW_CLASS, "inline-full")}>
                <span className={cn(TILE_CLASS, "text-ink-muted")}>
                    <RowIcon aria-hidden className="block-5 inline-5" />
                </span>
                <OptionText title={title} hint={hint} />
                <ChevronRight aria-hidden className="shrink-0 text-ink-subtle block-4 inline-4" />
            </button>
        </li>
    );
}

/**
 * Shown when "Open email app" found no mail app on the device. Every option
 * carries the same subject and body, so the user only presses send.
 */
export function SendOptionsDialog({
    open,
    onOpenChange,
    email,
    subject,
    body,
    onCopy,
    onRetryApp,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    email: string;
    subject: string;
    body: string;
    onCopy: () => void;
    onRetryApp: () => void;
}) {
    return (
        <AppModal
            open={open}
            onOpenChange={onOpenChange}
            title="Send from your browser"
            description="No email app opened on this device. Pick your email — the message is already filled in."
            size="md"
            padding="md"
            bodyClassName="flex flex-col gap-5 py-5"
            footerClassName="py-3"
            footer={
                <p className="body-xs text-ink-subtle">
                    Messages go to <span className="font-semibold text-ink">{email}</span>
                </p>
            }
        >
            <section className="flex flex-col gap-2">
                <h3 className="eyebrow px-1">Open in</h3>
                <OptionList label="Email websites">
                    {PROVIDERS.map((provider) => (
                        <li key={provider.id}>
                            <a
                                href={provider.buildHref(email, subject, body)}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => onOpenChange(false)}
                                className={ROW_CLASS}
                            >
                                <span className={TILE_CLASS}>
                                    <Icon icon={provider.icon} width={22} height={22} />
                                </span>
                                <OptionText title={provider.name} hint={provider.hint} />
                                <ExternalLink
                                    aria-hidden
                                    className="shrink-0 text-ink-subtle block-4 inline-4"
                                />
                                <span className="sr-only">(opens in a new tab)</span>
                            </a>
                        </li>
                    ))}
                </OptionList>
            </section>

            <section className="flex flex-col gap-2">
                <h3 className="eyebrow px-1">Or</h3>
                <OptionList label="Other ways to send">
                    <ActionRow
                        Icon={Copy}
                        title="Copy message"
                        hint="Paste it into any email app"
                        onClick={() => {
                            onCopy();
                            onOpenChange(false);
                        }}
                    />
                    <ActionRow
                        Icon={MailIcon}
                        title="Try my email app again"
                        hint="If you just set one up"
                        onClick={() => {
                            onOpenChange(false);
                            onRetryApp();
                        }}
                    />
                </OptionList>
            </section>
        </AppModal>
    );
}
