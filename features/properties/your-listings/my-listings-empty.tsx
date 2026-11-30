import { EmptyStateCard as ListingsEmptyCard } from "@/components/shared/empty-state-card";
import { Building2, CheckCircle2, FileText, Plus, Search, Trash2 } from "@/components/shared/icons";

import type { MyListingsStatusTab } from "@/features/properties/your-listings/types";

export type MyListingsEmptyProps = {
    variant: "filtered" | "first_run" | "no_deleted" | "no_sold" | "no_draft" | "no_published";
    status?: MyListingsStatusTab | "";
    searchQuery?: string;
    onClearFilters?: () => void;
    onAddProperty?: () => void;
};

export function MyListingsEmpty({
    variant,
    status,
    searchQuery,
    onClearFilters,
    onAddProperty,
}: MyListingsEmptyProps) {
    const addPropertyAction = onAddProperty
        ? { label: "Add property", icon: Plus, onClick: onAddProperty }
        : undefined;

    if (variant === "filtered") {
        const subject =
            status === "published"
                ? "published listings"
                : status === "draft"
                  ? "draft listings"
                  : status === "sold"
                    ? "sold properties"
                    : status === "deleted"
                      ? "deleted properties"
                      : "properties";
        return (
            <ListingsEmptyCard
                variant="filtered"
                icon={Search}
                heading={`No ${subject} match these filters`}
                description={
                    searchQuery?.trim()
                        ? `Nothing found for "${searchQuery.trim()}". Try another search or clear filters.`
                        : "Try other filters, or clear them to see everything."
                }
                action={
                    onClearFilters
                        ? { label: "Clear filters", icon: Search, onClick: onClearFilters }
                        : undefined
                }
            />
        );
    }

    if (variant === "no_deleted") {
        return (
            <ListingsEmptyCard
                icon={Trash2}
                heading="No deleted properties"
                description="Properties you delete show up here. You can restore them as drafts."
            />
        );
    }

    if (variant === "no_sold") {
        return (
            <ListingsEmptyCard
                icon={CheckCircle2}
                heading="No sold properties yet"
                description="Properties you mark as sold show up here."
            />
        );
    }

    if (variant === "no_draft") {
        return (
            <ListingsEmptyCard
                icon={FileText}
                heading="No draft listings"
                description="Save a property as a draft to finish and publish it later."
                action={addPropertyAction}
            />
        );
    }

    if (variant === "no_published") {
        return (
            <ListingsEmptyCard
                icon={Building2}
                heading="No published listings"
                description="Publish a draft or add a property to see it here."
                action={addPropertyAction}
            />
        );
    }

    return (
        <ListingsEmptyCard
            icon={Building2}
            heading="No properties yet"
            description="Add a property, then add a client to start a deal."
            action={addPropertyAction}
        />
    );
}

export function MyListingsRequestsEmpty() {
    return (
        <ListingsEmptyCard
            icon={Search}
            heading="No requests sent yet"
            description="Find a property in Marketplace and ask the owner to let you sell it."
            action={{
                label: "Browse Marketplace",
                icon: Search,
                href: "/broker/owner-listings",
            }}
        />
    );
}
