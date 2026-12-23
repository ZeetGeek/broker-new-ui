"use client";

import { useState } from "react";

import { cn } from "@/lib/utils";

const PILL_CLASS = `
  rounded-full border border-border-warm bg-surface px-3 py-2 text-xs font-medium text-ink
  tabular-nums min-inline-0
  sm:px-5 sm:py-2.5 sm:text-sm
`;

export function RangeValuePill({ value, className }: { value: string; className?: string }) {
    return <span className={cn(PILL_CLASS, className)}>{value}</span>;
}

export function EditableRangeValuePill({
    value,
    placeholder,
    ariaLabel,
    onValueChange,
    formatValue,
    className,
}: {
    value: string;
    placeholder: string;
    ariaLabel: string;
    onValueChange: (value: string) => void;
    /**
     * Display form while not editing, e.g. `3400` → `3,400 sq ft`, so a typed or
     * slider value reads like the placeholder. Editing shows the raw number.
     */
    formatValue?: (value: string) => string;
    className?: string;
}) {
    const [editing, setEditing] = useState(false);
    const shown = !editing && value && formatValue ? formatValue(value) : value;
    return (
        <input
            type="text"
            inputMode="numeric"
            autoComplete="off"
            aria-label={ariaLabel}
            value={shown}
            placeholder={placeholder}
            onFocus={() => setEditing(true)}
            onBlur={() => setEditing(false)}
            onChange={(event) => onValueChange(event.target.value)}
            className={cn(
                PILL_CLASS,
                `
                  text-center transition-[border-color,box-shadow] duration-160 outline-none
                  placeholder:text-ink-subtle
                  focus:border-brand focus:ring-2 focus:ring-brand/20
                `,
                className,
            )}
        />
    );
}
