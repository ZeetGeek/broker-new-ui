import { BROKER_ADD_DEAL_HREF } from "@/lib/routes/broker";

import { EmptyStateCard } from "@/components/shared/empty-state-card";
import {
    CircleCheck,
    CircleSlash,
    LayoutGrid,
    Link2,
    LostIcon,
    Search,
} from "@/components/shared/icons";

/** A deal starts by linking a buyer to a property in Contacts. */
export function PipelineFirstRunEmpty() {
    return (
        <EmptyStateCard
            icon={LayoutGrid}
            heading="No deals yet"
            description="Add a property to My listings, then link a client to it from Clients. The deal shows up here."
            action={{
                label: "Link a client to a property",
                icon: Link2,
                href: BROKER_ADD_DEAL_HREF,
            }}
        />
    );
}

/** Search or stage filter matched nothing. Offers escape, never "add your first". */
export function PipelineFilteredEmpty({ onClear }: { onClear: () => void }) {
    return (
        <EmptyStateCard
            variant="filtered"
            icon={Search}
            heading="No deals match these filters"
            description="Try a different search or stage."
            action={{ label: "Clear filters", icon: Search, onClick: onClear }}
        />
    );
}

/** Nothing has been sold or lost yet. Quiet — no button, nothing went wrong. */
export function PipelineDoneEmpty() {
    return (
        <EmptyStateCard
            icon={CircleSlash}
            heading="No active deals"
            description="Link a client to a property to start a deal. Completed and lost deals have their own tabs."
        />
    );
}

/** The Sold or Lost tab has nothing in it yet. Quiet — no button. */
export function PipelineOutcomeEmpty({ outcome }: { outcome: "sold" | "lost" }) {
    return outcome === "sold" ? (
        <EmptyStateCard
            icon={CircleCheck}
            heading="No finished deals yet"
            description="Deals you mark as sold or rented show up here."
        />
    ) : (
        <EmptyStateCard
            icon={LostIcon}
            heading="No lost deals"
            description="Deals you mark as lost move here, so your board shows only active deals."
        />
    );
}
