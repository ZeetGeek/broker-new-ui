"use client";

import { useEffect, useRef } from "react";

import type { DeletedPhoneHolder } from "@/lib/contacts/contact-conflict";
import { formatPersonName } from "@/lib/format/person-name";

import { Button } from "@/components/ui/button";

/** Shown in the add and edit forms when a deleted contact has the number. */
export function DeletedPhoneNotice({
    type,
    holder,
    busy,
    isRestoring,
    onDifferentPerson,
    onRestore,
}: {
    type: "buyer" | "owner";
    holder: DeletedPhoneHolder;
    busy: boolean;
    isRestoring: boolean;
    onDifferentPerson: () => void;
    onRestore: () => void;
}) {
    const ref = useRef<HTMLDivElement>(null);
    // Save sits at the bottom of a long form; bring the choice into view.
    useEffect(() => {
        ref.current?.scrollIntoView({ block: "center" });
    }, []);
    const name = holder.contact ? formatPersonName(holder.contact.name) : null;
    const kind = type === "owner" ? "an owner" : "a client";

    return (
        <div
            ref={ref}
            role="alert"
            className="rounded-inner border border-brand/20 bg-brand-soft px-3.5 py-3"
        >
            <p className="body-sm text-ink">
                {name ? (
                    <>
                        This number belongs to <strong>{name}</strong>, {kind} you deleted.
                    </>
                ) : (
                    <>This number belongs to {kind} who was deleted.</>
                )}
            </p>
            <div className="mbs-2 flex flex-wrap gap-2">
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={onDifferentPerson}
                >
                    This is a different person
                </Button>
                {name ? (
                    <Button
                        type="button"
                        size="sm"
                        variant="accent"
                        disabled={busy}
                        loading={isRestoring}
                        onClick={onRestore}
                    >
                        Restore {name}
                    </Button>
                ) : null}
            </div>
        </div>
    );
}
