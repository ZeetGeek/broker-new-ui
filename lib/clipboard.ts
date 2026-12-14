/**
 * Copy text to the clipboard, with a fallback for the browsers that matter
 * here.
 *
 * `navigator.clipboard` needs a secure context and is missing or blocked on a
 * fair share of the older Android WebViews this product runs in. The hidden
 * input + `execCommand` path is deprecated everywhere and still the only thing
 * that works there, so it stays until those phones do not.
 *
 * Returns whether the text actually landed, so the caller can say "Copied"
 * only when it is true — a confirmation for a copy that silently failed is
 * worse than no confirmation.
 */
export async function copyText(value: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(value);
        return true;
    } catch {
        return copyWithSelection(value);
    }
}

/**
 * The legacy path. The textarea goes inside the open dialog or menu, if any:
 * their focus traps pull focus straight back out of anything appended to
 * `<body>`, and an unfocused selection copies nothing.
 */
function copyWithSelection(value: string): boolean {
    const previousFocus =
        document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const host =
        previousFocus?.closest<HTMLElement>(
            "[role='dialog'], [role='menu'], [role='alertdialog']",
        ) ?? document.body;
    const input = document.createElement("textarea");
    try {
        input.value = value;
        input.setAttribute("readonly", "");
        input.setAttribute("aria-hidden", "true");
        input.tabIndex = -1;
        // Fixed and off-screen so selecting it never scrolls the page.
        Object.assign(input.style, {
            position: "fixed",
            insetBlockStart: "0",
            insetInlineStart: "-9999px",
            opacity: "0",
            pointerEvents: "none",
        });
        host.appendChild(input);
        input.focus({ preventScroll: true });
        input.select();
        input.setSelectionRange(0, value.length);
        return document.execCommand("copy");
    } catch {
        return false;
    } finally {
        input.remove();
        previousFocus?.focus({ preventScroll: true });
    }
}
