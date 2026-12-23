"use client";

import { useId } from "react";

import type { AppIcon } from "@/components/shared/icons";
import { ListToolbarSelect } from "@/components/shared/list-toolbar";
import { SelectField, type SelectFieldProps } from "@/components/shared/select-field";

export function VisitSelect({
    label,
    value,
    options,
    onChange,
    compact = false,
    toolbar = false,
    size = "default",
    startIcon,
}: {
    label: string;
    value: string;
    options: { value: string; label: string }[];
    onChange: (value: string) => void;
    compact?: boolean;
    toolbar?: boolean;
    size?: SelectFieldProps["size"];
    startIcon?: AppIcon;
}) {
    const id = useId();
    if (toolbar) {
        return (
            <ListToolbarSelect
                label={label}
                value={value}
                options={options}
                onChange={onChange}
                active
            />
        );
    }
    return (
        <div className={compact ? "min-inline-36" : "flex flex-col gap-2"}>
            {!compact ? (
                <label className="text-sm font-semibold text-ink" htmlFor={id}>
                    {label}
                </label>
            ) : null}
            <SelectField
                id={id}
                label={label}
                aria-label={label}
                value={value}
                options={options}
                onChange={onChange}
                size={compact ? "sm" : size}
                startIcon={startIcon}
            />
        </div>
    );
}
