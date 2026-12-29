"use client";

import { useMemo, useState } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { canEditExclusiveOwners, exclusiveOwnersApi } from "@/lib/api/exclusive-owners";
import { type DeletedPhoneHolder, deletedPhoneHolderFrom } from "@/lib/contacts/contact-conflict";
import { toE164Phone } from "@/lib/format/phone";
import { clientPhoneCountry, savableMobile } from "@/lib/validation/client-phone";
import {
    createExclusiveOwnerFormSchema,
    type ExclusiveOwnerFormValues,
} from "@/lib/validation/exclusive-owner";
import { useLocationOptions } from "@/hooks/use-locations";
import { useMarket } from "@/hooks/use-market";

import { UserRound } from "@/components/shared/icons";
import { LocalityCombobox } from "@/components/shared/locality-combobox";

import { FEATURE_RERA_VERIFICATION } from "@/config/index";
import { PICKABLE_SOURCE_OPTIONS } from "@/features/contacts/buyer-options";
import {
    CHECK_FIELDS_ERROR,
    ComboboxField,
    ContactFormDrawer,
    type EmbeddedContactForm,
    FormField,
    NotesField,
    PhoneField,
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
import type { OwnerRow } from "@/features/contacts/types";
import { useContactFormFill } from "@/features/contacts/use-contact-form-fill";
import { useContactPhotoKey } from "@/features/contacts/use-contact-photo-key";
import {
    FORM_SECTIONS_CLASS,
    WizardSection,
} from "@/features/properties/property-form/form-fields";
import { useAppSelector } from "@/store/hooks";

const OWNER_TYPE_OPTIONS = [
    { value: "individual", label: "Individual", description: "Private person" },
    { value: "builder", label: "Builder", description: "Project developer" },
    { value: "company", label: "Company", description: "Business owner" },
] as const;

function emptyValues(location = contactLocationDefaults()): ExclusiveOwnerFormValues {
    return {
        fullName: "",
        phone: "",
        email: "",
        ownerType: "individual",
        society: "",
        area: "",
        country: location.country,
        state: location.state,
        city: location.city,
        pincode: "",
        fullAddress: "",
        reraNumber: "",
        source: "",
        notes: "",
    };
}

function valuesFromOwner(
    owner: OwnerRow | null,
    location = contactLocationDefaults(),
): ExclusiveOwnerFormValues {
    if (!owner) return emptyValues(location);
    const details = owner.details;
    return {
        fullName: owner.name,
        phone: toE164Phone(owner.phoneDigits),
        email: details?.email ?? "",
        ownerType:
            details?.ownerType === "builder" || details?.ownerType === "company"
                ? details.ownerType
                : "individual",
        society: details?.societyName ?? "",
        area: details?.locality ?? owner.localities[0] ?? "",
        ...contactLocationValues(details ?? {}, location),
        pincode: details?.pincode ?? "",
        fullAddress: details?.fullAddress ?? details?.address ?? "",
        reraNumber: details?.reraNumber ?? "",
        source:
            details?.source === "referral" ||
            details?.source === "walk_in" ||
            details?.source === "portal" ||
            details?.source === "social" ||
            details?.source === "repeat" ||
            details?.source === "other"
                ? details.source
                : "",
        notes: owner.notes ?? details?.notes ?? "",
    };
}

/** `restored`: they typed a deleted owner's number and brought that owner back. */
export type OwnerSavedMode = "created" | "updated" | "restored";

export function AddOwnerModal({
    open,
    onOpenChange,
    onSaved,
    owner = null,
    embedded,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onSaved: (name: string, mode: OwnerSavedMode, id?: string) => void;
    owner?: OwnerRow | null;
    embedded?: EmbeddedContactForm;
}) {
    const isEdit = Boolean(owner);
    const profile = useAppSelector((state) => state.dashboard.profile);
    const locationDefaults = useMemo(() => contactLocationDefaults(profile), [profile]);
    const [busy, setBusy] = useState(false);
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoRemoved, setPhotoRemoved] = useState(false);
    const uploadPhoto = useContactPhotoKey();
    const existingPhotoUrl = isEdit && !photoRemoved ? owner?.avatarUrl : undefined;
    /** `undefined` keeps the saved photo, `null` removes it. */
    const resolveAvatarKey = async (): Promise<string | null | undefined> => {
        if (photo) return uploadPhoto(photo);
        if (photoRemoved && owner?.avatarUrl) return null;
        return undefined;
    };
    const [submitError, setSubmitError] = useState("");
    /** The number belongs to a deleted owner; the form asks what to do. */
    const [deletedHolder, setDeletedHolder] = useState<
        (DeletedPhoneHolder & { phone: string; another: boolean }) | null
    >(null);
    const { restore, restoringId, dialog: restoreDialog } = useRestoreContact();

    const market = useMarket();
    const phoneCountry = clientPhoneCountry(market?.iso2);
    const savedPhone = toE164Phone(owner?.phoneDigits);
    const phoneSchema = useMemo(
        () => createExclusiveOwnerFormSchema(phoneCountry, market?.name, savedPhone),
        [phoneCountry, market?.name, savedPhone],
    );
    /** Reached only after the form accepted the number, so the country is known. */
    const phoneToSave = (phone: string) => savableMobile(phone, phoneCountry ?? "", savedPhone);

    const form = useForm<ExclusiveOwnerFormValues>({
        resolver: zodResolver(phoneSchema),
        defaultValues: emptyValues(locationDefaults),
        mode: "onSubmit",
    });

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        formState: { errors, isDirty },
    } = form;

    const values = useWatch({ control });
    const { selectedCity } = useLocationOptions({
        countryName: values.country,
        stateName: values.state,
        cityName: values.city,
    });

    const hasEdits = isDirty || photo !== null || photoRemoved;
    const isFilled = useContactFormFill({
        open,
        contact: owner,
        locationDefaults,
        hasEdits,
        fill: () => {
            setPhoto(null);
            setPhotoRemoved(false);
            reset(valuesFromOwner(owner, locationDefaults));
            setSubmitError("");
            setDeletedHolder(null);
            setBusy(false);
        },
    });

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
        setSubmitError(CHECK_FIELDS_ERROR);
    };

    const showSaveError = (error: unknown, phone: string, another: boolean) => {
        const holder = deletedPhoneHolderFrom(error);
        if (holder) {
            setDeletedHolder({ ...holder, phone, another });
            return;
        }
        setSubmitError(
            error instanceof Error && error.message
                ? error.message
                : "Couldn’t save this owner. Try again.",
        );
    };

    const createOwner = async (parsed: ExclusiveOwnerFormValues, releaseDeletedPhone: boolean) => {
        const avatarKey = await resolveAvatarKey();
        const saved = await exclusiveOwnersApi.create({
            ...parsed,
            phone: phoneToSave(parsed.phone),
            avatarKey,
            ...(releaseDeletedPhone ? { releaseDeletedPhone } : {}),
        });
        onSaved(saved.fullName, "created", saved.id);
        return saved;
    };

    const saveOwner = (releaseDeletedPhone: boolean) =>
        handleSubmit(async (parsed) => {
            if (isEdit && !canEditExclusiveOwners()) {
                setSubmitError("You can’t edit owners yet. Their details haven’t changed.");
                return;
            }
            setBusy(true);
            setSubmitError("");
            setDeletedHolder(null);
            try {
                if (owner) {
                    const saved = await exclusiveOwnersApi.update(owner.id, {
                        ...parsed,
                        phone: phoneToSave(parsed.phone),
                        avatarKey: await resolveAvatarKey(),
                        ...(releaseDeletedPhone ? { releaseDeletedPhone } : {}),
                    });
                    onSaved(saved.fullName, "updated", saved.id);
                } else {
                    await createOwner(parsed, releaseDeletedPhone);
                }
                setPhoto(null);
                reset(emptyValues(locationDefaults));
                onOpenChange(false);
            } catch (error) {
                showSaveError(error, parsed.phone, false);
            } finally {
                setBusy(false);
            }
        }, onInvalid);

    const saveAndAddAnother = (releaseDeletedPhone: boolean) =>
        handleSubmit(async (parsed) => {
            if (isEdit) return;
            setBusy(true);
            setSubmitError("");
            setDeletedHolder(null);
            try {
                await createOwner(parsed, releaseDeletedPhone);
                setPhoto(null);
                reset(emptyValues(locationDefaults));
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
                skeletonVariant="owner"
                open={open}
                onOpenChange={onOpenChange}
                title={isEdit ? "Edit owner" : "Add owner"}
                description=""
                isDirty={hasEdits}
                busy={busy}
                primaryLabel={isEdit ? "Save changes" : "Save owner"}
                onPrimary={() => void saveOwner(false)()}
                onSaveAnother={isEdit ? undefined : () => void saveAndAddAnother(false)()}
                footerError={
                    submitError === CHECK_FIELDS_ERROR && Object.keys(errors).length === 0
                        ? undefined
                        : submitError || undefined
                }
            >
                <div className={FORM_SECTIONS_CLASS}>
                    {deletedHolder && deletedHolder.phone === values.phone ? (
                        <DeletedPhoneNotice
                            type="owner"
                            holder={deletedHolder}
                            busy={busy || restoringId != null}
                            isRestoring={restoringId != null}
                            onDifferentPerson={() =>
                                void (
                                    deletedHolder.another
                                        ? saveAndAddAnother(true)
                                        : saveOwner(true)
                                )()
                            }
                            onRestore={() => {
                                const contact = deletedHolder.contact;
                                if (!contact) return;
                                void restore({ ...contact, type: "owner" }, () => {
                                    onSaved(contact.name, "restored", contact.id);
                                    setPhoto(null);
                                    reset(emptyValues(locationDefaults));
                                    onOpenChange(false);
                                });
                            }}
                        />
                    ) : null}
                    <WizardSection
                        title="Owner details"
                        description="Add their name and the number you can reach them on."
                    >
                        <ContactPhotoField
                            name={values.fullName ?? ""}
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
                                value={values.fullName ?? ""}
                                onValueChange={(fullName) =>
                                    setValue("fullName", fullName, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={errors.fullName?.message}
                                placeholder="e.g. Ramesh Patel"
                            />
                            <PhoneField
                                label="Mobile"
                                required
                                value={values.phone ?? ""}
                                onValueChange={(phone) =>
                                    setValue("phone", phone, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={errors.phone?.message}
                            />
                        </div>
                    </WizardSection>

                    <WizardSection
                        title="What kind of owner?"
                        description="Choose whether they’re an individual, builder, or company."
                    >
                        <Controller
                            control={control}
                            name="ownerType"
                            render={({ field }) => (
                                <ComboboxField
                                    label="Owner type"
                                    startIcon={UserRound}
                                    required
                                    value={field.value}
                                    onChange={field.onChange}
                                    options={[...OWNER_TYPE_OPTIONS]}
                                    error={errors.ownerType?.message}
                                />
                            )}
                        />
                    </WizardSection>

                    <WizardSection
                        title="Where is the owner based?"
                        description="Choose their city, then add their area."
                    >
                        <div className="flex flex-col gap-4">
                            <ContactLocationFields
                                country={values.country ?? ""}
                                state={values.state ?? ""}
                                city={values.city ?? ""}
                                countryError={errors.country?.message}
                                stateError={errors.state?.message}
                                cityError={errors.city?.message}
                                onCountryChange={(country) =>
                                    setValue("country", country, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                onStateChange={(state) =>
                                    setValue("state", state, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                onCityChange={(city) => {
                                    const current = form.getValues("city");
                                    setValue("city", city, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    });
                                    if (city.trim().toLowerCase() === current.trim().toLowerCase())
                                        return;
                                    setValue("area", "", { shouldDirty: true });
                                }}
                            >
                                <FormField label="Area" htmlFor="owner-area">
                                    <LocalityCombobox
                                        id="owner-area"
                                        size="md"
                                        className="text-sm"
                                        cityId={selectedCity?.id}
                                        value={values.area ?? ""}
                                        placeholder="Search an area, e.g. Green Park"
                                        errorText={errors.area?.message}
                                        onValueChange={(area: string) =>
                                            setValue("area", area, {
                                                shouldDirty: true,
                                                shouldValidate: true,
                                            })
                                        }
                                    />
                                </FormField>
                            </ContactLocationFields>
                        </div>
                    </WizardSection>

                    <WizardSection
                        title="Additional details"
                        description="Keep their email, address, source, and useful notes together."
                    >
                        <div className="flex flex-col gap-4">
                            <TextField
                                label="Email"
                                type="email"
                                value={values.email ?? ""}
                                onValueChange={(email) =>
                                    setValue("email", email, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={errors.email?.message}
                                placeholder="Optional"
                            />

                            <TextField
                                label="Full address"
                                value={values.fullAddress ?? ""}
                                onValueChange={(fullAddress) =>
                                    setValue("fullAddress", fullAddress, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={errors.fullAddress?.message}
                                placeholder="e.g. Flat 302, Shanti Tower, near City Mall"
                            />

                            {/* RERA verification temporarily hidden; retain UI for later. */}
                            {FEATURE_RERA_VERIFICATION && (
                                <TextField
                                    label="RERA number"
                                    value={values.reraNumber ?? ""}
                                    onValueChange={(reraNumber) =>
                                        setValue("reraNumber", reraNumber, {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        })
                                    }
                                    error={errors.reraNumber?.message}
                                    placeholder="Optional"
                                />
                            )}

                            <ComboboxField
                                label="Source"
                                value={values.source ?? ""}
                                placeholder="Choose a source"
                                emptyText="No source matches"
                                options={PICKABLE_SOURCE_OPTIONS.map((option) => ({
                                    value: option.value,
                                    label: option.label,
                                }))}
                                error={errors.source?.message}
                                onChange={(source) =>
                                    setValue(
                                        "source",
                                        source as ExclusiveOwnerFormValues["source"],
                                        {
                                            shouldDirty: true,
                                            shouldValidate: true,
                                        },
                                    )
                                }
                            />

                            <NotesField
                                value={values.notes ?? ""}
                                onChange={(notes) =>
                                    setValue("notes", notes, {
                                        shouldDirty: true,
                                        shouldValidate: true,
                                    })
                                }
                                error={errors.notes?.message}
                            />
                        </div>
                    </WizardSection>
                </div>
            </ContactFormDrawer>
            {restoreDialog}
        </>
    );
}
