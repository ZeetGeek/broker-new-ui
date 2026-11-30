import { BROKER_OWNER_LISTINGS_HREF } from "@/lib/routes/broker";

import { EmptyStateAction } from "@/components/empty-state";
import { EmptyState } from "@/components/shared/empty-state";
import { Inbox, Search } from "@/components/shared/icons";

/** No requests at all — point the broker at the pool, not at a filter. */
export function RequestsFirstRunEmpty() {
    return (
        <EmptyState
            icon={Inbox}
            heading="No requests sent yet"
            description="Find properties your clients want in Marketplace, then ask the owner to let you sell them."
        >
            <EmptyStateAction
                label="Browse Marketplace"
                icon={Search}
                href={BROKER_OWNER_LISTINGS_HREF}
            />
        </EmptyState>
    );
}

/** Filters hid everything — the fix is clearing them, not leaving the page. */
export function RequestsFilteredEmpty({
    onClearFilters,
    searchQuery,
}: {
    onClearFilters?: () => void;
    searchQuery?: string;
}) {
    return (
        <EmptyState
            size="card"
            icon={Search}
            heading="Nothing matches these filters"
            variant="filtered"
            description={
                searchQuery?.trim()
                    ? `Nothing found for "${searchQuery.trim()}". Try another search or clear filters.`
                    : "Try other filters, or clear them to see everything."
            }
        >
            {onClearFilters ? (
                <EmptyStateAction label="Clear filters" icon={Search} onClick={onClearFilters} />
            ) : null}
        </EmptyState>
    );
}

export function InvitesFirstRunEmpty() {
    return (
        <EmptyState
            icon={Inbox}
            heading="No invitations yet"
            description="When an owner invites you to sell their property, it shows up here."
        />
    );
}
