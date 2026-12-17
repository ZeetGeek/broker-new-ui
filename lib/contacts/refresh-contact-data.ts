import type { QueryClient } from "@tanstack/react-query";

import { notifyWorkflowSaved } from "@/lib/workflows/refresh";

/**
 * After a contact is deleted, restored or erased. Their deals, visits, tasks
 * and listings change on nearly every screen, so everything loaded is marked
 * out of date; only what is on screen is fetched again now. The signal also
 * reloads Pipeline, the Dashboard and other open tabs.
 */
export function refreshContactData(queryClient: QueryClient): void {
    void queryClient.invalidateQueries();
    notifyWorkflowSaved("contact");
}
