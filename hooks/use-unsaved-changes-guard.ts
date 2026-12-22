"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

/**
 * Stops in-app navigation away from a form with unsaved changes.
 *
 * - Tab close / reload: the browser's own "Leave site?" prompt (beforeunload).
 * - Clicking any internal link (nav, header menu, cards): the click is caught in
 *   the capture phase, before Next.js `<Link>` handles it, and `pendingHref` is
 *   set so the caller can show its own "Discard unsaved changes?" dialog.
 *
 * Modified clicks (new tab), external links, downloads and same-page hash links
 * are left alone.
 */
export function useUnsavedChangesGuard(dirty: boolean) {
    const router = useRouter();
    const [pendingHref, setPendingHref] = useState<string | null>(null);
    // The dialog may close (clearing state) in the same click that confirms.
    const targetRef = useRef<{ href: string } | null>(null);
    // Set once the user chose to leave, so a hard navigation fallback does not
    // trigger the browser's own "Leave site?" prompt on top of ours.
    const leavingRef = useRef(false);

    useEffect(() => {
        if (!dirty) return;
        leavingRef.current = false;

        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            if (leavingRef.current) return;
            event.preventDefault();
            event.returnValue = "";
        };

        const onClick = (event: MouseEvent) => {
            if (
                leavingRef.current ||
                event.defaultPrevented ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
            ) {
                return;
            }
            const anchor = (event.target as Element | null)?.closest?.("a[href]");
            if (!(anchor instanceof HTMLAnchorElement)) return;
            if (anchor.target && anchor.target !== "_self") return;
            if (anchor.hasAttribute("download")) return;

            const url = new URL(anchor.href, window.location.href);
            if (url.origin !== window.location.origin) return;
            const samePage =
                url.pathname === window.location.pathname && url.search === window.location.search;
            if (samePage) return;

            event.preventDefault();
            event.stopPropagation();
            const href = `${url.pathname}${url.search}${url.hash}`;
            targetRef.current = { href };
            setPendingHref(href);
        };

        window.addEventListener("beforeunload", onBeforeUnload);
        document.addEventListener("click", onClick, true);
        return () => {
            window.removeEventListener("beforeunload", onBeforeUnload);
            document.removeEventListener("click", onClick, true);
        };
    }, [dirty]);

    const cancel = useCallback(() => setPendingHref(null), []);

    /** Leave anyway. Pass a callback to clear form state first if needed. */
    const confirm = useCallback(
        (beforeLeave?: () => void) => {
            const target = targetRef.current;
            targetRef.current = null;
            setPendingHref(null);
            if (!target) return;
            leavingRef.current = true;
            beforeLeave?.();
            router.push(target.href);
        },
        [router],
    );

    return { pendingHref, cancel, confirm };
}
