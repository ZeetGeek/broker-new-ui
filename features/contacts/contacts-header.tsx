"use client";

import { CRM_SEARCH_HELP } from "@/lib/search/search-help";

import { FilterChip } from "@/components/shared/filter-chip";
import {
    ListAddButton,
    ListSearchField,
    ListToolbarSelect,
} from "@/components/shared/list-toolbar";
import { PEOPLE_ROLE_DOT_CLASS } from "@/components/shared/people-role-dot";
import {
    ListStatusSelect,
    ResponsiveListToolbar,
} from "@/components/shared/responsive-list-toolbar";
import { StatusTabs } from "@/components/shared/status-tabs";
import { Tabs } from "@/components/ui/tabs";
import { TooltipProvider } from "@/components/ui/tooltip";

import { FEATURE_PLATFORM_OWNER } from "@/config/index";
import {
    type ContactsFilters,
    type ContactsSort,
    type ContactsSummary,
    type ContactsTab,
    DEFAULT_CONTACTS_FILTERS,
} from "@/features/contacts/types";
import {
    OwnerListingsChipsCarousel,
    OwnerListingsChipsCarouselSlide,
} from "@/features/properties/owner-listings/owner-listings-chips-carousel";

const SORT_OPTIONS: { value: ContactsSort; label: string }[] = [
    { value: "recent", label: "Recent first" },
    { value: "name", label: "By name" },
    { value: "most_active", label: "Most active" },
];

const VIEW_OPTIONS = [
    { value: "active", label: "Active", dotClassName: "bg-sky-400" },
    { value: "closed", label: "Closed deals", dotClassName: "bg-yellow-300" },
    { value: "deleted", label: "Deleted", dotClassName: "bg-red-400" },
];

export function ContactsHeader({
    filters,
    onFiltersChange,
    summary,
    isLoading = false,
    onAdd,
    isDeletedView = false,
    onDeletedViewChange,
    isSoldView = false,
    onSoldViewChange,
}: {
    filters: ContactsFilters;
    onFiltersChange: (next: ContactsFilters) => void;
    summary: ContactsSummary | null;
    isLoading?: boolean;
    onAdd?: () => void;
    /** Showing the clients or owners in Deleted instead of the active ones. */
    isDeletedView?: boolean;
    onDeletedViewChange?: (isDeletedView: boolean) => void;
    /** Showing the clients or owners on completed (sold or rented) deals. */
    isSoldView?: boolean;
    onSoldViewChange?: (isSoldView: boolean) => void;
}) {
    const isBuyers = filters.tab === "buyers";
    const people = isBuyers ? "clients" : "owners";
    const supportsActivitySort =
        isBuyers || (FEATURE_PLATFORM_OWNER && filters.ownerOrigin === "platform");
    const addLabel = isBuyers ? "Add client" : "Add owner";

    const setTab = (tab: ContactsTab) => {
        onFiltersChange({
            ...filters,
            tab,
            sort:
                tab === "owners" &&
                filters.ownerOrigin !== "platform" &&
                filters.sort === "most_active"
                    ? "recent"
                    : filters.sort,
        });
    };

    const typeOptions = [
        {
            value: "buyers",
            label: "Clients",
            count: summary?.buyerCount,
            dotClassName: PEOPLE_ROLE_DOT_CLASS.client,
        },
        {
            value: "owners",
            label: "Owners",
            count: summary?.ownerCount,
            dotClassName: PEOPLE_ROLE_DOT_CLASS.owner,
        },
    ];
    const view = isSoldView ? "closed" : isDeletedView ? "deleted" : "active";
    const changeView = (next: string) => {
        // Each setter clears the other view when it turns on.
        if (next === "closed") onSoldViewChange?.(true);
        else if (next === "deleted") onDeletedViewChange?.(true);
        else {
            onSoldViewChange?.(false);
            onDeletedViewChange?.(false);
        }
    };

    return (
        <div className="relative z-10">
            <TooltipProvider>
                <ResponsiveListToolbar
                    selection={
                        <>
                            <Tabs
                                value={filters.tab}
                                onValueChange={(value) => {
                                    if (value === "buyers" || value === "owners") setTab(value);
                                }}
                                className="hidden shrink-0 @min-[40rem]/list-toolbar:block [&>div]:max-inline-none"
                            >
                                <StatusTabs
                                    label="Show"
                                    value={filters.tab}
                                    isLoading={isLoading}
                                    tabs={typeOptions.map((option) => ({
                                        ...option,
                                        count: option.count ?? null,
                                    }))}
                                />
                            </Tabs>
                            <div className="flex-1 min-inline-0 @min-[40rem]/list-toolbar:hidden">
                                <ListStatusSelect
                                    label="Show"
                                    mobileDrawer
                                    value={filters.tab}
                                    options={typeOptions}
                                    isLoading={isLoading}
                                    onChange={(value) => {
                                        if (value === "buyers" || value === "owners") setTab(value);
                                    }}
                                />
                            </div>
                            {onDeletedViewChange && onSoldViewChange ? (
                                <div className="shrink-0">
                                    <ListStatusSelect
                                        label="View"
                                        mobileDrawer
                                        value={view}
                                        options={VIEW_OPTIONS}
                                        onChange={changeView}
                                    />
                                </div>
                            ) : null}
                        </>
                    }
                    search={
                        <ListSearchField
                            fullWidth
                            searchHelp={isBuyers ? CRM_SEARCH_HELP.clients : CRM_SEARCH_HELP.owners}
                            aria-label={
                                isSoldView
                                    ? `Search ${people} from closed deals`
                                    : isDeletedView
                                      ? `Search deleted ${isBuyers ? "clients" : "owners"}`
                                      : isBuyers
                                        ? "Search clients"
                                        : "Search owners"
                            }
                            value={filters.q}
                            // Searched on the server, so wait for a pause in typing.
                            debounceMs={isBuyers || isDeletedView ? 500 : undefined}
                            onChange={(q) => onFiltersChange({ ...filters, q })}
                        />
                    }
                    actions={
                        // Deleted contacts are always newest first, and nothing is added here.
                        isDeletedView || isSoldView ? null : (
                            <>
                                <ListToolbarSelect
                                    mobileDrawer
                                    label={isBuyers ? "Sort clients" : "Sort owners"}
                                    value={
                                        !supportsActivitySort && filters.sort === "most_active"
                                            ? "recent"
                                            : filters.sort
                                    }
                                    options={
                                        supportsActivitySort
                                            ? SORT_OPTIONS
                                            : SORT_OPTIONS.filter(
                                                  (option) => option.value !== "most_active",
                                              )
                                    }
                                    defaultValue="recent"
                                    mobileLabel="Sort"
                                    tooltip="Change the order of the list."
                                    onChange={(sort) => onFiltersChange({ ...filters, sort })}
                                />

                                {onAdd ? (
                                    <ListAddButton
                                        label={addLabel}
                                        shortcutId={isBuyers ? "add_contact" : "add_owner"}
                                        onClick={onAdd}
                                        className="hidden md:inline-flex"
                                    />
                                ) : null}
                            </>
                        )
                    }
                >
                    {!isBuyers && FEATURE_PLATFORM_OWNER && !isDeletedView && !isSoldView ? (
                        <div className="mbs-3">
                            <OwnerListingsChipsCarousel>
                                {(
                                    [
                                        {
                                            value: "all" as const,
                                            label: "All",
                                            count:
                                                summary != null && summary.ownerCount > 0
                                                    ? summary.ownerCount
                                                    : undefined,
                                        },
                                        {
                                            value: "platform" as const,
                                            label: "Platform",
                                            count:
                                                summary != null && summary.platformOwnerCount > 0
                                                    ? summary.platformOwnerCount
                                                    : undefined,
                                        },
                                        {
                                            value: "custom" as const,
                                            label: "Added by you",
                                            count:
                                                summary != null && summary.customOwnerCount > 0
                                                    ? summary.customOwnerCount
                                                    : undefined,
                                        },
                                    ] as const
                                ).map((chip) => {
                                    const active = filters.ownerOrigin === chip.value;
                                    const isDefault = chip.value === "all";
                                    return (
                                        <OwnerListingsChipsCarouselSlide key={chip.value}>
                                            <FilterChip
                                                label={chip.label}
                                                count={chip.count}
                                                isLoading={isLoading}
                                                isActive={active}
                                                clearable={!isDefault}
                                                onClick={() =>
                                                    onFiltersChange({
                                                        ...filters,
                                                        ownerOrigin:
                                                            active && !isDefault
                                                                ? "all"
                                                                : chip.value,
                                                    })
                                                }
                                            />
                                        </OwnerListingsChipsCarouselSlide>
                                    );
                                })}
                            </OwnerListingsChipsCarousel>
                        </div>
                    ) : null}
                </ResponsiveListToolbar>
            </TooltipProvider>
        </div>
    );
}

const ignoreAction = () => {};

export function ContactsHeaderSkeleton() {
    return (
        <div inert aria-hidden className="opacity-60">
            <ContactsHeader
                filters={DEFAULT_CONTACTS_FILTERS}
                onFiltersChange={ignoreAction}
                summary={null}
                isLoading
                onAdd={ignoreAction}
            />
        </div>
    );
}
