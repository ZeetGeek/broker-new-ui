import type { DealStage, DealsView } from "@/features/pipeline/types";

export function pipelineStageFromQuery(value: string | null): DealStage | null {
    if (value === "site_visit" || value === "visit") return "visit";
    if (value === "offer_made" || value === "negotiation") return "negotiation";
    if (value === "new" || value === "contacted") return value;
    return null;
}

/** The pipeline tab a `?view=` link opens, e.g. from the dashboard or Earnings. */
export function pipelineViewFromQuery(value: string | null): DealsView | null {
    if (value === "active") return "board";
    if (value === "sold" || value === "lost") return value;
    return null;
}
