export type ShortcutGuardOptions = {
    allowInDialog?: boolean;
    allowInEditable?: boolean;
};

export function isEditableShortcutTarget(target: EventTarget | null): boolean {
    if (!(target instanceof Element)) return false;
    return Boolean(
        target.closest(
            `input, textarea, select, [role="textbox"], [contenteditable]:not([contenteditable="false"])`,
        ),
    );
}

export function hasOpenShortcutBlockingDialog(): boolean {
    return Array.from(
        document.querySelectorAll<HTMLElement>('[role="dialog"], [role="alertdialog"]'),
    ).some((dialog) => !dialog.hidden && dialog.getAttribute("aria-hidden") !== "true");
}

/**
 * Close the menu that has focus, if any, the way a user would: with Escape.
 * Menus show shortcut hints, so a shortcut pressed inside one must leave it
 * closed instead of open over the page or form it just opened.
 */
export function closeFocusedMenu(): void {
    const active = document.activeElement;
    if (typeof active?.closest !== "function" || !active.closest('[role="menu"]')) return;
    active.dispatchEvent(
        new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true }),
    );
}

export function isShortcutEventBlocked(
    event: KeyboardEvent,
    { allowInDialog = false, allowInEditable = false }: ShortcutGuardOptions = {},
): boolean {
    if (event.defaultPrevented || event.repeat || event.isComposing) return true;
    if (!allowInEditable && isEditableShortcutTarget(event.target)) return true;
    if (!allowInDialog && hasOpenShortcutBlockingDialog()) return true;
    return false;
}
