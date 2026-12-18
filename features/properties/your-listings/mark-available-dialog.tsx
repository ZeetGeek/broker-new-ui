"use client";

import { useState } from "react";

import { ApiError } from "@/lib/api/client";
import { myListingsApi } from "@/lib/api/my-listings";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { Info } from "@/components/shared/icons";

import type { MyListingItem } from "@/features/properties/your-listings/types";

/**
 * Confirm putting a sold listing back on the market. Closed contacts stay
 * closed — this only clears sold availability.
 */
export function MarkAvailableDialog({
    open,
    onOpenChange,
    propertyId,
    propertyTitle,
    onAvailable,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    propertyId: string;
    propertyTitle: string;
    onAvailable?: (updated: MyListingItem) => void;
}) {
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function handleOpenChange(next: boolean) {
        if (busy) return;
        if (!next) setError(null);
        onOpenChange(next);
    }

    async function confirm() {
        setBusy(true);
        setError(null);
        try {
            const updated = await myListingsApi.markAvailable(propertyId);
            if (!updated) throw new Error("This listing is no longer available.");
            toast.message("property-available", {
                detail: propertyTitle,
                description: "It's back on the market.",
            });
            onOpenChange(false);
            onAvailable?.(updated);
        } catch (caught) {
            // Shown in the dialog, not a toast, so it can't be missed.
            setError(
                caught instanceof ApiError || caught instanceof Error
                    ? caught.message
                    : "Couldn't put it back on the market. Try again.",
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <AppModal
            open={open}
            onOpenChange={handleOpenChange}
            size="sm"
            title="Put this property back on the market?"
            description={propertyTitle}
            footer={
                <AppModalFooter
                    className="flex flex-row flex-wrap items-center justify-end gap-2 inline-full"
                    secondaryLabel="Keep sold"
                    secondaryVariant="ghost"
                    secondaryDisabled={busy}
                    onSecondary={() => handleOpenChange(false)}
                    primaryLabel="Put back on market"
                    primaryType="button"
                    primaryVariant="accent"
                    primaryDisabled={busy}
                    primaryLoading={busy}
                    onPrimary={() => void confirm()}
                />
            }
        >
            <div className="flex gap-3 rounded-inner border border-border-warm bg-canvas p-3.5">
                <Info
                    aria-hidden
                    className="mbs-0.5 shrink-0 text-brand block-5 inline-5"
                    strokeWidth={1.75}
                />
                <div className="flex flex-col gap-1.5 min-inline-0">
                    <p className="body-sm font-semibold text-ink">Back on the market</p>
                    <p className="body-sm text-ink">
                        It shows as available again. Deals already closed as lost stay closed.
                    </p>
                </div>
            </div>
            {error ? (
                <p role="alert" className="body-sm mbs-3 text-danger">
                    {error}
                </p>
            ) : null}
        </AppModal>
    );
}
