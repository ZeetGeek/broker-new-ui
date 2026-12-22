"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";
import { clientsApi } from "@/lib/api/clients";
import { contactsApi } from "@/lib/api/contacts";
import { updateBuyerContact, updateOwnerContact } from "@/lib/contacts/contact-actions";
import { AmbiguousContactNameError, findContactByName } from "@/lib/contacts/find-contact-by-name";
import { refreshContactData } from "@/lib/contacts/refresh-contact-data";
import { PREF_KEYS } from "@/lib/prefs/keys";
import { cn } from "@/lib/utils";
import { useInfiniteItems } from "@/hooks/use-infinite-items";
import { usePersistedJson } from "@/hooks/use-persisted-json";

import { EmptyStateAction } from "@/components/empty-state";
import toast from "@/components/shared/app-toast";
import { EmptyState } from "@/components/shared/empty-state";
import {
    AlertCircle,
    ClientsTabIcon,
    OwnersTabIcon,
    Plus,
    RefreshCw,
    Search,
    UserRoundPlus,
} from "@/components/shared/icons";
import { InfiniteListStatus } from "@/components/shared/infinite-list-status";
import { WindowVirtualGrid } from "@/components/shared/window-virtual-grid";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";

import { FEATURE_PLATFORM_OWNER } from "@/config/index";
import { AddBuyerModal } from "@/features/contacts/add-buyer-modal";
import { AddContactModal } from "@/features/contacts/add-contact-modal";
import { AddOwnerModal, type OwnerSavedMode } from "@/features/contacts/add-owner-modal";
import {
    AttachBuyerPropertiesModal,
    type AttachBuyerTarget,
} from "@/features/contacts/attach-buyer-properties-modal";
import { AttachOwnerToListingModal } from "@/features/contacts/attach-owner-to-listing-modal";
import { BuyerCard } from "@/features/contacts/buyer-card";
import type { ContactPropertyCardItem } from "@/features/contacts/contact-card-model";
import { ContactDetailPanel } from "@/features/contacts/contact-detail-panel";
import {
    type BuyerContactForm,
    type OwnerContactForm,
} from "@/features/contacts/contact-form-model";
import { showContactDeletedToast } from "@/features/contacts/contact-toast";
import { ContactsHeader } from "@/features/contacts/contacts-header";
import { ContactsIntro } from "@/features/contacts/contacts-intro";
import { ContactsSkeleton } from "@/features/contacts/contacts-skeleton";
import { DeleteBuyerDialog } from "@/features/contacts/delete-buyer-dialog";
import { DeleteOwnerDialog } from "@/features/contacts/delete-owner-dialog";
import { DeletedContactsList } from "@/features/contacts/deleted-contacts-list";
import { OwnerCard } from "@/features/contacts/owner-card";
import { SoldContactsList } from "@/features/contacts/sold-contacts-list";
import {
    type BuyerRow,
    type ContactsFilters,
    DEFAULT_CONTACTS_FILTERS,
    type OwnerRow,
} from "@/features/contacts/types";
import { useAppSelector } from "@/store/hooks";

import styles from "./contacts-responsive.module.css";

/** Keep phone cards full-width; tablets and desktops get 2 → 3 → 4 columns. */
const CONTACT_GRID_BREAKPOINTS = [
    { minWidth: 768, columns: 2 },
    { minWidth: 1024, columns: 3 },
    { minWidth: 1280, columns: 4 },
];

function isContactsFilters(value: unknown): value is ContactsFilters {
    if (typeof value !== "object" || value === null) return false;
    const v = value as Partial<ContactsFilters>;
    return (
        typeof v.q === "string" &&
        (v.tab === "buyers" || v.tab === "owners") &&
        (v.sort === "recent" || v.sort === "name" || v.sort === "most_active") &&
        (v.ownerOrigin === "all" || v.ownerOrigin === "platform" || v.ownerOrigin === "custom")
    );
}

export function ContactsPage({
    initialAddBuyer = false,
    initialAddOwner = false,
    addDealFlow = false,
}: {
    initialAddBuyer?: boolean;
    initialAddOwner?: boolean;
    addDealFlow?: boolean;
}) {
    const queryClient = useQueryClient();
    const userId = useAppSelector((state) => state.auth.user?.id);
    const [filters, setFilters] = usePersistedJson<ContactsFilters>(
        PREF_KEYS.broker.contacts.prefs,
        DEFAULT_CONTACTS_FILTERS,
        { isValid: isContactsFilters },
    );
    const [isAddOpen, setIsAddOpen] = useState(initialAddBuyer);
    useEffect(() => {
        if (!initialAddBuyer && !initialAddOwner && !addDealFlow) return;
        const timer = window.setTimeout(
            () =>
                setFilters((previous) => ({
                    ...previous,
                    tab: initialAddOwner ? "owners" : "buyers",
                    q: "",
                })),
            0,
        );
        return () => window.clearTimeout(timer);
    }, [initialAddBuyer, initialAddOwner, addDealFlow, setFilters]);
    const [isOwnerAddOpen, setIsOwnerAddOpen] = useState(initialAddOwner);
    const [editingBuyer, setEditingBuyer] = useState<BuyerRow | null>(null);
    const [editingOwner, setEditingOwner] = useState<OwnerRow | null>(null);
    const [attachingBuyer, setAttachingBuyer] = useState<AttachBuyerTarget | null>(null);
    const [attachingOwner, setAttachingOwner] = useState<OwnerRow | null>(null);
    const [deletingBuyer, setDeletingBuyer] = useState<BuyerRow | null>(null);
    const [deletingOwner, setDeletingOwner] = useState<OwnerRow | null>(null);
    const [deleteBusy, setDeleteBusy] = useState(false);
    /** Not saved with the filters: the page always opens on active contacts. */
    const [isDeletedView, setIsDeletedView] = useState(false);
    /** People on completed deals. Never on together with Deleted. */
    const [isSoldView, setIsSoldView] = useState(false);
    const [selectedContact, setSelectedContact] = useState<
        { type: "buyer"; row: BuyerRow } | { type: "owner"; row: OwnerRow } | null
    >(null);
    const [detailSection, setDetailSection] = useState<"properties" | undefined>();
    const [hasContactQuery, setHasContactQuery] = useState(false);
    const [requestedContact, setRequestedContact] = useState<{
        id?: string;
        name?: string;
        type?: "buyer" | "owner";
    } | null>(null);
    const contactLookup = useQuery({
        queryKey: [
            "contact-deep-link",
            requestedContact?.id,
            requestedContact?.name,
            requestedContact?.type,
        ],
        queryFn: ({ signal }) =>
            requestedContact?.id
                ? contactsApi.findContact(requestedContact.id, requestedContact.type, signal)
                : findContactByName(
                      requestedContact!.name!,
                      requestedContact!.type ?? "buyer",
                      signal,
                  ),
        retry: (count, error) => !(error instanceof AmbiguousContactNameError) && count < 2,
        enabled: requestedContact != null,
    });
    useEffect(() => {
        const contact = contactLookup.data;
        if (!requestedContact || !contact) return;
        const timer = window.setTimeout(() => {
            const query = new URL(window.location.href).searchParams;
            if (
                requestedContact.id
                    ? query.get("contact") !== requestedContact.id
                    : query.get("contactName") !== requestedContact.name
            )
                return;
            setSelectedContact(contact);
            setFilters((previous) => ({
                ...previous,
                tab: contact.type === "buyer" ? "buyers" : "owners",
            }));
        }, 0);
        return () => window.clearTimeout(timer);
    }, [contactLookup.data, requestedContact, setFilters]);
    const openerIdRef = useRef<string | null>(null);
    /** Search text a `contactName` deep link put in the box, cleared on close. */
    const urlSearchRef = useRef<string | null>(null);
    const initialTabSyncedRef = useRef(false);
    /**
     * After a create/update/attach/delete, refetch the lists and counts in
     * place. Changing the query key instead would blank the grid to a
     * skeleton and drop the open client panel mid-save.
     */
    const refreshContacts = useCallback(() => {
        void queryClient.invalidateQueries({ queryKey: ["contacts"] });
    }, [queryClient]);

    const buyersQuery = useInfiniteItems({
        queryKey: ["contacts", "buyers", filters.q, filters.sort],
        queryFn: ({ cursor, signal }) => contactsApi.listBuyersPage(filters, cursor, signal),
        enabled: filters.tab === "buyers",
        keepPrevious: true,
    });
    const ownersQuery = useInfiniteItems({
        queryKey: ["contacts", "owners", filters.q, filters.sort, filters.ownerOrigin],
        queryFn: ({ cursor, signal }) =>
            contactsApi.listOwnersPage(filters, cursor, signal, () =>
                queryClient.fetchQuery({
                    queryKey: [
                        "contacts",
                        "search-source",
                        "owners",
                        userId,
                        filters.ownerOrigin,
                        filters.sort,
                    ],
                    queryFn: ({ signal }) => contactsApi.ownerSearchSource(filters, signal),
                    staleTime: 30_000,
                }),
            ),
        enabled: filters.tab === "owners",
        keepPrevious: true,
    });
    const summaryQuery = useQuery({
        queryKey: ["contacts", "summary"],
        queryFn: ({ signal }) => contactsApi.summary(signal),
    });

    const handleCreated = useCallback(() => {
        refreshContacts();
    }, [refreshContacts]);

    const handleUpdated = useCallback(() => {
        refreshContacts();
        setEditingBuyer(null);
    }, [refreshContacts]);

    const handleAttached = useCallback(() => {
        refreshContacts();
        setAttachingBuyer(null);
        setAttachingOwner(null);
    }, [refreshContacts]);

    const detachBuyerProperty = useCallback(
        async (buyer: BuyerRow, property: ContactPropertyCardItem) => {
            if (!property.leadId) {
                throw new Error("This property cannot be removed.");
            }
            try {
                await clientsApi.removeLead(property.leadId);
                setSelectedContact((current) => {
                    if (current?.type !== "buyer" || current.row.id !== buyer.id) return current;
                    const attachedProperties = current.row.attachedProperties.filter(
                        (item) => item.leadId !== property.leadId,
                    );
                    return {
                        type: "buyer",
                        row: {
                            ...current.row,
                            attachedProperties,
                            liveDealCount: attachedProperties.length,
                            activePropertyTitles: attachedProperties.map((item) => item.title),
                            leads: current.row.leads.filter(
                                (lead) => lead.leadId !== property.leadId,
                            ),
                        },
                    };
                });
                refreshContacts();
                toast.success("Property removed from this client");
            } catch (error) {
                const message =
                    error instanceof ApiError
                        ? error.message
                        : error instanceof Error
                          ? error.message
                          : "Couldn’t remove this property. Try again.";
                toast.error(message);
                throw error;
            }
        },
        [refreshContacts],
    );

    const handleDeleteBuyer = useCallback(async () => {
        if (!deletingBuyer) return;
        setDeleteBusy(true);
        try {
            await contactsApi.remove("buyer", deletingBuyer.id);
            showContactDeletedToast({ ...deletingBuyer, type: "buyer" }, queryClient);
            setDeletingBuyer(null);
            setSelectedContact((current) =>
                current?.type === "buyer" && current.row.id === deletingBuyer.id ? null : current,
            );
            refreshContactData(queryClient);
        } catch (error) {
            toast.error(
                error instanceof ApiError
                    ? error.message
                    : error instanceof Error
                      ? error.message
                      : "Couldn’t delete this client. Try again.",
            );
        } finally {
            setDeleteBusy(false);
        }
    }, [deletingBuyer, queryClient]);

    const handleDeleteOwner = useCallback(async () => {
        if (!deletingOwner) return;
        setDeleteBusy(true);
        try {
            await contactsApi.remove("owner", deletingOwner.id);
            showContactDeletedToast({ ...deletingOwner, type: "owner" }, queryClient);
            setDeletingOwner(null);
            setSelectedContact((current) =>
                current?.type === "owner" && current.row.id === deletingOwner.id ? null : current,
            );
            refreshContactData(queryClient);
        } catch (error) {
            toast.error(
                error instanceof ApiError
                    ? error.message
                    : error instanceof Error
                      ? error.message
                      : "Couldn’t delete this owner. Try again.",
            );
        } finally {
            setDeleteBusy(false);
        }
    }, [deletingOwner, queryClient]);

    const handleOwnerSaved = useCallback(
        (name: string, mode: OwnerSavedMode) => {
            refreshContacts();
            setEditingOwner(null);
            if (mode === "created") toast.message("owner-added", { detail: name });
            else if (mode === "updated")
                toast.success("Owner updated", {
                    detail: name,
                });
        },
        [refreshContacts],
    );

    const hasSearch = filters.q.trim().length > 0;
    const summary = summaryQuery.data ?? null;
    const isBuyers = filters.tab === "buyers";
    const hasOwnerFilter = !isBuyers && filters.ownerOrigin !== "all";
    const hasActiveFilters = hasSearch || hasOwnerFilter;
    // The API pages clients in the chosen sort order. Re-sorting here on a
    // different key reshuffles cards each time another page loads.
    const buyers = buyersQuery.items;
    const rows = isBuyers ? buyers : ownersQuery.items;
    const activeQuery = isBuyers ? buyersQuery : ownersQuery;
    const resultsLoading = activeQuery.isPending;
    const openAdd = useCallback(() => {
        if (isBuyers) setIsAddOpen(true);
        else setIsOwnerAddOpen(true);
    }, [isBuyers]);

    const restoreCardFocus = useCallback(() => {
        const id = openerIdRef.current;
        if (!id) return;
        window.requestAnimationFrame(() => {
            document.querySelector<HTMLElement>(`[data-contact-id="${CSS.escape(id)}"]`)?.focus();
        });
    }, []);

    const openContact = useCallback(
        (type: "buyer" | "owner", row: BuyerRow | OwnerRow, section?: "properties") => {
            openerIdRef.current = row.id;
            setHasContactQuery(true);
            setDetailSection(section);
            setSelectedContact(
                type === "buyer" ? { type, row: row as BuyerRow } : { type, row: row as OwnerRow },
            );
            const url = new URL(window.location.href);
            url.searchParams.set("contact", row.id);
            url.searchParams.delete("contactName");
            url.searchParams.set("tab", type === "buyer" ? "buyers" : "owners");
            window.history.pushState({ ...window.history.state, contactPanel: true }, "", url);
        },
        [],
    );

    const closeContact = useCallback(() => {
        const url = new URL(window.location.href);
        // A `contactName` link fills the search box to find the person. Clear
        // it on close so the saved list filter doesn't stay narrowed to them.
        const injectedSearch = urlSearchRef.current;
        urlSearchRef.current = null;
        if (injectedSearch)
            setFilters((previous) =>
                previous.q === injectedSearch ? { ...previous, q: "" } : previous,
            );
        setSelectedContact(null);
        setHasContactQuery(false);
        setRequestedContact(null);
        setDetailSection(undefined);
        if (url.searchParams.has("contact") || url.searchParams.has("contactName")) {
            if (window.history.state?.contactPanel) window.history.back();
            else {
                url.searchParams.delete("contact");
                url.searchParams.delete("contactName");
                window.history.replaceState(window.history.state, "", url);
            }
        }
        restoreCardFocus();
    }, [restoreCardFocus, setFilters]);

    useEffect(() => {
        const syncFromUrl = (event?: PopStateEvent) => {
            const query = new URL(window.location.href).searchParams;
            const id = query.get("contact");
            const name = id ? null : query.get("contactName");
            const tab = query.get("tab");
            // A bare `tab` is honoured once, on first load. Re-applying it on
            // every list refetch snaps the Clients/Owners switch back.
            const firstSync = !initialTabSyncedRef.current;
            initialTabSyncedRef.current = true;
            if ((id || name || firstSync) && (tab === "buyers" || tab === "owners")) {
                if (name) urlSearchRef.current = name;
                setFilters((previous) =>
                    previous.tab === tab && (!name || previous.q === name)
                        ? previous
                        : { ...previous, tab, ...(name ? { q: name } : {}) },
                );
            }
            setHasContactQuery(Boolean(id || name));
            if (!id && !name) {
                setRequestedContact(null);
                setSelectedContact(null);
                // Only on Back: list refetches must not pull focus out of search.
                if (event) restoreCardFocus();
                return;
            }
            const buyer = buyers.find((item) => item.id === id);
            const owner = ownersQuery.items.find((item) => item.id === id);
            if (buyer && tab !== "owners") setSelectedContact({ type: "buyer", row: buyer });
            else if (owner && tab !== "buyers") setSelectedContact({ type: "owner", row: owner });
            else if (
                contactLookup.data &&
                (tab !== "owners" || contactLookup.data.type === "owner") &&
                (tab !== "buyers" || contactLookup.data.type === "buyer") &&
                (id ? contactLookup.data.row.id === id : requestedContact?.name === name)
            )
                setSelectedContact(contactLookup.data);
            else {
                const type =
                    query.get("tab") === "owners"
                        ? "owner"
                        : query.get("tab") === "buyers"
                          ? "buyer"
                          : undefined;
                setSelectedContact(null);
                setRequestedContact((previous) =>
                    previous?.id === (id ?? undefined) &&
                    previous?.name === (name ?? undefined) &&
                    previous?.type === type
                        ? previous
                        : { id: id ?? undefined, name: name ?? undefined, type },
                );
            }
        };
        syncFromUrl();
        window.addEventListener("popstate", syncFromUrl);
        return () => window.removeEventListener("popstate", syncFromUrl);
    }, [
        buyers,
        ownersQuery.items,
        restoreCardFocus,
        contactLookup.data,
        requestedContact?.name,
        setFilters,
    ]);

    const quickUpdateBuyer = useCallback(
        async (buyer: BuyerRow, patch: Partial<BuyerContactForm>) => {
            const row = await updateBuyerContact(buyer, patch);
            setSelectedContact((current) =>
                current?.type === "buyer" && current.row.id === row.id
                    ? { type: "buyer", row }
                    : current,
            );
            refreshContacts();
        },
        [refreshContacts],
    );

    const quickUpdateOwner = useCallback(
        async (owner: OwnerRow, patch: Partial<OwnerContactForm>) => {
            const row = await updateOwnerContact(owner, patch);
            setSelectedContact((current) =>
                current?.type === "owner" && current.row.id === row.id
                    ? { type: "owner", row }
                    : current,
            );
            refreshContacts();
        },
        [refreshContacts],
    );

    return (
        <TooltipProvider>
            <div className="flex flex-col gap-4 min-inline-0 sm:gap-6">
                <ContactsIntro
                    summary={summary}
                    tab={filters.tab}
                    isLoading={summaryQuery.isPending}
                    hasError={summaryQuery.isError}
                />
                {addDealFlow ? (
                    <div
                        className="
                      flex flex-wrap items-center gap-3 rounded-inner border border-border-warm p-4
                    "
                    >
                        <p className="body-sm text-ink-muted">
                            Choose a client and tap Attach property to start a deal. New deals start
                            in New.
                        </p>
                        <Button variant="outline" onClick={() => setIsAddOpen(true)}>
                            Add client
                        </Button>
                        <a href="/broker/my-listings" className="body-sm font-medium underline">
                            My listings
                        </a>
                    </div>
                ) : null}

                <ContactsHeader
                    filters={filters}
                    onFiltersChange={setFilters}
                    summary={summary}
                    isLoading={summaryQuery.isPending}
                    onAdd={openAdd}
                    isDeletedView={isDeletedView}
                    onDeletedViewChange={(next) => {
                        setIsDeletedView(next);
                        if (next) setIsSoldView(false);
                    }}
                    isSoldView={isSoldView}
                    onSoldViewChange={(next) => {
                        setIsSoldView(next);
                        if (next) setIsDeletedView(false);
                    }}
                />

                {isSoldView ? (
                    <SoldContactsList
                        type={isBuyers ? "buyer" : "owner"}
                        search={filters.q}
                        onClearSearch={() => setFilters((prev) => ({ ...prev, q: "" }))}
                    />
                ) : isDeletedView ? (
                    <DeletedContactsList
                        key={filters.tab}
                        type={isBuyers ? "buyer" : "owner"}
                        search={filters.q}
                        onClearSearch={() => setFilters((prev) => ({ ...prev, q: "" }))}
                    />
                ) : activeQuery.isError && rows.length === 0 ? (
                    <EmptyState
                        size="page"
                        variant="error"
                        icon={AlertCircle}
                        heading={
                            isBuyers ? "Couldn’t load your clients" : "Couldn’t load your owners"
                        }
                        description="Check your internet and try again."
                    >
                        <EmptyStateAction
                            label="Try again"
                            icon={RefreshCw}
                            onClick={() => {
                                void activeQuery.refetch();
                                if (summaryQuery.isError) void summaryQuery.refetch();
                            }}
                        />
                    </EmptyState>
                ) : null}

                {isSoldView ||
                isDeletedView ||
                (activeQuery.isError && rows.length === 0) ? null : resultsLoading ? (
                    <ContactsSkeleton variant={isBuyers ? "buyer" : "owner"} />
                ) : rows.length === 0 ? (
                    hasActiveFilters ? (
                        <EmptyState
                            size="page"
                            variant="filtered"
                            icon={Search}
                            heading={isBuyers ? "No matching clients" : "No matching owners"}
                            description={
                                hasSearch ? "Try another name, phone number or area." : undefined
                            }
                        >
                            <EmptyStateAction
                                label={hasOwnerFilter ? "Clear filters" : "Clear search"}
                                icon={Search}
                                onClick={() =>
                                    setFilters((prev) => ({ ...prev, q: "", ownerOrigin: "all" }))
                                }
                            />
                        </EmptyState>
                    ) : (
                        <div className="flex items-center rounded-card border border-border-warm bg-surface p-3 min-block-80 sm:p-4 sm:min-block-96 lg:p-6 lg:min-block-[max(25rem,calc(100dvh-17rem))]">
                            <EmptyState
                                size="card"
                                icon={isBuyers ? ClientsTabIcon : OwnersTabIcon}
                                heading={isBuyers ? "No clients yet" : "No owners yet"}
                                description={
                                    isBuyers
                                        ? "Add people who want to buy or rent. Then link them to a property."
                                        : FEATURE_PLATFORM_OWNER
                                          ? "Owners appear here after they accept your request. You can also add an owner for a private listing."
                                          : "Add an owner to start linking their properties to your listings."
                                }
                                action={{
                                    label: isBuyers ? "Add client" : "Add owner",
                                    icon: isBuyers ? UserRoundPlus : Plus,
                                    onClick: openAdd,
                                }}
                            />
                        </div>
                    )
                ) : (
                    <div
                        className={cn(
                            styles.results,
                            activeQuery.isPlaceholderData && "opacity-60 transition-opacity",
                        )}
                        aria-busy={activeQuery.isPlaceholderData || undefined}
                    >
                        {isBuyers ? (
                            <WindowVirtualGrid
                                items={buyers}
                                getKey={(buyer) => buyer.id}
                                estimateRowHeight={384}
                                gap="card-grid"
                                gridClassName="grid grid-cols-1 inline-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                                breakpoints={CONTACT_GRID_BREAKPOINTS}
                                ariaLabel="Clients"
                                renderItem={(buyer) => (
                                    <BuyerCard
                                        buyer={buyer}
                                        onOpen={(row) => openContact("buyer", row)}
                                        onEdit={setEditingBuyer}
                                        onAttachProperties={setAttachingBuyer}
                                        onDelete={setDeletingBuyer}
                                    />
                                )}
                            />
                        ) : (
                            <WindowVirtualGrid
                                items={ownersQuery.items}
                                getKey={(owner) => owner.id}
                                estimateRowHeight={320}
                                gap="card-grid"
                                gridClassName="grid grid-cols-1 inline-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                                breakpoints={CONTACT_GRID_BREAKPOINTS}
                                ariaLabel="Owners"
                                renderItem={(owner) => (
                                    <OwnerCard
                                        owner={owner}
                                        onOpen={(row) => openContact("owner", row)}
                                        onOpenProperties={(row) =>
                                            openContact("owner", row, "properties")
                                        }
                                        onEdit={setEditingOwner}
                                        onAttachProperty={setAttachingOwner}
                                        onDelete={setDeletingOwner}
                                    />
                                )}
                            />
                        )}
                        <InfiniteListStatus
                            hasNextPage={Boolean(activeQuery.hasNextPage)}
                            isFetchingNextPage={activeQuery.isFetchingNextPage}
                            error={activeQuery.isFetchNextPageError ? activeQuery.error : null}
                            onLoadMore={() => void activeQuery.fetchNextPage()}
                        />
                    </div>
                )}

                <AddContactModal
                    open={isAddOpen || isOwnerAddOpen}
                    initialType={isOwnerAddOpen ? "owner" : "client"}
                    onOpenChange={(next) => {
                        if (!next) {
                            setIsAddOpen(false);
                            setIsOwnerAddOpen(false);
                        }
                    }}
                    onClientCreated={() => {
                        setIsDeletedView(false);
                        setFilters((previous) => ({ ...previous, tab: "buyers" }));
                        handleCreated();
                    }}
                    onOwnerSaved={(name, mode) => {
                        setIsDeletedView(false);
                        setFilters((previous) => ({ ...previous, tab: "owners" }));
                        handleOwnerSaved(name, mode);
                    }}
                />

                <AddOwnerModal
                    open={editingOwner != null}
                    onOpenChange={(next) => {
                        if (!next) setEditingOwner(null);
                    }}
                    owner={editingOwner}
                    onSaved={handleOwnerSaved}
                />

                <AddBuyerModal
                    open={editingBuyer != null}
                    onOpenChange={(next) => {
                        if (!next) setEditingBuyer(null);
                    }}
                    buyer={editingBuyer}
                    onCreated={handleCreated}
                    onUpdated={handleUpdated}
                    onAttach={
                        editingBuyer
                            ? () => {
                                  const target = editingBuyer;
                                  setEditingBuyer(null);
                                  setAttachingBuyer(target);
                              }
                            : undefined
                    }
                />

                {attachingBuyer ? (
                    <AttachBuyerPropertiesModal
                        open
                        onOpenChange={(next) => {
                            if (!next) setAttachingBuyer(null);
                        }}
                        buyer={attachingBuyer}
                        onSaved={handleAttached}
                        onChanged={refreshContacts}
                    />
                ) : null}

                <DeleteBuyerDialog
                    open={deletingBuyer != null}
                    onOpenChange={(next) => {
                        if (!next && !deleteBusy) setDeletingBuyer(null);
                    }}
                    name={deletingBuyer?.name ?? ""}
                    busy={deleteBusy}
                    onConfirm={() => void handleDeleteBuyer()}
                />

                <DeleteOwnerDialog
                    open={deletingOwner != null}
                    onOpenChange={(next) => {
                        if (!next && !deleteBusy) setDeletingOwner(null);
                    }}
                    name={deletingOwner?.name ?? ""}
                    busy={deleteBusy}
                    onConfirm={() => void handleDeleteOwner()}
                />

                {attachingOwner ? (
                    <AttachOwnerToListingModal
                        open
                        onOpenChange={(next) => {
                            if (!next) setAttachingOwner(null);
                        }}
                        owner={attachingOwner}
                        onSaved={handleAttached}
                    />
                ) : null}

                <ContactDetailPanel
                    manageBrowserHistory={false}
                    contactType={
                        requestedContact?.type ?? (filters.tab === "owners" ? "owner" : "buyer")
                    }
                    contact={selectedContact}
                    open={selectedContact != null || hasContactQuery}
                    loadError={
                        contactLookup.isError
                            ? contactLookup.error instanceof AmbiguousContactNameError
                                ? contactLookup.error.message
                                : "Couldn’t load these details. Check your internet and try again."
                            : requestedContact && contactLookup.isSuccess && !contactLookup.data
                              ? requestedContact.id
                                  ? "Their details were erased, or they aren’t in your contacts."
                                  : "No saved client or owner has this name."
                              : undefined
                    }
                    onRetryLoad={
                        contactLookup.isError ? () => void contactLookup.refetch() : undefined
                    }
                    initialSection={detailSection}
                    onOpenChange={(next) => {
                        if (!next) closeContact();
                    }}
                    onEditBuyer={(buyer) => {
                        closeContact();
                        setEditingBuyer(buyer);
                    }}
                    onEditOwner={(owner) => {
                        closeContact();
                        setEditingOwner(owner);
                    }}
                    onAttachBuyer={(buyer) => {
                        closeContact();
                        setAttachingBuyer(buyer);
                    }}
                    onAttachOwner={(owner) => {
                        closeContact();
                        setAttachingOwner(owner);
                    }}
                    onDetachBuyerProperty={detachBuyerProperty}
                    onQuickUpdateBuyer={quickUpdateBuyer}
                    onQuickUpdateOwner={quickUpdateOwner}
                />
            </div>
        </TooltipProvider>
    );
}
