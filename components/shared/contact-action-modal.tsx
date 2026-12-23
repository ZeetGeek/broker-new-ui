"use client";

import { type ComponentProps, type SyntheticEvent, useState } from "react";

import { formatPhoneIn, formatTelUrl, formatWhatsAppUrl } from "@/lib/format/phone";
import { cn } from "@/lib/utils";

import { AppModal } from "@/components/shared/app-modal";
import { CallIcon, Lock, WhatsAppIcon } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";

export type ContactChannel = "call" | "whatsapp";

export type ActionContact = {
    /** Stable key; falls back to `role-name`. */
    id?: string;
    name: string;
    /** Section label — "Client", "Owner", … */
    role: string;
    avatarUrl?: string;
    phoneDigits?: string | null;
    /** Prefilled WhatsApp text for this person. */
    message?: string;
    /**
     * Why this person can't be reached right now ("Not representing").
     * Set it and the row shows this reason instead of an action.
     */
    unavailableReason?: string;
};

type ContactActionModalProps = {
    channel: ContactChannel;
    contacts: ActionContact[];
    /** Screen-reader label for the trigger, e.g. "Call client or owner". */
    label: string;
    /** Shown under the modal title so the broker knows which deal this is. */
    subject?: string;
    variant?: ComponentProps<typeof Button>["variant"];
    size?: ComponentProps<typeof Button>["size"];
    className?: string;
};

const CHANNEL = {
    call: { Icon: CallIcon, text: "Call", title: "Who do you want to call?" },
    whatsapp: { Icon: WhatsAppIcon, text: "WhatsApp", title: "Who do you want to message?" },
} as const;

function hasPhone(phone?: string | null): phone is string {
    return (phone?.replace(/\D/g, "").length ?? 0) >= 10;
}

function reachable(contact: ActionContact): contact is ActionContact & { phoneDigits: string } {
    return !contact.unavailableReason && hasPhone(contact.phoneDigits);
}

/** Keep clicks, drags and keys inside the modal from reaching a clickable or draggable card. */
function stop(event: SyntheticEvent) {
    event.stopPropagation();
}

/**
 * One "Call" or "WhatsApp" button for a surface that shows more than one party
 * (client + owner). It opens a small modal that lists each person under their
 * role, with their number and the action — so the broker always sees who they
 * are about to reach.
 */
export function ContactActionModal({
    channel,
    contacts,
    label,
    subject,
    variant = "outline",
    size = "md",
    className,
}: ContactActionModalProps) {
    const [open, setOpen] = useState(false);
    const people = contacts.filter((contact) => contact.name.trim());
    const { Icon, text, title } = CHANNEL[channel];

    return (
        // React portal events bubble through this wrapper, so the card never
        // sees a click, drag or key press that started in the modal.
        <span className="contents" onClick={stop} onPointerDown={stop} onKeyDown={stop}>
            <Button
                data-cta={channel}
                type="button"
                variant={variant}
                size={size}
                disabled={!people.some(reachable)}
                className={cn("min-inline-0", className)}
                aria-label={label}
                onClick={() => setOpen(true)}
            >
                <Icon aria-hidden className="shrink-0 block-4.5 inline-4.5" strokeWidth={1.75} />
                {text}
            </Button>
            <AppModal
                open={open}
                onOpenChange={setOpen}
                title={title}
                description={subject}
                size="sm"
            >
                <ul className="flex flex-col gap-2">
                    {people.map((contact) => (
                        <ContactOption
                            key={contact.id ?? `${contact.role}-${contact.name}`}
                            contact={contact}
                            channel={channel}
                            onDone={() => setOpen(false)}
                        />
                    ))}
                </ul>
            </AppModal>
        </span>
    );
}

function ContactOption({
    contact,
    channel,
    onDone,
}: {
    contact: ActionContact;
    channel: ContactChannel;
    onDone: () => void;
}) {
    const ok = reachable(contact);
    const { Icon, text } = CHANNEL[channel];
    // A contact with no name arrives as its role ("Owner"); don't say it twice.
    const named = contact.name.trim().toLowerCase() !== contact.role.trim().toLowerCase();

    return (
        <li
            className={cn(
                "flex items-center gap-3 rounded-inner border p-3 min-inline-0",
                ok
                    ? "border-border-warm bg-surface shadow-xs"
                    : "border-dashed border-border-warm bg-surface-muted/60",
            )}
        >
            <UserAvatar
                name={contact.name}
                imageUrl={contact.avatarUrl}
                size="md"
                className={cn("shrink-0", !ok && "opacity-50 grayscale")}
            />
            <div className="flex flex-1 flex-col gap-0.5 min-inline-0">
                <span className="eyebrow text-ink-subtle">{contact.role}</span>
                <span
                    className={cn(
                        "truncate text-sm font-semibold",
                        ok ? "text-ink" : "text-ink-muted",
                    )}
                >
                    {named ? contact.name : "Name not added"}
                </span>
                {ok ? (
                    <span className="body-sm tabular whitespace-nowrap text-ink-muted">
                        {formatPhoneIn(contact.phoneDigits)}
                    </span>
                ) : (
                    <span className="body-sm flex items-center gap-1 text-ink-subtle">
                        <Lock aria-hidden className="shrink-0 block-3.5 inline-3.5" />
                        {contact.unavailableReason ?? "No phone number"}
                    </span>
                )}
            </div>
            {ok ? (
                <Button
                    data-cta={channel}
                    variant="outline"
                    size="sm"
                    nativeButton={false}
                    className="shrink-0"
                    render={
                        <a
                            href={
                                channel === "call"
                                    ? formatTelUrl(contact.phoneDigits)
                                    : formatWhatsAppUrl(contact.phoneDigits, contact.message)
                            }
                            {...(channel === "whatsapp"
                                ? { target: "_blank", rel: "noopener noreferrer" }
                                : {})}
                            aria-label={`${text} ${contact.role.toLowerCase()} ${named ? contact.name : ""}`.trim()}
                            onClick={onDone}
                        />
                    }
                >
                    <Icon aria-hidden strokeWidth={1.75} />
                    {text}
                </Button>
            ) : null}
        </li>
    );
}
