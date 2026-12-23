"use client";

import { useEffect, useRef, useState } from "react";
import { useFormContext } from "react-hook-form";

import { areaToSqft, convertArea } from "@/lib/calc/area";
import type { PropertyDraftValues } from "@/lib/schemas/property";
import { useTouchLayout } from "@/hooks/use-touch-layout";

import { ArrowRightLeft, Hash, Ruler, Scale } from "@/components/shared/icons";
import { MobileSelectDrawer } from "@/components/shared/mobile-select-drawer";
import {
    Combobox,
    ComboboxContent,
    ComboboxEmpty,
    ComboboxInput,
    ComboboxItem,
    ComboboxList,
} from "@/components/ui/combobox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import { AREA_UNIT_OPTIONS } from "@/constants/property";
import {
    FORM_GRID_CLASS,
    FORM_SECTIONS_CLASS,
    NumberField,
    WizardSection,
} from "@/features/properties/property-form/form-fields";

export function StepArea() {
    const mobile = useTouchLayout();
    const { watch, setValue } = useFormContext<PropertyDraftValues>();
    const unit = watch("area.unit");
    const carpet = watch("area.carpetArea");
    const area = watch("area.plotArea");
    const areaSqft = watch("area.areaSqft");
    const unitLabel = AREA_UNIT_OPTIONS.find((option) => option.value === unit)?.label ?? "sq ft";
    const [converterValue, setConverterValue] = useState(1);
    const [converterUnit, setConverterUnit] = useState("sqm");
    const previousUnit = useRef(unit);

    useEffect(() => {
        const fromUnit = previousUnit.current;
        if (fromUnit === unit) return;
        previousUnit.current = unit;
        for (const path of ["carpetArea", "plotArea"] as const) {
            const current = watch(`area.${path}`);
            if (current == null) continue;
            setValue(`area.${path}`, convertArea(current, fromUnit, unit), {
                shouldDirty: true,
            });
        }
    }, [setValue, unit, watch]);

    useEffect(() => {
        const source = area != null && area > 0 ? area : carpet;
        const nextSqft = areaToSqft(source, unit);
        if (nextSqft > 0 && nextSqft !== areaSqft) {
            setValue("area.areaSqft", nextSqft, { shouldDirty: true, shouldValidate: true });
        } else if (nextSqft === 0 && areaSqft !== 0) {
            setValue("area.areaSqft", 0, { shouldDirty: true, shouldValidate: true });
        }
        setValue("area.loadingPercent", null, { shouldDirty: false });
    }, [area, areaSqft, carpet, setValue, unit]);

    return (
        <div className={FORM_SECTIONS_CLASS}>
            <WizardSection
                title={<>Area</>}
                description="Enter areas in sq ft. Listing filters use the same unit."
            >
                <div className={FORM_GRID_CLASS}>
                    <NumberField
                        name="area.plotArea"
                        label="Area"
                        step={0.01}
                        placeholder="e.g. 1450"
                        hint="Shown on the listing and used in filters."
                        startIcon={Ruler}
                        unit={unitLabel}
                    />
                    <NumberField
                        name="area.carpetArea"
                        label="Carpet area"
                        step={0.01}
                        placeholder="e.g. 1200"
                        hint="Usable space inside the walls."
                        startIcon={Scale}
                        unit={unitLabel}
                    />
                </div>

                <div className="mbs-4 rounded-control border border-border-warm bg-surface p-4">
                    <p className="text-xs text-ink-muted">Normalised area</p>
                    <p className="tabular mbs-1 text-xl font-bold text-ink">
                        {areaSqft > 0 ? `${areaSqft.toLocaleString()} sq ft` : "Area not added"}
                    </p>
                </div>
            </WizardSection>

            <WizardSection
                title={<>Unit converter</>}
                description="Check another unit without changing the saved property area."
            >
                <div className="grid grid-cols-1 items-end gap-4 min-inline-0 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto_minmax(0,1fr)]">
                    <div className="flex flex-col gap-2">
                        <Label
                            htmlFor="area-converter-value"
                            className="text-sm font-semibold text-ink"
                        >
                            Amount
                        </Label>
                        <Input
                            id="area-converter-value"
                            className="text-sm block-control-lg"
                            type="number"
                            min={0}
                            step="0.01"
                            value={converterValue}
                            onValueChange={(value) => setConverterValue(Number(value))}
                            size="lg"
                            startIcon={Hash}
                            placeholder="e.g. 100"
                        />
                    </div>
                    <div className="flex flex-col gap-2">
                        <Label
                            htmlFor="area-converter-unit"
                            className="text-sm font-semibold text-ink"
                        >
                            Unit
                        </Label>
                        {mobile ? (
                            <MobileSelectDrawer
                                id="area-converter-unit"
                                label="Unit"
                                value={converterUnit}
                                options={AREA_UNIT_OPTIONS}
                                onChange={setConverterUnit}
                                startIcon={Ruler}
                                placeholder="Choose a unit"
                            />
                        ) : (
                            <Combobox
                                value={converterUnit}
                                onValueChange={(value) => setConverterUnit(value ?? "sqm")}
                                items={AREA_UNIT_OPTIONS.map((option) => option.value)}
                                itemToStringLabel={(value) =>
                                    AREA_UNIT_OPTIONS.find((option) => option.value === value)
                                        ?.label ?? value
                                }
                            >
                                <ComboboxInput
                                    id="area-converter-unit"
                                    className="text-sm block-control-lg"
                                    size="lg"
                                    placeholder="Choose a unit"
                                    startIcon={Ruler}
                                />
                                <ComboboxContent>
                                    <ComboboxEmpty>No matches</ComboboxEmpty>
                                    <ComboboxList>
                                        {(item: string) => (
                                            <ComboboxItem key={item} value={item}>
                                                {AREA_UNIT_OPTIONS.find(
                                                    (option) => option.value === item,
                                                )?.label ?? item}
                                            </ComboboxItem>
                                        )}
                                    </ComboboxList>
                                </ComboboxContent>
                            </Combobox>
                        )}
                    </div>
                    <ArrowRightLeft
                        className="mbe-3 hidden text-ink-muted block-5 inline-5 md:block"
                        aria-hidden
                    />
                    <div className="rounded-control bg-brand px-4 py-3 text-surface min-block-12">
                        <p className="text-xs text-surface/70">Sq ft equivalent</p>
                        <p className="tabular text-lg font-bold">
                            {(
                                convertArea(converterValue, converterUnit, "sqft") ?? 0
                            ).toLocaleString(undefined, { maximumFractionDigits: 2 })}{" "}
                            sq ft
                        </p>
                    </div>
                </div>
            </WizardSection>
        </div>
    );
}
