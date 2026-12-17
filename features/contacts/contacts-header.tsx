"use client";

import { CRM_SEARCH_HELP } from "@/lib/search/search-help";

import { FilterChip } from "@/components/shared/filter-chip";
import { Home, User } from "@/components/shared/icons";
import {
    ListAddButton,
    ListSearchField,
    ListToolbarSelect,
} from "@/components/shared/list-toolbar";
import { PEOPLE_ROLE_DOT_CLASS } from "@/components/shared/people-role-dot";
import {
    ResponsiveListStatus,
    ResponsiveListToolbar,
} from "@/components/shared/responsive-list-toolbar";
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

export function ContactsHeader({
    filters,
    onFiltersChange,
    summary,
    isLoading = false,
    onAdd,
    hideAdd = false,
    isDeletedView = false,
    onDeletedViewChange,
}: {
    filters: ContactsFilters;
    onFiltersChange: (next: ContactsFilters) => void;
    summary: ContactsSummary | null;
    isLoading?: boolean;
    onAdd?: () => void;
    hideAdd?: boolean;
    /** Showing the clients or owners in Deleted instead of the active ones. */
    isDeletedView?: boolean;
    onDeletedViewChange?: (isDeletedView: boolean) => void;
}) {
    const isBuyers = filters.tab === "buyers";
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

    return (
        <div className="relative z-10">
            <TooltipProvider>
                <ResponsiveListToolbar
                    selection={
                        <ResponsiveListStatus
                            label="Show"
                            mobileDrawer
                            reserveCountSpace
                            value={isDeletedView ? `deleted-${filters.tab}` : filters.tab}
                            options={[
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
                                {
                                    value: "deleted-buyers",
                                    label: "Deleted clients",
                                    // Not counted; 0 keeps it blank while the rest load.
                                    count: 0,
                                    dotClassName: "bg-red-400",
                                },
                                {
                                    value: "deleted-owners",
                                    label: "Deleted owners",
                                    count: 0,
                                    dotClassName: "bg-red-400",
                                },
                            ]}
                            isLoading={isLoading}
                            onChange={(value) => {
                                const tab = value.replace("deleted-", "");
                                if (tab !== "buyers" && tab !== "owners") return;
                                setTab(tab);
                                onDeletedViewChange?.(tab !== value);
                            }}
                        >
                            <FilterChip
                                label="Clients"
                                icon={User}
                                count={summary?.buyerCount}
                                isLoading={isLoading}
                                isActive={isBuyers}
                                onClick={() => setTab("buyers")}
                                description="People you’re helping find a property"
                            />
                            <FilterChip
                                label="Owners"
                                icon={Home}
                                count={summary?.ownerCount}
                                isLoading={isLoading}
                                isActive={!isBuyers}
                                onClick={() => setTab("owners")}
                                description={
                                    FEATURE_PLATFORM_OWNER
                                        ? "Owners you represent or added yourself"
                                        : "Owners you added yourself"
                                }
                            />
                        </ResponsiveListStatus>
                    }
                    search={
                        <ListSearchField
                            fullWidth
                            searchHelp={isBuyers ? CRM_SEARCH_HELP.clients : CRM_SEARCH_HELP.owners}
                            aria-label={
                                isDeletedView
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
                        isDeletedView ? null : (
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
                                        className={
                                            hideAdd
                                                ? "invisible hidden md:inline-flex"
                                                : "hidden md:inline-flex"
                                        }
                                    />
                                ) : null}
                            </>
                        )
                    }
                >
                    {!isBuyers && FEATURE_PLATFORM_OWNER && !isDeletedView ? (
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
