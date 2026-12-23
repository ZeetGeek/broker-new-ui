"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { type AttachableProperty, listAttachableProperties } from "@/lib/api/attachable-properties";
import { clientsApi, PartialClientAttachError } from "@/lib/api/clients";
import { canUnlinkLeadStage, isLostLeadStage, isWonLeadStage } from "@/lib/properties/lead-stage";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { PipelineStageBadge } from "@/components/shared/client-pipeline-info";
import { mapAttachablePropertyToPicker } from "@/components/shared/map-to-property-picker-property";
import { PropertyCoverImage } from "@/components/shared/property-cover-image";
import { PropertyPicker, type PropertyPickerProperty } from "@/components/shared/property-picker";

import type { BuyerRow } from "@/features/contacts/types";
import { stageTitle } from "@/features/pipeline/stage-history";

/** Minimal buyer shape — works after create before the list row is refetched. */
export type AttachBuyerTarget = {
    id: string;
    name: string;
    attachedProperties?: BuyerRow["attachedProperties"];
    /** Deal stages per property; decides which links can still be removed. */
    leads?: BuyerRow["leads"];
};

const LOCKED_DEAL_REASON =
    "This deal has reached site visit or later, so it stays linked. Manage it from your Pipeline.";

/** Chip on a property this client is already linked to: its deal stage. */
function linkedChip(stage: string | null | undefined) {
    if (!stage || stage === "new") return { label: "Linked · New", color: "emerald" as const };
    if (isWonLeadStage(stage)) return { label: "Deal closed", color: "stone" as const };
    if (isLostLeadStage(stage)) return { label: "Deal lost", color: "stone" as const };
    return {
        label: `Linked · ${stageTitle(stage)}`,
        color: canUnlinkLeadStage(stage) ? ("emerald" as const) : ("amber" as const),
    };
}

function savedTitle(added: number, removed: number): string {
    const part = (count: number, verb: string) =>
        `${count} ${count === 1 ? "property" : "properties"} ${verb}`;
    if (added && removed) return `${part(added, "linked")}, ${part(removed, "removed")}`;
    if (removed) return removed === 1 ? "Property removed from client" : part(removed, "removed");
    return added === 1 ? "Client attached to property" : `Client attached to ${added} properties`;
}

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
    /** Picker result waiting on the "remove properties?" confirmation. */
    const [pendingIds, setPendingIds] = useState<string[] | null>(null);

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

    /** Deal stage per property; an active deal wins over a finished one. */
    const stages = useMemo(() => {
        const map: Record<string, string | null> = {};
        for (const lead of buyer.leads ?? []) {
            const current = map[lead.propertyId];
            if (current === undefined || isWonLeadStage(current) || isLostLeadStage(current)) {
                map[lead.propertyId] = lead.stage;
            }
        }
        return map;
    }, [buyer.leads]);

    const pickerProperties = useMemo<PropertyPickerProperty[]>(() => {
        const listed = new Set(properties.map((property) => property.id));
        // Linked properties the attach list leaves out (sold, draft, …) are
        // still shown, so the broker sees every link.
        const extraLinked = (buyer.attachedProperties ?? [])
            .filter((item) => attachedIds.includes(item.id) && !listed.has(item.id))
            .map((item) => {
                // The attach list has no row for it, so its ask price comes
                // from this client's deal on it.
                const lead = (buyer.leads ?? []).find((entry) => entry.propertyId === item.id);
                return mapAttachablePropertyToPicker({
                    id: item.id,
                    title: item.title,
                    city: lead?.city || undefined,
                    locality: item.locality || undefined,
                    imageUrl: item.coverUrl || undefined,
                    propertyType: item.propertyType || null,
                    isRent: lead?.isRent,
                    amountInr: lead?.listPriceInr ?? undefined,
                    commissionPercent: lead?.commissionPercent ?? null,
                    commissionAmount: lead?.commissionAmountInr ?? null,
                });
            });
        const rows: PropertyPickerProperty[] = [
            ...extraLinked,
            ...properties.map(mapAttachablePropertyToPicker),
        ];
        return rows
            .map((row) => {
                if (!attachedIds.includes(row.id)) return row;
                const stage = stages[row.id];
                const locked = !canUnlinkLeadStage(stage);
                return {
                    ...row,
                    statusChips: [linkedChip(stage)],
                    selectionLocked: locked,
                    lockedReason: locked ? LOCKED_DEAL_REASON : undefined,
                };
            })
            .sort(
                (a, b) => Number(attachedIds.includes(b.id)) - Number(attachedIds.includes(a.id)),
            );
    }, [attachedIds, buyer.attachedProperties, buyer.leads, properties, stages]);

    const diff = useCallback(
        (ids: string[]) => ({
            toAttach: ids.filter((id) => !attachedIds.includes(id)),
            toDetach: attachedIds.filter(
                (id) => !ids.includes(id) && canUnlinkLeadStage(stages[id]),
            ),
        }),
        [attachedIds, stages],
    );

    const commit = useCallback(
        async (ids: string[]) => {
            const { toAttach, toDetach } = diff(ids);
            setIsSaving(true);
            try {
                let added = 0;
                let skipped: string[] = [];
                if (toAttach.length) {
                    try {
                        const result = await clientsApi.attachClientToProperties(
                            buyer.id,
                            toAttach,
                        );
                        added = result.linkedPropertyIds.length;
                        skipped = result.skippedPropertyIds;
                    } catch (error) {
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
                        throw error;
                    }
                }

                const failed: string[] = [];
                for (const id of toDetach) {
                    try {
                        await clientsApi.detachClientFromProperty(id, buyer.id);
                    } catch {
                        failed.push(
                            pickerProperties.find((property) => property.id === id)?.title ??
                                "A property",
                        );
                    }
                }
                const removed = toDetach.length - failed.length;

                if (toAttach.length && added === 0 && removed === 0 && !failed.length) {
                    // Nothing new was linked: this client already has a
                    // (possibly closed) deal on every property picked.
                    setAttachedIds((current) => [...new Set([...current, ...skipped])]);
                    setPickerKey((value) => value + 1);
                    toast.error(
                        skipped.length === 1
                            ? `${buyer.name} already has a deal on this property. Open it from Pipeline to reopen it.`
                            : `${buyer.name} already has deals on these properties. Open them from Pipeline to reopen them.`,
                    );
                    return;
                }

                if (added || removed) {
                    toast.message(added ? "client-attached" : "client-detached", {
                        title: savedTitle(added, removed),
                        ...(skipped.length > 0
                            ? {
                                  detail: `${skipped.length} already had a deal and ${skipped.length === 1 ? "was" : "were"} skipped.`,
                              }
                            : {}),
                    });
                }
                setPendingIds(null);
                if (failed.length) {
                    onChanged?.();
                    toast.error(
                        `Couldn't remove ${failed.join(", ")}. Close this window and try again.`,
                    );
                    return;
                }
                onSaved();
                onOpenChange(false);
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : "Couldn’t save links. Try again.",
                );
            } finally {
                setIsSaving(false);
            }
        },
        [buyer.id, buyer.name, diff, onChanged, onOpenChange, onSaved, pickerProperties],
    );

    const handleSave = useCallback(
        (ids: string[]) => {
            if (isLoading || isSaving || loadError) return;
            const { toAttach, toDetach } = diff(ids);
            if (toAttach.length === 0 && toDetach.length === 0) {
                onOpenChange(false);
                return;
            }
            // Removing deletes the client's deal on that property — confirm first.
            if (toDetach.length) {
                setPendingIds(ids);
                return;
            }
            void commit(ids);
        },
        [commit, diff, isLoading, isSaving, loadError, onOpenChange],
    );

    const pending = pendingIds ? diff(pendingIds) : null;
    const removing = (pending?.toDetach ?? []).map((id) => {
        const property = pickerProperties.find((item) => item.id === id);
        return {
            id,
            title: property?.title ?? "Property",
            imageUrl: property?.imageUrl,
            propertyType: property?.propertyType ?? property?.propertyTypeLabel,
            stage: stages[id] ?? null,
        };
    });

    const linkedCount = attachedIds.length;
    const description =
        linkedCount > 0
            ? `Tick properties to link to ${buyer.name}. Untick one to remove it while its deal is New or Contacted.`
            : `Choose properties to link to ${buyer.name}.`;

    return (
        <>
            <PropertyPicker
                key={pickerKey}
                open={open}
                onOpenChange={(next) => {
                    if (!isSaving) onOpenChange(next);
                }}
                multiple
                properties={pickerProperties}
                value={attachedIds}
                onConfirm={handleSave}
                title={linkedCount > 0 ? "Manage properties" : "Attach properties"}
                description={description}
                confirmLabel={isSaving ? "Saving…" : "Save links"}
                confirmDisabled={isLoading || isSaving || loadError}
                closeOnConfirm={false}
                loading={isLoading}
                errorText={loadError ? "Couldn’t load properties. Try again." : undefined}
                onRetry={() => setRetryVersion((value) => value + 1)}
                emptyHeading="No available properties yet"
                emptyDescription="Add a property to My listings, then link this client here."
                filteredEmptyHeading="No properties match your search"
                filteredEmptyDescription="Try a different title, locality or city."
                searchPlaceholder="Search by title, locality or city"
            />
            <AppModal
                open={pendingIds != null}
                onOpenChange={(next) => {
                    if (!next && !isSaving) setPendingIds(null);
                }}
                title={
                    removing.length === 1
                        ? `Remove ${buyer.name} from ${removing[0]!.title}?`
                        : `Remove ${buyer.name} from ${removing.length} properties?`
                }
                size="sm"
                footer={
                    <AppModalFooter
                        className="flex justify-end gap-2"
                        secondaryLabel="Keep links"
                        secondaryVariant="ghost"
                        secondaryDisabled={isSaving}
                        onSecondary={() => setPendingIds(null)}
                        primaryLabel={
                            isSaving
                                ? "Removing…"
                                : removing.length === 1
                                  ? "Remove property"
                                  : `Remove ${removing.length} properties`
                        }
                        primaryType="button"
                        primaryVariant="destructive"
                        primaryLoading={isSaving}
                        onPrimary={() => {
                            if (pendingIds) void commit(pendingIds);
                        }}
                    />
                }
            >
                <div className="flex flex-col gap-4">
                    <p className="text-sm/6 text-ink-muted">
                        Removing deletes {removing.length === 1 ? "this deal" : "these deals"} and
                        {removing.length === 1 ? " its" : " their"} history. This can&apos;t be
                        undone. {buyer.name} and their other properties stay in your CRM.
                    </p>
                    <ul className="flex flex-col gap-3" aria-label="Properties to remove">
                        {removing.map((property) => (
                            <li key={property.id} className="flex items-center gap-2 min-inline-0">
                                <PropertyCoverImage
                                    src={property.imageUrl}
                                    propertyType={property.propertyType || property.title}
                                    alt=""
                                    size={32}
                                    className="shrink-0"
                                />
                                <span className="body-sm flex-1 truncate font-semibold text-ink">
                                    {property.title}
                                </span>
                                <PipelineStageBadge stage={property.stage} />
                            </li>
                        ))}
                    </ul>
                    {pending?.toAttach.length ? (
                        <p className="body-sm text-ink-muted">
                            {pending.toAttach.length === 1
                                ? "The new property you ticked will still be linked."
                                : `The ${pending.toAttach.length} new properties you ticked will still be linked.`}
                        </p>
                    ) : null}
                </div>
            </AppModal>
        </>
    );
}
