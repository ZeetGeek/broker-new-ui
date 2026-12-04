"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { type AttachableProperty, listAttachableProperties } from "@/lib/api/attachable-properties";
import { clientsApi, PartialClientAttachError } from "@/lib/api/clients";

import toast from "@/components/shared/app-toast";
import { mapAttachablePropertyToPicker } from "@/components/shared/map-to-property-picker-property";
import { PropertyPicker } from "@/components/shared/property-picker";

import type { BuyerRow } from "@/features/contacts/types";

/** Minimal buyer shape — works after create before the list row is refetched. */
export type AttachBuyerTarget = {
    id: string;
    name: string;
    attachedProperties?: BuyerRow["attachedProperties"];
};

export function AttachBuyerPropertiesModal({
    open,
    onOpenChange,
    buyer,
    onSaved,
    onChanged,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    buyer: AttachBuyerTarget;
    onSaved: () => void;
    onChanged?: () => void;
}) {
    const [properties, setProperties] = useState<AttachableProperty[]>([]);
    const [attachedIds, setAttachedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [loadError, setLoadError] = useState(false);
    const [retryVersion, setRetryVersion] = useState(0);
    const [pickerKey, setPickerKey] = useState(0);

    useEffect(() => {
        if (!open) return undefined;

        let cancelled = false;
        const controller = new AbortController();
        const timer = window.setTimeout(() => {
            if (cancelled) return;
            setIsLoading(true);
            setLoadError(false);
            setProperties([]);
            const already = (buyer.attachedProperties ?? []).map((item) => item.id);
            setAttachedIds(already);

            void listAttachableProperties(controller.signal)
                .then((rows) => {
                    if (cancelled) return;
                    setProperties(rows);
                    setPickerKey((value) => value + 1);
                })
                .catch(() => {
                    if (cancelled) return;
                    setLoadError(true);
                    setProperties([]);
                })
                .finally(() => {
                    if (!cancelled) setIsLoading(false);
                });
        }, 0);

        return () => {
            cancelled = true;
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [buyer.id, buyer.attachedProperties, open, retryVersion]);

    const unlinked = useMemo(
        () => properties.filter((property) => !attachedIds.includes(property.id)),
        [properties, attachedIds],
    );

    const pickerProperties = useMemo(() => unlinked.map(mapAttachablePropertyToPicker), [unlinked]);

    const handleSave = useCallback(
        (ids: string[]) => {
            if (isLoading || isSaving || loadError) return;
            const toAttach = ids.filter((id) => !attachedIds.includes(id));
            if (toAttach.length === 0) {
                onOpenChange(false);
                return;
            }

            setIsSaving(true);
            void clientsApi
                .attachClientToProperties(buyer.id, toAttach)
                .then(({ linkedPropertyIds, skippedPropertyIds }) => {
                    if (linkedPropertyIds.length === 0) {
                        // Nothing new was linked: this client already has a
                        // (possibly closed) deal on every property picked.
                        setAttachedIds((current) => [
                            ...new Set([...current, ...skippedPropertyIds]),
                        ]);
                        setPickerKey((value) => value + 1);
                        toast.error(
                            skippedPropertyIds.length === 1
                                ? `${buyer.name} already has a deal on this property. Open it from Pipeline to reopen it.`
                                : `${buyer.name} already has deals on these properties. Open them from Pipeline to reopen them.`,
                        );
                        return;
                    }
                    toast.message("client-attached", {
                        title:
                            linkedPropertyIds.length === 1
                                ? "Client attached to property"
                                : `Client attached to ${linkedPropertyIds.length} properties`,
                        ...(skippedPropertyIds.length > 0
                            ? {
                                  detail: `${skippedPropertyIds.length} already had a deal and ${skippedPropertyIds.length === 1 ? "was" : "were"} skipped.`,
                              }
                            : {}),
                    });
                    onSaved();
                    onOpenChange(false);
                })
                .catch((error) => {
                    if (
                        error instanceof PartialClientAttachError &&
                        error.attachedPropertyIds.length
                    ) {
                        setAttachedIds((current) => [
                            ...new Set([...current, ...error.attachedPropertyIds]),
                        ]);
                        setPickerKey((value) => value + 1);
                        onChanged?.();
                    }
                    toast.error(
                        error instanceof Error
                            ? error.message
                            : "Couldn’t link properties. Try again.",
                    );
                })
                .finally(() => setIsSaving(false));
        },
        [
            attachedIds,
            buyer.id,
            buyer.name,
            onOpenChange,
            onSaved,
            onChanged,
            isLoading,
            isSaving,
            loadError,
        ],
    );

    const linkedCount = attachedIds.length;
    const description =
        linkedCount > 0
            ? `Choose more properties to link to ${buyer.name}. ${linkedCount === 1 ? "The 1 already linked stays" : `The ${linkedCount} already linked stay`} linked.`
            : `Choose properties to link to ${buyer.name}.`;

    return (
        <PropertyPicker
            key={pickerKey}
            open={open}
            onOpenChange={(next) => {
                if (!isSaving) onOpenChange(next);
            }}
            multiple
            properties={pickerProperties}
            value={[]}
            onConfirm={handleSave}
            title="Attach properties"
            description={description}
            confirmLabel={isSaving ? "Saving…" : "Save links"}
            confirmDisabled={isLoading || isSaving || loadError}
            closeOnConfirm={false}
            loading={isLoading}
            errorText={loadError ? "Couldn’t load properties. Try again." : undefined}
            onRetry={() => setRetryVersion((value) => value + 1)}
            emptyHeading="No available properties yet"
            emptyDescription={
                linkedCount > 0
                    ? "This client is already linked to every listing you can attach."
                    : "Add a property to My listings, then link this client here."
            }
            filteredEmptyHeading="No properties match your search"
            filteredEmptyDescription="Try a different title, locality or city."
            searchPlaceholder="Search by title, locality or city"
        />
    );
}
