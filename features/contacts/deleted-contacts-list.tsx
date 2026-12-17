"use client";

import { useState } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { contactsApi } from "@/lib/api/contacts";
import { refreshContactData } from "@/lib/contacts/refresh-contact-data";
import { formatPersonName } from "@/lib/format/person-name";
import { cn } from "@/lib/utils";
import { useInfiniteItems } from "@/hooks/use-infinite-items";

import { EmptyStateAction } from "@/components/empty-state";
import toast from "@/components/shared/app-toast";
import { DateDisplay } from "@/components/shared/date-display";
import { EmptyState } from "@/components/shared/empty-state";
import { AlertCircle, RefreshCw, RotateCcw, Search, Trash2 } from "@/components/shared/icons";
import { InfiniteListStatus } from "@/components/shared/infinite-list-status";
import { PhoneNumber } from "@/components/shared/phone-number";
import { UserAvatar } from "@/components/shared/user-avatar";
import { WindowVirtualGrid } from "@/components/shared/window-virtual-grid";
import { Button } from "@/components/ui/button";

import { dismissContactDeletedToast } from "@/features/contacts/contact-toast";
import { ContactsSkeleton } from "@/features/contacts/contacts-skeleton";
import { EraseContactDialog } from "@/features/contacts/erase-contact-dialog";
import { useRestoreContact } from "@/features/contacts/restore-contact";
import type { DeletedContact } from "@/features/contacts/types";

const GRID_BREAKPOINTS = [
    { minWidth: 768, columns: 2 },
    { minWidth: 1280, columns: 3 },
];

const count = (amount: number, one: string, many: string) =>
    amount > 0 ? `${amount} ${amount === 1 ? one : many}` : null;

function historyLine(contact: DeletedContact): string {
    const parts = [
        count(contact.wonDealCount, "won deal", "won deals"),
        count(contact.lostDealCount, "lost deal", "lost deals"),
        count(contact.propertyCount, "linked property", "linked properties"),
    ].filter(Boolean);
    if (parts.length > 0) return parts.join(" · ");
    return contact.type === "buyer" ? "No won or lost deals" : "No linked properties";
}

function DeletedContactCard({
    contact,
    isRestoring,
    disabled,
    onRestore,
    onErase,
}: {
    contact: DeletedContact;
    isRestoring: boolean;
    disabled: boolean;
    onRestore: () => void;
    onErase: () => void;
}) {
    const name = formatPersonName(contact.name);
    return (
        <article
            aria-label={name}
            className="flex flex-1 flex-col gap-4 rounded-card border border-border-warm bg-surface p-4 shadow-md min-inline-0"
        >
            <div className="flex items-start gap-3 min-inline-0">
                <UserAvatar name={contact.name} imageUrl={contact.avatarUrl} size="md" />
                <div className="flex-1 min-inline-0">
                    <h3 className="body font-semibold wrap-anywhere text-ink">{name}</h3>
                    {contact.phoneDigits ? (
                        <PhoneNumber
                            phoneDigits={contact.phoneDigits}
                            className="body-sm block text-ink-muted"
                        />
                    ) : null}
                    {contact.deletedAt ? (
                        <p className="body-sm text-ink-muted">
                            Deleted <DateDisplay date={new Date(contact.deletedAt)} />
                        </p>
                    ) : null}
                </div>
            </div>
            <p className="body-sm text-ink-muted">{historyLine(contact)}</p>
            <div className="mbs-auto flex flex-wrap gap-2">
                <Button
                    type="button"
                    variant="outline"
                    size="md"
                    className="flex-1 min-block-11"
                    disabled={disabled}
                    loading={isRestoring}
                    aria-label={`Restore ${name}`}
                    onClick={onRestore}
                >
                    <RotateCcw aria-hidden strokeWidth={1.75} />
                    Restore
                </Button>
                <Button
                    type="button"
                    variant="destructive"
                    size="md"
                    className="flex-1 min-block-11"
                    disabled={disabled}
                    aria-label={`Erase ${name}’s details`}
                    onClick={onErase}
                >
                    <Trash2 aria-hidden strokeWidth={1.75} />
                    Erase details
                </Button>
            </div>
        </article>
    );
}

/** The Deleted view of Clients or Owners: read-only cards with Restore and Erase. */
export function DeletedContactsList({
    type,
    search,
    onClearSearch,
}: {
    type: DeletedContact["type"];
    search: string;
    onClearSearch: () => void;
}) {
    const queryClient = useQueryClient();
    const { restore, restoringId, dialog } = useRestoreContact();
    const [erasing, setErasing] = useState<DeletedContact | null>(null);
    const [isEraseBusy, setIsEraseBusy] = useState(false);
    const people = type === "buyer" ? "clients" : "owners";
    const query = useInfiniteItems({
        queryKey: ["contacts", "deleted", type, search.trim()],
        queryFn: ({ cursor, signal }) => contactsApi.listDeletedPage(type, search, cursor, signal),
        keepPrevious: true,
    });

    const erase = async () => {
        if (!erasing) return;
        setIsEraseBusy(true);
        try {
            await contactsApi.erase(erasing.type, erasing.id);
            dismissContactDeletedToast(erasing.id);
            toast.success(`${formatPersonName(erasing.name)}’s details erased`);
            setErasing(null);
            refreshContactData(queryClient);
        } catch (error) {
            toast.error(
                error instanceof Error ? error.message : "Couldn’t erase their details. Try again.",
            );
        } finally {
            setIsEraseBusy(false);
        }
    };

    if (query.isPending) {
        return <ContactsSkeleton variant={type} />;
    }
    if (query.isError && query.items.length === 0) {
        return (
            <EmptyState
                size="page"
                variant="error"
                icon={AlertCircle}
                heading={`Couldn’t load deleted ${people}`}
                description="Check your internet and try again."
            >
                <EmptyStateAction
                    label="Try again"
                    icon={RefreshCw}
                    onClick={() => void query.refetch()}
                />
            </EmptyState>
        );
    }

    return (
        <>
            {query.items.length === 0 ? (
                search.trim() ? (
                    <EmptyState
                        size="page"
                        variant="filtered"
                        icon={Search}
                        heading={`No matching deleted ${people}`}
                        description="Try another name or phone number."
                    >
                        <EmptyStateAction
                            label="Clear search"
                            icon={Search}
                            onClick={onClearSearch}
                        />
                    </EmptyState>
                ) : (
                    <EmptyState
                        size="page"
                        icon={Trash2}
                        heading={`No deleted ${people}`}
                        description={`${type === "buyer" ? "Clients" : "Owners"} you delete stay here until you erase their details.`}
                    />
                )
            ) : (
                <div
                    className={cn(query.isPlaceholderData && "opacity-60 transition-opacity")}
                    aria-busy={query.isPlaceholderData || undefined}
                >
                    <WindowVirtualGrid
                        items={query.items}
                        getKey={(contact) => contact.id}
                        estimateRowHeight={200}
                        gap="card-grid"
                        gridClassName="grid grid-cols-1 inline-full md:grid-cols-2 xl:grid-cols-3"
                        breakpoints={GRID_BREAKPOINTS}
                        ariaLabel={`Deleted ${people}`}
                        renderItem={(contact) => (
                            <DeletedContactCard
                                contact={contact}
                                isRestoring={restoringId === contact.id}
                                disabled={restoringId != null || isEraseBusy}
                                onRestore={() => void restore(contact)}
                                onErase={() => setErasing(contact)}
                            />
                        )}
                    />
                    <InfiniteListStatus
                        hasNextPage={Boolean(query.hasNextPage)}
                        isFetchingNextPage={query.isFetchingNextPage}
                        error={query.isFetchNextPageError ? query.error : null}
                        onLoadMore={() => void query.fetchNextPage()}
                    />
                </div>
            )}
            {erasing ? (
                <EraseContactDialog
                    contact={erasing}
                    busy={isEraseBusy}
                    onOpenChange={(open) => {
                        if (!open && !isEraseBusy) setErasing(null);
                    }}
                    onConfirm={() => void erase()}
                />
            ) : null}
            {dialog}
        </>
    );
}
