"use client";

import type { ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

import {
    FieldClearButton,
    fieldClearTextClass,
    fieldClearWrapClass,
    splitEmptyOption,
} from "@/components/shared/field-clear";
import type { AppIcon } from "@/components/shared/icons";
import { MobileSelectDrawer } from "@/components/shared/mobile-select-drawer";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    type SelectTriggerProps,
    SelectValue,
} from "@/components/ui/select";

export type SelectFieldOption = {
    value: string;
    label: string;
    /** Decorative mark before the label, e.g. a coloured priority flag. */
    icon?: ReactNode;
};

export type SelectFieldProps = {
    id?: string;
    /** Field name: drawer title on phones and the × button's "Clear …" label. */
    label: string;
    value: string;
    /**
     * An option with value `""` ("Any type", "No selection") is not shown as a
     * row. Its label becomes the placeholder and the field gets a × to clear.
     */
    options: readonly SelectFieldOption[];
    onChange: (value: string) => void;
    placeholder?: string;
    /** Shown inside the list when there are no options. */
    emptyText?: string;
    startIcon?: AppIcon;
    size?: SelectTriggerProps["size"];
    disabled?: boolean;
    className?: string;
    "aria-label"?: string;
    "aria-labelledby"?: string;
};

/**
 * Single-choice field: Select on desktop, bottom drawer on phones.
 * Empty shows the placeholder; × (or the drawer's chosen row) clears it.
 */
export function SelectField({
    id,
    label,
    value,
    options: allOptions,
    onChange,
    placeholder: placeholderProp,
    emptyText,
    startIcon,
    size = "md",
    disabled = false,
    className,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
}: SelectFieldProps) {
    const mobile = useMobileMenu();
    const { emptyLabel, options } = splitEmptyOption(allOptions);
    const placeholder = placeholderProp ?? emptyLabel ?? `Choose ${label.toLowerCase()}`;

    if (mobile) {
        return (
            <MobileSelectDrawer
                id={id}
                label={label}
                value={value}
                options={allOptions}
                onChange={onChange}
                placeholder={placeholder}
                startIcon={startIcon}
                disabled={disabled}
                emptyText={emptyText}
            />
        );
    }

    const showClear = emptyLabel !== undefined && Boolean(value) && !disabled;
    return (
        <Select
            items={options}
            value={value || null}
            disabled={disabled}
            onValueChange={(next) => onChange(next ?? "")}
        >
            <div className={cn(fieldClearWrapClass, className)}>
                <SelectTrigger
                    id={id}
                    size={size}
                    startIcon={startIcon}
                    aria-label={ariaLabel}
                    aria-labelledby={ariaLabelledBy}
                    className={cn("inline-full", size === "md" && "text-sm")}
                >
                    <SelectValue placeholder={placeholder}>
                        {(current: string | null) => {
                            const option = options.find((item) => item.value === current);
                            if (!option) {
                                return (
                                    <span className="truncate text-ink-subtle">{placeholder}</span>
                                );
                            }
                            return (
                                <span
                                    className={cn(
                                        "flex items-center gap-2 min-inline-0",
                                        showClear && fieldClearTextClass,
                                    )}
                                >
                                    {option.icon}
                                    <span className="truncate">{option.label}</span>
                                </span>
                            );
                        }}
                    </SelectValue>
                </SelectTrigger>
                {showClear ? <FieldClearButton label={label} onClear={() => onChange("")} /> : null}
            </div>
            <SelectContent>
                {options.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                        {option.icon}
                        {option.label}
                    </SelectItem>
                ))}
                {options.length === 0 && emptyText ? (
                    <p className="body-sm px-2 py-1.5 text-ink-muted">{emptyText}</p>
                ) : null}
            </SelectContent>
        </Select>
    );
}
