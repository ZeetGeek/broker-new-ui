"use client";

import { useMemo, useState } from "react";

import type { VisitPropertyOption } from "@/lib/api/site-visits";

import { AppDateRangeFields } from "@/components/shared/app-date-range-fields";
import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import { mapFilterPersonToPicker } from "@/components/shared/map-to-people-picker-person";
import { PeopleInlineSelect } from "@/components/shared/people-inline-select";
import { PropertyInlineSelect } from "@/components/shared/property-inline-select";

import { clientsForProperty, propertiesForClient } from "./model";

import styles from "./visits.module.css";

export type VisitFilters = {
    client: string;
    property: string;
    from: string;
    to: string;
    range: string;
};

export const EMPTY_FILTERS: VisitFilters = {
    client: "",
    property: "",
    from: "",
    to: "",
    range: "",
};

/** Visits needs only who and where; dates live on the toolbar. */
export function VisitFiltersDialog({
    value,
    clientOptions,
    propertyOptions,
    onApply,
    onClose,
}: {
    value: VisitFilters;
    clientOptions: { id: string; name: string }[];
    propertyOptions: VisitPropertyOption[];
    onApply: (value: VisitFilters) => void;
    onClose: () => void;
}) {
    const [draft, setDraft] = useState(value);
    // Each choice narrows the other list: a client to the properties they have
    // visits at, a property to the clients with visits there.
    const clientPeople = useMemo(
        () =>
            clientsForProperty(clientOptions, propertyOptions, draft.property).map((client) =>
                mapFilterPersonToPicker(client, "client"),
            ),
        [clientOptions, propertyOptions, draft.property],
    );
    // Options carry photo, ask, type and place, so rows match other pickers.
    const propertyRows = useMemo(
        () => propertiesForClient(propertyOptions, draft.client),
        [propertyOptions, draft.client],
    );
    return (
        <AppModal
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            title="Filter visits"
            bodyClassName="p-0"
            className={`flex flex-col gap-0 overflow-hidden p-0 inline-[min(32rem,calc(100vw-1rem))] ${styles.filtersDialog}`}
            footer={
                <AppModalFooter
                    className={`justify-between ${styles.filtersFooter}`}
                    secondaryLabel="Clear filters"
                    onSecondary={() => onApply({ ...draft, client: "", property: "" })}
                    primaryLabel="Show visits"
                    onPrimary={() => onApply(draft)}
                />
            }
        >
            <div className="flex flex-col gap-5 p-5 sm:p-8">
                <PeopleInlineSelect
                    label="Client"
                    lockedScope="client"
                    people={clientPeople}
                    value={draft.client || null}
                    onValueChange={(client) =>
                        setDraft((current) => {
                            const next = client ?? "";
                            // Drop a property the new client has no visits at.
                            const linked = propertiesForClient(propertyOptions, next).some(
                                (option) => option.id === current.property,
                            );
                            return {
                                ...current,
                                client: next,
                                property: linked ? current.property : "",
                            };
                        })
                    }
                    placeholder="Any client"
                    allowClear
                    clearLabel="Any client"
                />
                <PropertyInlineSelect
                    label="Property"
                    properties={propertyRows}
                    value={draft.property || null}
                    onValueChange={(property) =>
                        setDraft((current) => {
                            const next = property ?? "";
                            // Drop a client with no visits at the new property.
                            const linked = clientsForProperty(
                                clientOptions,
                                propertyOptions,
                                next,
                            ).some((client) => client.id === current.client);
                            return {
                                ...current,
                                property: next,
                                client: linked ? current.client : "",
                            };
                        })
                    }
                    placeholder="Any property"
                    allowClear
                    clearLabel="Any property"
                />
            </div>
        </AppModal>
    );
}

/** Custom visit dates stay on the toolbar, separate from the filters. */
export function VisitDateRangeDialog({
    value,
    min,
    max,
    onApply,
    onClose,
}: {
    value: VisitFilters;
    /** Inclusive yyyy-MM-dd limits that fit the selected status. */
    min?: string;
    max?: string;
    onApply: (value: VisitFilters) => void;
    onClose: () => void;
}) {
    // Drop saved dates that fall outside this status's limits.
    const [draft, setDraft] = useState(() => ({
        ...value,
        from: fits(value.from, min, max) ? value.from : "",
        to: fits(value.to, min, max) ? value.to : "",
    }));
    const invalid = !!(draft.from && draft.to && draft.from > draft.to);
    return (
        <AppModal
            open
            onOpenChange={(open) => {
                if (!open) onClose();
            }}
            title="Visit dates"
            bodyClassName="p-0"
            className="flex flex-col gap-0 overflow-hidden p-0 inline-[min(40rem,calc(100vw-1rem))]"
            footer={
                <AppModalFooter
                    className="justify-between"
                    secondaryLabel="Cancel"
                    onSecondary={onClose}
                    primaryLabel="Show visits"
                    primaryDisabled={invalid}
                    onPrimary={() => onApply({ ...draft, range: "custom" })}
                />
            }
        >
            <div className="p-5 sm:p-8">
                <AppDateRangeFields
                    from={draft.from}
                    to={draft.to}
                    min={min}
                    max={max}
                    onChange={(range) => setDraft((current) => ({ ...current, ...range }))}
                />
            </div>
        </AppModal>
    );
}

function fits(date: string, min?: string, max?: string) {
    return !date || ((!min || date >= min) && (!max || date <= max));
}
