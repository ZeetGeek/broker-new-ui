"use client";

import { X } from "@/components/shared/icons";

/** Wrap the field trigger (not its helper text) so the × centres on it. */
export const fieldClearWrapClass = "relative min-inline-0";
/** Add to the trigger's value text while × is showing, so text stays clear of it. */
export const fieldClearTextClass = "me-7 pointer-coarse:me-9";

/* Sits just before the chevron. Phones get a full 44px touch target. */
const CLEAR_BUTTON_CLASS = `
  absolute inset-y-0 end-8 flex cursor-pointer items-center justify-center rounded-control
  text-ink-subtle transition-colors duration-160 ease-[cubic-bezier(0.22,1,0.36,1)] inline-7
  hover:text-ink focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-ring
  disabled:pointer-events-none disabled:opacity-50
  pointer-coarse:end-7.5 pointer-coarse:inline-(--touch-target-min)
  [&_svg]:block-4 [&_svg]:inline-4
`;

/**
 * Dropdown lists never carry an "Any …" / "No …" row. An option with an empty
 * value becomes the field placeholder instead, and the field gets a × to clear.
 */
export function splitEmptyOption<T extends { value: string; label: string }>(
    options: readonly T[],
): { emptyLabel: string | undefined; options: T[] } {
    return {
        emptyLabel: options.find((option) => option.value === "")?.label,
        options: options.filter((option) => option.value !== ""),
    };
}

/** × inside a select / picker field, placed just before the chevron. */
export function FieldClearButton({
    label,
    onClear,
    disabled = false,
}: {
    /** Field name, read as "Clear {label}". */
    label: string;
    onClear: () => void;
    disabled?: boolean;
}) {
    return (
        <button
            type="button"
            className={CLEAR_BUTTON_CLASS}
            aria-label={`Clear ${label.toLowerCase()}`}
            disabled={disabled}
            onClick={onClear}
        >
            <X aria-hidden />
        </button>
    );
}
