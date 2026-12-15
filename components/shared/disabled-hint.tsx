"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * App-wide behaviour for disabled controls. Mounted once in the root layout.
 *
 * - Blocks clicks on anything disabled (native `disabled`, `aria-disabled`,
 *   Base UI `data-disabled`) — even when a component forgot to guard its own
 *   `onClick`.
 * - Shows a small tooltip on hover (or on tap, on touch screens) explaining
 *   why the control can't be used.
 *
 * Cursor + hover-style suppression live in `app/globals.css`.
 *
 * Per-element control:
 * - `data-disabled-reason="…"` on the control (or an ancestor) sets the message.
 * - A `title` on the disabled control is used as the message too (and the
 *   native browser tooltip is suppressed so only one hint shows).
 * - `data-disabled-hint="off"` skips the tooltip (for controls that already
 *   explain themselves, e.g. with a hover popover).
 */

const DISABLED_SELECTOR =
    ':disabled, [aria-disabled="true"], [data-disabled]:not([data-disabled="false"])';
const FIELD_SELECTOR =
    'input, textarea, select, [role="combobox"], [role="textbox"], [data-slot="field"]';

const DEFAULT_ACTION_MESSAGE = "This isn't available right now";
const DEFAULT_FIELD_MESSAGE = "You can't edit this field right now";

const TOUCH_HIDE_MS = 2200;
const GAP_PX = 8;
const EDGE_PX = 8;

type Hint = { message: string; rect: DOMRect };

function findDisabled(target: EventTarget | null): HTMLElement | null {
    if (!(target instanceof Element)) return null;
    const el = target.closest<HTMLElement>(DISABLED_SELECTOR);
    if (!el || el.closest('[data-allow-disabled-click="true"]')) return null;
    return el;
}

function messageFor(el: HTMLElement): string | null {
    if (el.closest('[data-disabled-hint="off"]')) return null;
    const reason = el.closest<HTMLElement>("[data-disabled-reason]")?.dataset.disabledReason;
    if (reason?.trim()) return reason.trim();

    // Reuse an existing `title` hint; park it so the native tooltip doesn't double up.
    const title = el.getAttribute("title") ?? el.dataset.disabledTitle;
    if (title?.trim()) {
        if (el.hasAttribute("title")) {
            el.dataset.disabledTitle = title;
            el.removeAttribute("title");
        }
        return title.trim();
    }

    return el.matches(FIELD_SELECTOR) ? DEFAULT_FIELD_MESSAGE : DEFAULT_ACTION_MESSAGE;
}

function restoreTitle(el: HTMLElement | null) {
    if (!el?.dataset.disabledTitle) return;
    el.setAttribute("title", el.dataset.disabledTitle);
    delete el.dataset.disabledTitle;
}

export function DisabledHint() {
    const [hint, setHint] = useState<Hint | null>(null);
    const activeRef = useRef<HTMLElement | null>(null);
    const hideTimer = useRef<number | undefined>(undefined);

    useEffect(() => {
        const hide = () => {
            window.clearTimeout(hideTimer.current);
            restoreTitle(activeRef.current);
            activeRef.current = null;
            setHint(null);
        };

        const show = (el: HTMLElement) => {
            if (activeRef.current === el) return;
            restoreTitle(activeRef.current);
            const message = messageFor(el);
            if (!message) {
                activeRef.current = null;
                setHint(null);
                return;
            }
            activeRef.current = el;
            setHint({ message, rect: el.getBoundingClientRect() });
        };

        const onPointerOver = (event: PointerEvent) => {
            if (event.pointerType === "touch") return;
            const el = findDisabled(event.target);
            if (el) show(el);
            else if (activeRef.current) hide();
        };

        const onPointerDown = (event: PointerEvent) => {
            const el = findDisabled(event.target);
            if (!el) {
                if (activeRef.current) hide();
                return;
            }
            // Touch has no hover: show the hint on tap, then fade it out.
            if (event.pointerType === "touch") {
                show(el);
                window.clearTimeout(hideTimer.current);
                hideTimer.current = window.setTimeout(hide, TOUCH_HIDE_MS);
            }
        };

        const blockClick = (event: MouseEvent) => {
            if (!findDisabled(event.target)) return;
            event.preventDefault();
            event.stopPropagation();
            event.stopImmediatePropagation();
        };

        const onLeaveWindow = (event: PointerEvent) => {
            if (!event.relatedTarget) hide();
        };

        document.addEventListener("pointerover", onPointerOver, true);
        document.addEventListener("pointerout", onLeaveWindow, true);
        document.addEventListener("pointerdown", onPointerDown, true);
        window.addEventListener("click", blockClick, true);
        window.addEventListener("scroll", hide, true);
        window.addEventListener("resize", hide);

        return () => {
            hide();
            document.removeEventListener("pointerover", onPointerOver, true);
            document.removeEventListener("pointerout", onLeaveWindow, true);
            document.removeEventListener("pointerdown", onPointerDown, true);
            window.removeEventListener("click", blockClick, true);
            window.removeEventListener("scroll", hide, true);
            window.removeEventListener("resize", hide);
        };
    }, []);

    // `hint` is only ever set from DOM events, so this never runs during SSR.
    if (!hint) return null;
    return createPortal(<HintBubble hint={hint} />, document.body);
}

function HintBubble({ hint }: { hint: Hint }) {
    const ref = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

    useEffect(() => {
        const node = ref.current;
        if (!node) return;
        const { rect } = hint;
        const { offsetWidth: w, offsetHeight: h } = node;
        const vw = document.documentElement.clientWidth;

        // Prefer above; flip below when there's no room.
        let top = rect.top - h - GAP_PX;
        if (top < EDGE_PX) top = rect.bottom + GAP_PX;
        const center = rect.left + rect.width / 2 - w / 2;
        const left = Math.min(Math.max(center, EDGE_PX), vw - w - EDGE_PX);
        setPos({ top, left });
    }, [hint]);

    return (
        <div
            ref={ref}
            role="tooltip"
            data-slot="disabled-hint"
            style={{
                position: "fixed",
                top: pos?.top ?? -9999,
                left: pos?.left ?? -9999,
                opacity: pos ? 1 : 0,
            }}
            className="
              body-xs pointer-events-none z-100 rounded-md border border-border-warm
              bg-surface px-3 py-1.5 font-medium text-ink shadow-sm
              transition-opacity duration-150 max-inline-xs
            "
        >
            {hint.message}
        </div>
    );
}
