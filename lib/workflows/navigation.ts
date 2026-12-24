export type WorkflowNavigationEvent = { preventDefault: () => void };

/**
 * Next invokes onNavigate only for ordinary clicks; retain any incumbent local panel first.
 * Returns true when a workflow or person overlay opened in place of navigating, so the
 * caller can stop the route progress bar that the click already started.
 */
export function navigateWorkflow(
    event: WorkflowNavigationEvent,
    onNavigate: ((event: WorkflowNavigationEvent) => void) | undefined,
    open: ((href: string) => boolean) | null,
    href: unknown,
    openPerson?: ((href: string) => boolean) | null,
): boolean {
    let prevented = false;
    onNavigate?.({
        preventDefault: () => {
            prevented = true;
            event.preventDefault();
        },
    });
    if (!prevented && typeof href === "string" && (open?.(href) || openPerson?.(href))) {
        event.preventDefault();
        return true;
    }
    return false;
}
