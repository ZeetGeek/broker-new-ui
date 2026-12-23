"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { clientsApi } from "@/lib/api/clients";
import { canUnlinkLeadStage, isLostLeadStage, isWonLeadStage } from "@/lib/properties/lead-stage";
import { notifyWorkflowSaved } from "@/lib/workflows/refresh";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { PipelineStageBadge } from "@/components/shared/client-pipeline-info";
import type { PeoplePickerPerson } from "@/components/shared/people-picker";
import { PeoplePicker } from "@/components/shared/people-picker";
import { UserAvatar } from "@/components/shared/user-avatar";

import type { ClientItem } from "@/features/clients/types";
import { AddBuyerModal } from "@/features/contacts/add-buyer-modal";
import { stageTitle } from "@/features/pipeline/stage-history";
import type { RequestItem } from "@/features/properties/my-requests/types";

type BuyerProperty = Pick<RequestItem, "propertyId" | "title" | "isRent" | "amountInr" | "bhk">;

/**
 * Why this buyer may not suit the property. Shown as a quiet warning rather
 * than a block — the broker knows their buyers better than we do.
 *
 * Buy or rent is left to the status chip beside it, which already says so. Saved
 * budget and BHK are only compared for a client still looking for this kind of deal.
 */
function mismatchReason(client: ClientItem, request: BuyerProperty): string | null {
    if (client.dealStatus) return null;
    if (client.lookingFor === (request.isRent ? "buy" : "rent")) return null;

    const budgetMax = request.isRent ? (client.rentBudgetMaxInr ?? null) : client.budgetMaxInr;
    if (budgetMax !== null && request.amountInr > budgetMax) {
        return "Over budget";
    }

    if (client.bhk !== null && request.bhk > 0 && client.bhk !== request.bhk) {
        return `Wants ${client.bhk} BHK`;
    }

    return null;
}

/**
 * Chip for a client already on this property. Only a deal at New or Contacted can be
 * unlinked; anything further along is history and stays ticked.
 */
function attachedChip(stage: string | null | undefined) {
    if (canUnlinkLeadStage(stage)) return { label: "Already added", color: "stone" as const };
    if (isWonLeadStage(stage)) return { label: "Deal closed", color: "stone" as const };
    if (isLostLeadStage(stage)) return { label: "Deal lost", color: "stone" as const };
    return { label: stageTitle(stage ?? ""), color: "stone" as const };
}

/** Shown when a broker taps a client whose deal can no longer be removed here. */
export const LOCKED_DEAL_REASON =
    "This deal has reached site visit or later, so it stays on this property. Manage it from your Pipeline.";

function savedTitle(added: number, removed: number): string {
    const part = (count: number, verb: string) =>
        `${count} ${count === 1 ? "client" : "clients"} ${verb}`;
    if (added && removed) return `${part(added, "added")}, ${part(removed, "removed")}`;
    if (removed) return removed === 1 ? "Client removed from property" : part(removed, "removed");
    return added === 1 ? "Client added to property" : part(added, "added to property");
}

export function AttachBuyersModal({
    open,
    onOpenChange,
    request,
    onSaved,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    request: BuyerProperty;
    onSaved: () => void;
}) {
    const queryClient = useQueryClient();
    const [clients, setClients] = useState<ClientItem[]>([]);
    const [attachedIds, setAttachedIds] = useState<string[]>([]);
    const [attachedStages, setAttachedStages] = useState<Record<string, string | null>>({});
    /** Picker result waiting on the "remove clients?" confirmation. */
    const [pendingIds, setPendingIds] = useState<string[] | null>(null);
    const [selectedIds, setSelectedIds] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [createOpen, setCreateOpen] = useState(false);
    const [pickerKey, setPickerKey] = useState(0);
    const [loadError, setLoadError] = useState(false);
    const [revision, setRevision] = useState(0);

    useEffect(() => {
        if (!open) return undefined;

        let cancelled = false;

        const timer = window.setTimeout(() => {
            if (cancelled) return;

            setIsLoading(true);
            setLoadError(false);

            void clientsApi
                .listForProperty(request.propertyId)
                .then((result) => {
                    if (cancelled) return;
                    setClients(result.clients);
                    setAttachedIds(result.attachedIds);
                    setAttachedStages(result.attachedStages);
                    setSelectedIds(result.attachedIds);
                    setPickerKey((key) => key + 1);
                })
                .catch(() => {
                    if (cancelled) return;
                    toast.error("Couldn't load your clients. Try again.");
                    setLoadError(true);
                    setClients([]);
                    setAttachedIds([]);
                    setAttachedStages({});
                    setSelectedIds([]);
                })
                .finally(() => {
                    if (!cancelled) setIsLoading(false);
                });
        }, 0);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [open, request.propertyId, revision]);

    const people = useMemo<PeoplePickerPerson[]>(
        () =>
            clients.map((client) => ({
                id: client.id,
                name: client.name,
                role: "client" as const,
                imageUrl: client.avatarUrl,
                phoneDigits: client.phoneDigits,
                lookingFor: client.lookingFor,
                dealStatus: client.dealStatus,
                warning: mismatchReason(client, request),
                selectionLocked:
                    attachedIds.includes(client.id) &&
                    !canUnlinkLeadStage(attachedStages[client.id]),
                lockedReason: LOCKED_DEAL_REASON,
                statusChips: attachedIds.includes(client.id)
                    ? [attachedChip(attachedStages[client.id])]
                    : [],
            })),
        [clients, request, attachedIds, attachedStages],
    );

    const diff = useCallback(
        (ids: string[]) => ({
            toAttach: ids.filter((id) => !attachedIds.includes(id)),
            toDetach: attachedIds.filter(
                (id) => !ids.includes(id) && canUnlinkLeadStage(attachedStages[id]),
            ),
        }),
        [attachedIds, attachedStages],
    );

    const commit = useCallback(
        async (ids: string[]) => {
            const { toAttach, toDetach } = diff(ids);
            setIsSaving(true);
            try {
                if (toAttach.length) {
                    await clientsApi.setPropertyClients(request.propertyId, toAttach);
                }
                const failed: string[] = [];
                for (const id of toDetach) {
                    try {
                        await clientsApi.detachClientFromProperty(request.propertyId, id);
                    } catch {
                        failed.push(clients.find((client) => client.id === id)?.name ?? "A client");
                    }
                }
                const removed = toDetach.length - failed.length;
                if (toAttach.length || removed) {
                    // Only an add opens a deal to track; a pure removal says the client is kept.
                    toast.message(toAttach.length ? "client-attached" : "client-detached", {
                        title: savedTitle(toAttach.length, removed),
                    });
                    // Attaching opens deals: the pipeline, dashboard and other
                    // tabs refresh like they do after any other deal save.
                    notifyWorkflowSaved("deal");
                }
                onSaved();
                setPendingIds(null);
                if (failed.length) {
                    toast.error(
                        `Couldn't remove ${failed.join(", ")}. Close this window and try again.`,
                    );
                    return;
                }
                onOpenChange(false);
            } catch (error) {
                toast.error(
                    error instanceof Error ? error.message : "Couldn't save clients. Try again.",
                );
            } finally {
                setIsSaving(false);
            }
        },
        [clients, diff, onOpenChange, onSaved, request.propertyId],
    );

    const handleSave = useCallback(
        (ids: string[]) => {
            const { toAttach, toDetach } = diff(ids);
            if (toAttach.length === 0 && toDetach.length === 0) {
                onOpenChange(false);
                return;
            }
            // Removing deletes the client's deal on this property — confirm first.
            if (toDetach.length) {
                setPendingIds(ids);
                return;
            }
            void commit(ids);
        },
        [commit, diff, onOpenChange],
    );

    const pending = pendingIds ? diff(pendingIds) : null;
    const removing = (pending?.toDetach ?? []).map((id) => {
        const client = clients.find((item) => item.id === id);
        return {
            id,
            name: client?.name ?? "Client",
            avatarUrl: client?.avatarUrl,
            stage: attachedStages[id] ?? null,
        };
    });

    return (
        <>
            <PeoplePicker
                key={pickerKey}
                open={open}
                onOpenChange={onOpenChange}
                kinds="client"
                multiple
                people={people}
                value={selectedIds}
                onConfirm={handleSave}
                title={attachedIds.length ? "Manage clients" : "Add clients"}
                description={`Tick clients to add them to ${request.title}. You can remove a client while their deal is New or Contacted. From site visit on, deals stay in your Pipeline.`}
                confirmLabel={isSaving ? "Saving…" : "Save clients"}
                confirmDisabled={isLoading || isSaving || loadError}
                closeOnConfirm={false}
                loading={isLoading}
                errorText={loadError ? "Couldn't load your clients. Try again." : undefined}
                onRetry={() => setRevision((value) => value + 1)}
                onCreate={() => setCreateOpen(true)}
                createLabel="Create client"
                emptyHeading="No clients yet"
                emptyDescription="Create a client above, then add them to this property."
                filteredEmptyHeading="No clients match your search"
                filteredEmptyDescription="Try a different name or phone number."
                size="lg"
            />
            <AddBuyerModal
                open={createOpen}
                onOpenChange={setCreateOpen}
                onCreated={(_name, id) => {
                    for (const queryKey of [["contacts"], ["property-form", "contacts"]]) {
                        void queryClient.invalidateQueries({ queryKey });
                    }
                    notifyWorkflowSaved("contact");
                    if (id) setSelectedIds((current) => [...new Set([...current, id])]);
                    setIsLoading(true);
                    setLoadError(false);
                    void clientsApi
                        .listForProperty(request.propertyId)
                        .then((result) => {
                            setClients(result.clients);
                            setAttachedIds(result.attachedIds);
                            setAttachedStages(result.attachedStages);
                            if (id) {
                                setSelectedIds((current) => [
                                    ...new Set([...result.attachedIds, ...current, id]),
                                ]);
                            }
                            setPickerKey((key) => key + 1);
                        })
                        .catch(() => {
                            setLoadError(true);
                            toast.error(
                                "Client created, but the list didn't refresh. Close and reopen this window.",
                            );
                        })
                        .finally(() => setIsLoading(false));
                    setCreateOpen(false);
                }}
            />
            <AppModal
                open={pendingIds != null}
                onOpenChange={(next) => {
                    if (!next && !isSaving) setPendingIds(null);
                }}
                title={
                    removing.length === 1
                        ? `Remove ${removing[0]!.name} from this property?`
                        : `Remove ${removing.length} clients from this property?`
                }
                size="sm"
                footer={
                    <AppModalFooter
                        className="flex justify-end gap-2"
                        secondaryLabel="Keep clients"
                        secondaryVariant="ghost"
                        secondaryDisabled={isSaving}
                        onSecondary={() => setPendingIds(null)}
                        primaryLabel={
                            isSaving
                                ? "Removing…"
                                : removing.length === 1
                                  ? "Remove client"
                                  : `Remove ${removing.length} clients`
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
                        {removing.length === 1 ? "Their deal" : "Their deals"} for {request.title}{" "}
                        {removing.length === 1 ? "is" : "are"} still at New or Contacted, so
                        removing deletes {removing.length === 1 ? "it" : "them"}, with any site
                        visits. This can&apos;t be undone. Their client record and other properties
                        stay in your CRM.
                    </p>
                    <ul className="flex flex-col gap-3" aria-label="Clients to remove">
                        {removing.map((client) => (
                            <li key={client.id} className="flex items-center gap-2 min-inline-0">
                                <UserAvatar
                                    name={client.name}
                                    imageUrl={client.avatarUrl}
                                    size="2xs"
                                />
                                <span className="body-sm flex-1 truncate font-semibold text-ink">
                                    {client.name}
                                </span>
                                <PipelineStageBadge stage={client.stage} />
                            </li>
                        ))}
                    </ul>
                    {pending?.toAttach.length ? (
                        <p className="body-sm text-ink-muted">
                            {pending.toAttach.length === 1
                                ? "The new client you ticked will still be added."
                                : `The ${pending.toAttach.length} new clients you ticked will still be added.`}
                        </p>
                    ) : null}
                </div>
            </AppModal>
        </>
    );
}
