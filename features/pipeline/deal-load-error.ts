import { ApiError } from "@/lib/api/client";

/** A deal link that leads nowhere: removed, mistyped, or not this broker's. */
export const DEAL_UNAVAILABLE_MESSAGE =
    "This deal is no longer available. It may have been removed, or it isn't in your pipeline.";

const DEAL_LOAD_FAILED_MESSAGE = "Couldn't load this deal. Check your internet and try again.";

/** What to tell the broker when a deal won't open. Retrying only helps the second kind. */
export function dealLoadErrorMessage(error: unknown): string {
    if (error instanceof ApiError && [400, 403, 404].includes(error.status)) {
        return DEAL_UNAVAILABLE_MESSAGE;
    }
    return DEAL_LOAD_FAILED_MESSAGE;
}
