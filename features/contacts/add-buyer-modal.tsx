"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import type { NewBuyerInput } from "@/lib/api/clients";
import { contactsApi } from "@/lib/api/contacts";
import { type DeletedPhoneHolder, deletedPhoneHolderFrom } from "@/lib/contacts/contact-conflict";
import { useRouter } from "@/lib/navigation";
import { brokerContactHref } from "@/lib/routes/broker";
import {
    type BuyerFormValues,
    createBuyerFormSchema,
    normalizeBuyerBudget,
    parseBuyerLocalities,
} from "@/lib/validation/buyer";
import {
    clientCallingCode,
    clientPhoneCountry,
    clientPhoneForStorage,
    parseClientMobile,
} from "@/lib/validation/client-phone";
import { useLocationOptions } from "@/hooks/use-locations";
import { useMarket } from "@/hooks/use-market";

import toast from "@/components/shared/app-toast";
import { CallIcon, Link2, Tag, UserRound } from "@/components/shared/icons";
import { LocalityCombobox } from "@/components/shared/locality-combobox";
import { WorkflowLink } from "@/components/shared/workflow-link";
import { Button } from "@/components/ui/button";

import { PICKABLE_SOURCE_OPTIONS } from "@/features/contacts/buyer-options";
import {
    BudgetRangeField,
    CHECK_FIELDS_ERROR,
    ComboboxField,
    ContactFormDrawer,
    type EmbeddedContactForm,
    FormField,
    NotesField,
    TextField,
} from "@/features/contacts/contact-form-ui";
import {
    contactLocationDefaults,
    contactLocationValues,
} from "@/features/contacts/contact-location-defaults";
import { ContactLocationFields } from "@/features/contacts/contact-location-fields";
import { ContactPhotoField } from "@/features/contacts/contact-photo-field";
import { DeletedPhoneNotice } from "@/features/contacts/deleted-phone-notice";
import { useRestoreContact } from "@/features/contacts/restore-contact";
import type { BuyerRow } from "@/features/contacts/types";
import { useContactFormFill } from "@/features/contacts/use-contact-form-fill";
import { useContactPhotoKey } from "@/features/contacts/use-contact-photo-key";
import {
    FORM_SECTIONS_CLASS,
    WizardSection,
} from "@/features/properties/property-form/form-fields";
import { useAppSelector } from "@/store/hooks";

function emptyValues(location = contactLocationDefaults()): BuyerFormValues {
    return {
        name: "",
        phone: "",
        email: "",
        lookingFor: "buy",
        propertyKind: "any",
        country: location.country,
        state: location.state,
        city: location.city,
        localities: "",
        saleBudgetMin: "",
        saleBudgetMax: "",
        rentBudgetMin: "",
        rentBudgetMax: "",
        bhk: "",
        source: "walk_in",
        note: "",
    };
}

function valuesFromBuyer(
    buyer: BuyerRow | null,
    location = contactLocationDefaults(),
): BuyerFormValues {
    if (!buyer) return emptyValues(location);
    const lookingFor =
        buyer.lookingFor === "rent" || buyer.lookingFor === "both" ? buyer.lookingFor : "buy";
    return {
        name: buyer.name,
        phone: buyer.phoneDigits,
        email: buyer.email ?? "",
        lookingFor,
        propertyKind: buyer.propertyKind || "any",
        ...contactLocationValues(buyer, location),
        localities: buyer.preferredLocalities.join(", "),
        saleBudgetMin: buyer.budgetMinInr ? String(buyer.budgetMinInr) : "",
        saleBudgetMax: buyer.budgetMaxInr ? String(buyer.budgetMaxInr) : "",
        rentBudgetMin: buyer.rentBudgetMinInr ? String(buyer.rentBudgetMinInr) : "",
        rentBudgetMax: buyer.rentBudgetMaxInr ? String(buyer.rentBudgetMaxInr) : "",
        bhk: buyer.bhk ? String(buyer.bhk) : "",
        source: buyer.source ?? "walk_in",
        note: buyer.notes ?? "",
    };
}

function amountOrNull(value: string): number | null {
    const digits = normalizeBuyerBudget(value);
    return digits ? Number(digits) : null;
}

function toNewBuyerInput(values: BuyerFormValues, countryIso2: string): NewBuyerInput {
    const wantsSale = values.lookingFor !== "rent";
    const wantsRent = values.lookingFor !== "buy";
    return {
        name: values.name.trim(),
        phoneDigits: clientPhoneForStorage(values.phone, countryIso2),
        email: values.email.trim() || null,
        lookingFor: values.lookingFor,
        propertyKind: values.propertyKind || "any",
        preferredLocalities: parseBuyerLocalities(values.localities),
        country: values.country.trim() || null,
        state: values.state.trim() || null,
        city: values.city.trim() || null,
        budgetMinInr: wantsSale ? amountOrNull(values.saleBudgetMin) : null,
        budgetMaxInr: wantsSale ? amountOrNull(values.saleBudgetMax) : null,
        rentBudgetMinInr: wantsRent ? amountOrNull(values.rentBudgetMin) : null,
        rentBudgetMaxInr: wantsRent ? amountOrNull(values.rentBudgetMax) : null,
        bhk: values.bhk ? Number(values.bhk) || null : null,
        source: values.source,
        notes: values.note.trim() || null,
    };
}

function DuplicateWarning({
    match,
    onContinue,
}: {
    match: { id: string; name: string; type: "buyer" | "owner" };
    onContinue: () => void;
}) {
    return (
        <div
            className="border-warning/40 bg-warning-soft rounded-inner border px-3.5 py-3"
            role="status"
        >
            <p className="body-sm text-ink">
                This number is already saved as <strong>{match.name}</strong> (
                {match.type === "owner" ? "owner" : "client"}).
            </p>
            <div className="mbs-2 flex gap-2">
                <Button
                    size="sm"
                    variant="outline"
                    nativeButton={false}
                    render={<WorkflowLink href={brokerContactHref(match.id, match.type)} />}
                >
                    Open existing
                </Button>
                {/* Two clients can't share a number, so only an owner match can continue. */}
                {match.type === "owner" ? (
                    <Button type="button" size="sm" variant="ghost" onClick={onContinue}>
                        Continue anyway
                    </Button>
                ) : null}
            </div>
        </div>
    );
}

export function AddBuyerModal({
    open,
    onOpenChange,
    onCreated,
    buyer = null,
    onUpdated,
    onAttach,
    embedded,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onCreated: (name: string, id?: string) => void;
    buyer?: BuyerRow | null;
    onUpdated?: (name: string) => void;
    /** Edit mode — open the attach-properties sheet for this buyer. */
    onAttach?: () => void;
    embedded?: EmbeddedContactForm;
}) {
    const isEdit = Boolean(buyer);
    const market = useMarket();
    const phoneCountry = clientPhoneCountry(market?.iso2);
    const callingCode = clientCallingCode(phoneCountry);
    const phoneSchema = useMemo(
        () => createBuyerFormSchema(phoneCountry, market?.name),
        [phoneCountry, market?.name],
    );
    const profile = useAppSelector((state) => state.dashboard.profile);
    const locationDefaults = useMemo(() => contactLocationDefaults(profile), [profile]);

    const form = useForm<BuyerFormValues>({
        resolver: zodResolver(phoneSchema),
        defaultValues: valuesFromBuyer(buyer, locationDefaults),
    });
    const values = useWatch({ control: form.control });
    const [busy, setBusy] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoRemoved, setPhotoRemoved] = useState(false);
    const uploadPhoto = useContactPhotoKey();
    const existingPhotoUrl = isEdit && !photoRemoved ? buyer?.avatarUrl : undefined;
    /** `undefined` keeps the saved photo, `null` removes it. */
    const resolveAvatarKey = async (): Promise<string | null | undefined> => {
        if (photo) return uploadPhoto(photo);
        if (photoRemoved && buyer?.avatarUrl) return null;
        return undefined;
    };
    const [formError, setFormError] = useState<string>();
    const [phoneMatch, setPhoneMatch] = useState<{
        id: string;
        name: string;
        type: "buyer" | "owner";
        phone: string;
    } | null>(null);
    const [ignoreDuplicate, setIgnoreDuplicate] = useState(false);
    /** The number belongs to a deleted client; the form asks what to do. */
    const [deletedHolder, setDeletedHolder] = useState<
        (DeletedPhoneHolder & { phone: string; another: boolean }) | null
    >(null);
    const { restore, restoringId, dialog: restoreDialog } = useRestoreContact();

    const isDirty = form.formState.isDirty;
    const hasEdits = isDirty || photo !== null || photoRemoved;
    // A match for a number typed earlier says nothing about this one.
    const duplicate =
        !isEdit && !ignoreDuplicate && phoneMatch?.phone === values.phone ? phoneMatch : null;
    const localityList = useMemo(
        () => parseBuyerLocalities(values.localities ?? ""),
        [values.localities],
    );
    const { selectedCity } = useLocationOptions({
        countryName: values.country,
        stateName: values.state,
        cityName: values.city,
    });

    const isFilled = useContactFormFill({
        open,
        contact: buyer,
        locationDefaults,
        hasEdits,
        fill: () => {
            setPhoto(null);
            setPhotoRemoved(false);
            form.reset(valuesFromBuyer(buyer, locationDefaults));
            setBusy(false);
            setFormError(undefined);
            setPhoneMatch(null);
            setIgnoreDuplicate(false);
            setDeletedHolder(null);
        },
    });

    useEffect(() => {
        if (!open || isEdit || ignoreDuplicate) return;
        const phone = values.phone ?? "";
        if (!phoneCountry || !parseClientMobile(phone, phoneCountry)) return;
        let cancelled = false;
        const timer = window.setTimeout(() => {
            void contactsApi
                .checkDuplicate(clientPhoneForStorage(phone, phoneCountry), phoneCountry)
                .then(
                    (match) => {
                        if (!cancelled) setPhoneMatch(match && { ...match, phone });
                    },
                    // Saving still checks the number.
                    () => undefined,
                );
        }, 350);
        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [ignoreDuplicate, isEdit, open, values.phone, phoneCountry]);

    const onInvalid = () => {
        (
            document.querySelector("[data-contact-create-panel]:not([hidden])") ??
            document.querySelector(".contacts-form-drawer") ??
            document
        )
            .querySelectorAll<HTMLDetailsElement>("details")
            .forEach((section) => {
                section.open = true;
            });
        setFormError(CHECK_FIELDS_ERROR);
    };

    const router = useRouter();

    const showSaveError = (error: unknown, phone: string, another: boolean) => {
        const holder = deletedPhoneHolderFrom(error);
        if (holder) {
            setDeletedHolder({ ...holder, phone, another });
            return;
        }
        setFormError(
            error instanceof Error && error.message
                ? error.message
                : "Couldn’t save this client. Try again.",
        );
    };

    const saveClient = (releaseDeletedPhone: boolean) =>
        form.handleSubmit(async (parsed) => {
            if (duplicate) {
                setFormError(
                    "This mobile number is already saved. Open the existing contact, or use a different number.",
                );
                return;
            }
            setBusy(true);
            setFormError(undefined);
            setDeletedHolder(null);
            try {
                const input = {
                    ...toNewBuyerInput(parsed, phoneCountry!),
                    avatarKey: await resolveAvatarKey(),
                    ...(releaseDeletedPhone ? { releaseDeletedPhone } : {}),
                };
                if (isEdit && buyer) {
                    await contactsApi.saveBuyer(input, buyer.id);
                    onUpdated?.(input.name);
                    toast.message("client-updated", { detail: input.name });
                    onOpenChange(false);
                } else {
                    const savedId = await contactsApi.saveBuyer(input);
                    onCreated(input.name, savedId);
                    toast.message("client-added", {
                        detail: input.name,
                        action: savedId
                            ? {
                                  label: "View client",
                                  onClick: () => router.push(brokerContactHref(savedId, "buyer")),
                              }
                            : undefined,
                    });
                    setPhoto(null);
                    form.reset(emptyValues(locationDefaults));
                    onOpenChange(false);
                }
            } catch (error) {
                showSaveError(error, parsed.phone, false);
            } finally {
                setBusy(false);
            }
        }, onInvalid);

    const saveAndAddAnother = (releaseDeletedPhone: boolean) =>
        form.handleSubmit(async (parsed) => {
            if (duplicate) {
                setFormError(
                    "This mobile number is already saved. Open the existing contact, or use a different number.",
                );
                return;
            }
            setBusy(true);
            setFormError(undefined);
            setDeletedHolder(null);
            try {
                const input = {
                    ...toNewBuyerInput(parsed, phoneCountry!),
                    avatarKey: await resolveAvatarKey(),
                    ...(releaseDeletedPhone ? { releaseDeletedPhone } : {}),
                };
                const savedId = await contactsApi.saveBuyer(input);
                onCreated(input.name, savedId);
                toast.message("client-added", {
                    detail: input.name,
                    action: savedId
                        ? {
                              label: "View client",
                              onClick: () => router.push(brokerContactHref(savedId, "buyer")),
                          }
                        : undefined,
                });
                setPhoto(null);
                form.reset(emptyValues(locationDefaults));
                setPhoneMatch(null);
                setIgnoreDuplicate(false);
            } catch (error) {
                showSaveError(error, parsed.phone, true);
            } finally {
                setBusy(false);
            }
        }, onInvalid);

    return (
        <>
            <ContactFormDrawer
                embedded={embedded}
                loading={!isFilled}
                skeletonVariant="buyer"
                bothBudgets={values.lookingFor === "both"}
                open={open}
                onOpenChange={onOpenChange}
                title={isEdit ? "Edit client" : "Add client"}
                description=""
                isDirty={hasEdits}
                busy={busy}
                primaryLabel={isEdit ? "Save changes" : "Save client"}
                onPrimary={() => void saveClient(false)()}
                onSaveAnother={isEdit ? undefined : () => void saveAndAddAnother(false)()}
                footerError={
                    formError === CHECK_FIELDS_ERROR &&
                    Object.keys(form.formState.errors).length === 0
                        ? undefined
                        : formError
                }
            >
                <div className={FORM_SECTIONS_CLASS}>
                    {duplicate ? (
                        <DuplicateWarning
                            match={duplicate}
                            onContinue={() => setIgnoreDuplicate(true)}
                        />
                    ) : null}
                    {deletedHolder && deletedHolder.phone === values.phone ? (
                        <DeletedPhoneNotice
                            type="buyer"
                            holder={deletedHolder}
                            busy={busy || restoringId != null}
                            isRestoring={restoringId != null}
                            onDifferentPerson={() =>
                                void (
                                    deletedHolder.another
                                        ? saveAndAddAnother(true)
                                        : saveClient(true)
                                )()
                            }
                            onRestore={() => {
                                const contact = deletedHolder.contact;
                                if (!contact) return;
                                void restore({ ...contact, type: "buyer" }, () => {
                                    if (isEdit) onUpdated?.(contact.name);
                                    else onCreated(contact.name, contact.id);
                                    setPhoto(null);
                                    form.reset(emptyValues(locationDefaults));
                                    onOpenChange(false);
                                });
                            }}
                        />
                    ) : null}

                    <WizardSection
                        title="Client details"
                        description="Add their name and the number you can reach them on."
                    >
                        <ContactPhotoField
                            name={values.name ?? ""}
                            file={photo}
                            onChange={setPhoto}
                            existingUrl={existingPhotoUrl}
                            onRemoveExisting={() => setPhotoRemoved(true)}
                            disabled={busy}
                        />
                        <div className="grid grid-cols-1 gap-4 @min-[28rem]/contact-drawer:grid-cols-2">
                            <TextField
                                label="Full name"
                                startIcon={UserRound}
                                required
                                value={values.name ?? ""}
                                onValueChange={(name) =>
                                    form.setValue("name", name, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={form.formState.errors.name?.message}
                                placeholder="e.g. Aarav Shah"
                            />
                            <TextField
                                label="Mobile"
                                startIcon={CallIcon}
                                required
                                inputMode="tel"
                                autoComplete="tel"
                                disabled={!phoneCountry}
                                maxLength={25}
                                value={values.phone ?? ""}
                                onValueChange={(phone) =>
                                    form.setValue(
                                        "phone",
                                        phone.replace(/[^\d+]/g, "").replace(/(?!^)\+/g, ""),
                                        {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        },
                                    )
                                }
                                error={form.formState.errors.phone?.message}
                                placeholder="e.g. 98765 43210"
                                hint={
                                    callingCode
                                        ? `${market?.name} (${callingCode}) mobile number`
                                        : "Loading your account’s country…"
                                }
                            />
                        </div>
                    </WizardSection>

                    <WizardSection
                        title="What are they looking for?"
                        description="Choose whether they want to buy, rent, or consider both."
                    >
                        <Controller
                            control={form.control}
                            name="lookingFor"
                            render={({ field }) => (
                                <ComboboxField
                                    startIcon={Tag}
                                    label="Looking for"
                                    required
                                    error={form.formState.errors.lookingFor?.message}
                                    value={field.value}
                                    onChange={field.onChange}
                                    options={[
                                        {
                                            value: "buy",
                                            label: "Buy",
                                        },
                                        {
                                            value: "rent",
                                            label: "Rent",
                                        },
                                        {
                                            value: "both",
                                            label: "Buy or rent",
                                        },
                                    ]}
                                />
                            )}
                        />
                    </WizardSection>

                    <WizardSection
                        title="Where are they looking?"
                        description="Choose their city, then add the areas they prefer."
                    >
                        <div className="flex flex-col gap-4">
                            <ContactLocationFields
                                country={values.country ?? ""}
                                state={values.state ?? ""}
                                city={values.city ?? ""}
                                countryError={form.formState.errors.country?.message}
                                stateError={form.formState.errors.state?.message}
                                cityError={form.formState.errors.city?.message}
                                onCountryChange={(country) =>
                                    form.setValue("country", country, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                onStateChange={(state) =>
                                    form.setValue("state", state, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                onCityChange={(city) => {
                                    const current = form.getValues("city");
                                    form.setValue("city", city, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    });
                                    if (city.trim().toLowerCase() === current.trim().toLowerCase())
                                        return;
                                    form.setValue("localities", "", { shouldDirty: true });
                                }}
                            />

                            <FormField
                                label="Preferred area"
                                htmlFor="buyer-preferred-area"
                                required
                            >
                                <LocalityCombobox
                                    id="buyer-preferred-area"
                                    multiple
                                    size="md"
                                    className="text-sm"
                                    cityId={selectedCity?.id}
                                    value={localityList}
                                    placeholder="Search an area, e.g. Green Park"
                                    errorText={form.formState.errors.localities?.message}
                                    onValueChange={(next: string[]) =>
                                        form.setValue("localities", next.join(", "), {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                />
                            </FormField>
                        </div>
                    </WizardSection>

                    <WizardSection
                        title="What is their budget?"
                        description="Set a range for buying, monthly rent, or both. These fields are optional."
                    >
                        <div className="flex flex-col gap-4">
                            {values.lookingFor !== "rent" ? (
                                <BudgetRangeField
                                    title="Buy budget"
                                    idPrefix="buyer-sale-budget"
                                    lookingFor="buy"
                                    minInr={values.saleBudgetMin ?? ""}
                                    maxInr={values.saleBudgetMax ?? ""}
                                    onMinChange={(saleBudgetMin) =>
                                        form.setValue("saleBudgetMin", saleBudgetMin, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                    onMaxChange={(saleBudgetMax) =>
                                        form.setValue("saleBudgetMax", saleBudgetMax, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                    minError={form.formState.errors.saleBudgetMin?.message}
                                    maxError={form.formState.errors.saleBudgetMax?.message}
                                />
                            ) : null}
                            {values.lookingFor !== "buy" ? (
                                <BudgetRangeField
                                    title="Rent budget"
                                    idPrefix="buyer-rent-budget"
                                    lookingFor="rent"
                                    minInr={values.rentBudgetMin ?? ""}
                                    maxInr={values.rentBudgetMax ?? ""}
                                    onMinChange={(rentBudgetMin) =>
                                        form.setValue("rentBudgetMin", rentBudgetMin, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                    onMaxChange={(rentBudgetMax) =>
                                        form.setValue("rentBudgetMax", rentBudgetMax, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                    minError={form.formState.errors.rentBudgetMin?.message}
                                    maxError={form.formState.errors.rentBudgetMax?.message}
                                />
                            ) : null}
                        </div>
                    </WizardSection>
                    {isEdit && onAttach ? (
                        <div className="space-y-2">
                            <p className="text-sm font-semibold text-ink">Matched properties</p>
                            <button
                                type="button"
                                onClick={onAttach}
                                className="
                              body-sm flex items-center gap-2 rounded-control border border-dashed
                              border-brand/35 px-4 py-3.5 font-semibold text-brand-text inline-full
                              hover:bg-brand-soft/40
                            "
                            >
                                <Link2 aria-hidden className="block-4 inline-4" />
                                Attach property
                            </button>
                        </div>
                    ) : null}

                    <WizardSection
                        title="Additional details"
                        description="Keep their email, source, and useful notes together."
                    >
                        <div className="flex flex-col gap-4">
                            <TextField
                                label="Email"
                                type="email"
                                value={values.email ?? ""}
                                onValueChange={(email) =>
                                    form.setValue("email", email, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={form.formState.errors.email?.message}
                                placeholder="Optional"
                            />

                            <ComboboxField
                                label="Source"
                                value={values.source ?? "walk_in"}
                                placeholder="Choose a source"
                                emptyText="No source matches"
                                options={PICKABLE_SOURCE_OPTIONS.map((option) => ({
                                    value: option.value,
                                    label: option.label,
                                }))}
                                error={form.formState.errors.source?.message}
                                onChange={(source) =>
                                    form.setValue("source", source as BuyerFormValues["source"], {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                            />

                            <NotesField
                                value={values.note ?? ""}
                                onChange={(note) =>
                                    form.setValue("note", note, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={form.formState.errors.note?.message}
                            />
                        </div>
                    </WizardSection>
                </div>
            </ContactFormDrawer>
            {restoreDialog}
        </>
    );
}
