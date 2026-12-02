"use client";

import {
    type ChangeEvent,
    type FocusEvent,
    type ReactNode,
    useCallback,
    useEffect,
    useState,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { profileApi, type UpdateProfileInput, type UserProfile } from "@/lib/api/profile";
import { profileSummary } from "@/lib/format/broker-page-summary";
import { cn } from "@/lib/utils";
import {
    BIO_MAX,
    MAX_SERVICE_AREAS,
    normalizeProfilePhone,
    parseCommaList,
    profileFormSchema,
    type ProfileFormValues,
} from "@/lib/validation/profile";
import { useLocationOptions } from "@/hooks/use-locations";

import toast from "@/components/shared/app-toast";
import { CharacterCount } from "@/components/shared/character-count";
import {
    Award,
    BadgeCheck,
    Building2,
    EmailFieldIcon,
    FileText,
    Globe2,
    Landmark,
    Link2,
    Map,
    MapPin,
    Phone,
    Receipt,
    Tags,
    UserRound,
} from "@/components/shared/icons";
import { LocalityCombobox } from "@/components/shared/locality-combobox";
import { OptionCombobox } from "@/components/shared/option-combobox";
import { PageHeader } from "@/components/shared/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
    FEATURE_NOTIFICATION_PREFERENCES,
    FEATURE_PUBLIC_PROFILE_URL,
    FEATURE_RERA_VERIFICATION,
} from "@/config/index";
import { NotificationPreferences } from "@/features/profile/notification-preferences";
import { ProfilePhotoField } from "@/features/profile/profile-photo-field";
import { ProfileStats } from "@/features/profile/profile-stats";
import {
    FORM_GRID_CLASS,
    FORM_SECTIONS_CLASS,
    FORM_STACK_CLASS,
    WizardSection,
} from "@/features/properties/property-form/form-fields";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { refreshProfile } from "@/store/slices/auth-slice";
import { setProfile } from "@/store/slices/dashboard-slice";

const COUNTRY_LOCKED_HELPER = "Chosen when you registered. Contact support to change this.";

/** Cities of a big state run into the thousands — filter after typing pauses. */
const CITY_SEARCH_DEBOUNCE_MS = 300;

/** Matches property-form TextAreaField — same height language as Input size="lg". */
const PROFILE_TEXTAREA_CLASS = `
  field-sizing-fixed resize-y rounded-control border-2 border-border-warm bg-surface
  px-4 py-3 text-[15px]/6 text-ink shadow-xs outline-none min-block-28
  placeholder:text-ink-subtle
  hover:border-ink-subtle
  focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30
  aria-invalid:border-danger-mid
`;

function BioField({
    value,
    onChange,
    onBlur,
    name,
    placeholder,
    errorMessage,
}: {
    value: string;
    onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
    onBlur: (event: FocusEvent<HTMLTextAreaElement>) => void;
    name: string;
    placeholder: string;
    errorMessage?: string;
}) {
    return (
        <div className="flex flex-col gap-2 min-inline-0">
            <FieldLabel htmlFor="profile-bio">About you</FieldLabel>
            <div className="relative">
                <FileText
                    aria-hidden
                    strokeWidth={1.75}
                    className="
                      pointer-events-none absolute inset-s-3.5 inset-bs-3.5 z-10 text-ink-muted
                      block-4 inline-4
                    "
                />
                <Textarea
                    id="profile-bio"
                    name={name}
                    value={value}
                    onChange={onChange}
                    onBlur={onBlur}
                    rows={4}
                    maxLength={BIO_MAX}
                    placeholder={placeholder}
                    aria-invalid={Boolean(errorMessage) || undefined}
                    aria-describedby="profile-bio-help"
                    className={cn(PROFILE_TEXTAREA_CLASS, "ps-11")}
                />
            </div>
            {errorMessage ? (
                <p id="profile-bio-help" className="body-xs text-danger">
                    {errorMessage}
                </p>
            ) : (
                <CharacterCount id="profile-bio-help" value={value} maxChars={BIO_MAX} />
            )}
        </div>
    );
}

function publicSlugHelper(
    value: string,
    savedSlug: string | null | undefined,
    publicProfileUrl: string | null | undefined,
): string {
    if (value && publicProfileUrl && value === (savedSlug ?? "")) return publicProfileUrl;
    if (!value)
        return "The public address brokers can share. Lowercase letters, numbers and hyphens.";
    return "Lowercase letters, numbers and hyphens.";
}

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
    return (
        <label htmlFor={htmlFor} className="text-sm font-semibold text-ink">
            {children}
        </label>
    );
}

function isOwnerProfile(profile: UserProfile | null): boolean {
    return profile?.profileType === "owner" || profile?.role === "owner";
}

/** "gujarat" and "Gujarat" are the same place — don't wipe the city on a case-only change. */
function isDifferentPlace(next: string, current: string): boolean {
    return next.trim().toLowerCase() !== current.trim().toLowerCase();
}

/** The form's starting values, read off whatever the API returned. */
function toFormValues(profile: UserProfile): ProfileFormValues {
    const owner = isOwnerProfile(profile);

    return {
        fullName: profile.fullName ?? "",
        // Stored E.164, shown as the ten digits an Indian broker recognises.
        phone: normalizeProfilePhone(profile.phone ?? ""),
        city: profile.city ?? "",
        state: profile.state ?? "",
        country: profile.country ?? profile.market?.name ?? "",
        locality: profile.locality?.trim() || profile.owner?.locality?.trim() || "",
        orgName: profile.orgName ?? "",
        bio: owner ? (profile.owner?.bio ?? "") : (profile.broker?.bio ?? ""),
        companyName: profile.owner?.companyName ?? profile.companyName ?? "",
        gstin: profile.owner?.gstin ?? "",
        preferredCities: (profile.owner?.preferredCities ?? []).join(", "),
        preferredLocalities: (profile.owner?.preferredLocalities ?? []).join(", "),
        experienceYears:
            profile.broker?.experienceYears == null ? "" : String(profile.broker.experienceYears),
        licenseNumber: profile.broker?.licenseNumber ?? profile.licenseNumber ?? "",
        reraState: profile.broker?.reraState ?? profile.reraState ?? "",
        publicSlug: owner
            ? (profile.owner?.publicSlug ?? profile.qr?.publicSlug ?? "")
            : (profile.broker?.publicSlug ?? profile.qr?.publicSlug ?? ""),
        serviceAreas: [...(profile.broker?.serviceAreas ?? [])],
        specializations: (profile.broker?.specializations ?? []).join(", "),
    };
}

const EMPTY_FORM: ProfileFormValues = {
    fullName: "",
    phone: "",
    city: "",
    state: "",
    country: "India",
    locality: "",
    orgName: "",
    bio: "",
    companyName: "",
    gstin: "",
    preferredCities: "",
    preferredLocalities: "",
    experienceYears: "",
    licenseNumber: "",
    reraState: "",
    publicSlug: "",
    serviceAreas: [],
    specializations: "",
};

export function ProfilePage() {
    const dispatch = useAppDispatch();
    const storedProfile = useAppSelector((state) => state.dashboard.profile);

    const [profile, setLocalProfile] = useState<UserProfile | null>(storedProfile);
    const [isLoading, setIsLoading] = useState(storedProfile === null);
    const [loadError, setLoadError] = useState<string | null>(null);
    const [submitError, setSubmitError] = useState<string | null>(null);

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        formState: { isSubmitting, isDirty },
    } = useForm<ProfileFormValues>({
        resolver: zodResolver(profileFormSchema),
        // Validation waits for blur — an error on a field nobody has finished
        // typing reads as being told off. docs/MESSAGES.md rule 5.
        mode: "onTouched",
        reValidateMode: "onChange",
        defaultValues: storedProfile ? toFormValues(storedProfile) : EMPTY_FORM,
    });

    /**
     * Always refetch on mount, even when the dashboard already put a profile in
     * the store. That copy can be minutes old, and editing a stale profile is
     * how a field someone changed on another device gets silently overwritten.
     */
    useEffect(() => {
        let cancelled = false;

        void profileApi
            .get()
            .then((next) => {
                if (cancelled) return;
                setLocalProfile(next);
                dispatch(setProfile(next));
                // Only reset the form from the server while the user has not
                // started typing — clobbering their edits mid-sentence is worse
                // than showing a slightly stale field.
                reset(toFormValues(next), { keepDirtyValues: true });
                setLoadError(null);
            })
            .catch(() => {
                if (!cancelled) {
                    setLoadError("Couldn't load your profile. Check your internet and try again.");
                }
            })
            .finally(() => {
                if (!cancelled) setIsLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [dispatch, reset]);

    // Cheap phones switch apps mid-edit. Warn before the tab closes on a dirty form.
    useEffect(() => {
        if (!isDirty) return;

        const onBeforeUnload = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };

        window.addEventListener("beforeunload", onBeforeUnload);
        return () => window.removeEventListener("beforeunload", onBeforeUnload);
    }, [isDirty]);

    const countryName = useWatch({ control, name: "country" });
    const stateName = useWatch({ control, name: "state" });
    const cityName = useWatch({ control, name: "city" });
    const {
        countryOptions,
        stateOptions,
        cityOptions,
        countriesLoading,
        statesLoading,
        citiesLoading,
        selectedCountry,
        selectedState,
        selectedCity,
    } = useLocationOptions({
        countryName,
        stateName,
        cityName,
    });

    const handleProfileReplaced = useCallback(
        (next: UserProfile) => {
            setLocalProfile(next);
            dispatch(setProfile(next));
        },
        [dispatch],
    );

    const onSubmit = useCallback(
        async (values: ProfileFormValues) => {
            setSubmitError(null);
            const owner = isOwnerProfile(profile);

            try {
                const payload: UpdateProfileInput = {
                    fullName: values.fullName.trim(),
                    // Back to E.164 on the way out — the wire format, not the
                    // display one. lib/api is the boundary that converts.
                    phone: `+91${normalizeProfilePhone(values.phone)}`,
                    city: values.city.trim(),
                    state: values.state.trim(),
                    country: values.country.trim(),
                    orgName: values.orgName.trim(),
                    bio: values.bio.trim(),
                };

                if (owner) {
                    payload.companyName = values.companyName.trim();
                    payload.gstin = values.gstin.trim();
                    payload.preferredCities = parseCommaList(values.preferredCities);
                    payload.preferredLocalities = parseCommaList(values.preferredLocalities);
                    // Preserve the saved URL while its field is hidden.
                    if (FEATURE_PUBLIC_PROFILE_URL) {
                        payload.publicSlug = values.publicSlug.trim();
                    }
                } else {
                    payload.experienceYears =
                        values.experienceYears.trim() === ""
                            ? null
                            : Number(values.experienceYears);
                    // Hidden RERA fields must not overwrite stored values on profile save.
                    if (FEATURE_RERA_VERIFICATION) {
                        payload.licenseNumber = values.licenseNumber.trim();
                        payload.reraState = values.reraState.trim();
                    }
                    // Preserve the saved URL while its field is hidden.
                    if (FEATURE_PUBLIC_PROFILE_URL) {
                        payload.publicSlug = values.publicSlug.trim();
                    }
                    payload.serviceAreas = values.serviceAreas
                        .map((area) => area.trim())
                        .filter(Boolean);
                    payload.specializations = parseCommaList(values.specializations);
                }

                const countryChanged =
                    values.country.trim().toLowerCase() !==
                    (profile?.country ?? "").trim().toLowerCase();

                const updated = await profileApi.update(payload);

                handleProfileReplaced(updated);
                // The country decides which listings, brokers and currency the
                // whole portal shows, and lives on the session — re-read it.
                if (countryChanged) {
                    await dispatch(refreshProfile());
                }
                // Reset to what the server stored, not to what was typed, so
                // the form stops being dirty and shows any value the server
                // adjusted on the way in.
                reset(toFormValues(updated));
                toast.message("profile-saved");
            } catch (error) {
                setSubmitError(
                    error instanceof Error && error.message
                        ? error.message
                        : "Couldn't save your profile. Check your internet and try again.",
                );
            }
        },
        [dispatch, handleProfileReplaced, profile, reset],
    );

    if (isLoading && !profile) {
        return <PageHeader title="My profile" summaryLines={[]} summaryLoading />;
    }

    if (loadError && !profile) {
        return (
            <div className="flex flex-col gap-3">
                <PageHeader
                    title="My profile"
                    summaryLines={[]}
                    summaryError="Couldn't load your profile. Try again."
                />
                <p role="alert" className="body text-urgent">
                    {loadError}
                </p>
                <Button
                    variant="secondary"
                    size="sm"
                    className="self-start"
                    onClick={() => window.location.reload()}
                >
                    Try again
                </Button>
            </div>
        );
    }

    const ownerAccount = isOwnerProfile(profile);

    return (
        <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-4 min-inline-0 lg:gap-5"
        >
            <PageHeader
                title="My profile"
                summaryLines={profileSummary(profile, isDirty, isSubmitting)}
                summaryLoading={isLoading && !profile}
                summaryError={loadError ? "Couldn't refresh your profile. Try again." : undefined}
                actionsOnDesktopOnly
                actions={
                    <Button
                        type="submit"
                        variant="accent"
                        size="default"
                        loading={isSubmitting}
                        disabled={!isDirty}
                    >
                        {isSubmitting ? "Saving…" : "Save changes"}
                    </Button>
                }
            />

            {/* Same shell as listing form: elevated panel + sticky summary rail. */}
            <div
                className="
                  grid grid-cols-1 items-start gap-4 min-inline-0
                  xl:grid-cols-[minmax(0,1fr)_320px] xl:gap-4
                "
            >
                <div
                    className="
                      flex flex-col rounded-card border border-border-warm bg-surface p-3
                      shadow-md min-inline-0
                      sm:p-6
                      xl:p-7
                    "
                >
                    {submitError ? (
                        <p
                            role="alert"
                            className="
                              body-sm mbe-5 rounded-control border border-danger/30 bg-danger-soft
                              px-4 py-3 font-medium text-danger
                            "
                        >
                            {submitError}
                        </p>
                    ) : null}

                    <div className={FORM_SECTIONS_CLASS}>
                        <WizardSection
                            title={<>Profile photo</>}
                            description={
                                ownerAccount
                                    ? "Brokers see this on your listings. A clear photo of you builds trust faster than any field below."
                                    : "Owners decide whether to trust you with their property. A clear photo of your face helps more than anything else here."
                            }
                        >
                            <ProfilePhotoField
                                profile={profile}
                                isOwner={ownerAccount}
                                onUploaded={handleProfileReplaced}
                            />
                        </WizardSection>

                        <WizardSection
                            title={<>Your details</>}
                            description={
                                ownerAccount
                                    ? "How brokers reach you about your properties."
                                    : "How owners and clients reach you."
                            }
                        >
                            <div className={FORM_STACK_CLASS}>
                                <div className={FORM_GRID_CLASS}>
                                    <Controller
                                        name="fullName"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <div className="flex flex-col gap-2 min-inline-0">
                                                <FieldLabel htmlFor="profile-name">
                                                    Full name
                                                </FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="profile-name"
                                                    size="lg"
                                                    autoComplete="name"
                                                    startIcon={UserRound}
                                                    errorText={fieldState.error?.message}
                                                />
                                            </div>
                                        )}
                                    />

                                    <div className="flex flex-col gap-2 min-inline-0">
                                        <FieldLabel htmlFor="profile-email">Email</FieldLabel>
                                        <Input
                                            id="profile-email"
                                            size="lg"
                                            value={profile?.email ?? ""}
                                            readOnly
                                            disabled
                                            startIcon={EmailFieldIcon}
                                            helperText="Contact support to change this."
                                        />
                                    </div>

                                    <Controller
                                        name="phone"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <div className="flex flex-col gap-2 min-inline-0">
                                                <FieldLabel htmlFor="profile-phone">
                                                    Mobile number
                                                </FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="profile-phone"
                                                    size="lg"
                                                    type="tel"
                                                    inputMode="numeric"
                                                    autoComplete="tel"
                                                    placeholder="98200 22001"
                                                    startIcon={Phone}
                                                    errorText={fieldState.error?.message}
                                                />
                                            </div>
                                        )}
                                    />

                                    {ownerAccount ? (
                                        <>
                                            <Controller
                                                name="city"
                                                control={control}
                                                render={({ field, fieldState }) => (
                                                    <div className="flex flex-col gap-2 min-inline-0">
                                                        <FieldLabel htmlFor="profile-city">
                                                            City
                                                        </FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="profile-city"
                                                            size="lg"
                                                            autoComplete="address-level2"
                                                            startIcon={MapPin}
                                                            errorText={fieldState.error?.message}
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="country"
                                                control={control}
                                                render={({ field, fieldState }) => (
                                                    <div className="flex flex-col gap-2 min-inline-0">
                                                        <FieldLabel htmlFor="profile-country">
                                                            Country
                                                        </FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="profile-country"
                                                            size="lg"
                                                            autoComplete="country-name"
                                                            startIcon={Globe2}
                                                            readOnly
                                                            disabled
                                                            helperText={COUNTRY_LOCKED_HELPER}
                                                            errorText={fieldState.error?.message}
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </>
                                    ) : (
                                        <>
                                            <Controller
                                                name="country"
                                                control={control}
                                                render={({ field, fieldState }) => (
                                                    <div className="flex flex-col gap-2 min-inline-0">
                                                        <FieldLabel htmlFor="profile-country">
                                                            Country
                                                        </FieldLabel>
                                                        <OptionCombobox
                                                            id="profile-country"
                                                            size="lg"
                                                            value={field.value}
                                                            options={countryOptions}
                                                            placeholder="Choose a country"
                                                            startIcon={Globe2}
                                                            loading={countriesLoading}
                                                            emptyText="No countries match"
                                                            disabled
                                                            helperText={COUNTRY_LOCKED_HELPER}
                                                            errorText={fieldState.error?.message}
                                                            onBlur={field.onBlur}
                                                            onValueChange={(next) => {
                                                                field.onChange(next);
                                                                if (
                                                                    !isDifferentPlace(
                                                                        next,
                                                                        field.value,
                                                                    )
                                                                )
                                                                    return;
                                                                setValue("state", "", {
                                                                    shouldDirty: true,
                                                                });
                                                                setValue("city", "", {
                                                                    shouldDirty: true,
                                                                });
                                                                setValue("serviceAreas", [], {
                                                                    shouldDirty: true,
                                                                });
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="state"
                                                control={control}
                                                render={({ field, fieldState }) => (
                                                    <div className="flex flex-col gap-2 min-inline-0">
                                                        <FieldLabel htmlFor="profile-state">
                                                            State
                                                        </FieldLabel>
                                                        <OptionCombobox
                                                            id="profile-state"
                                                            size="lg"
                                                            mobileDrawer
                                                            mobileLabel="State"
                                                            value={field.value}
                                                            options={stateOptions}
                                                            placeholder={
                                                                selectedCountry
                                                                    ? "Choose a state"
                                                                    : "Choose a country first"
                                                            }
                                                            startIcon={Map}
                                                            loading={statesLoading}
                                                            disabled={!selectedCountry}
                                                            emptyText={
                                                                statesLoading
                                                                    ? "Loading states…"
                                                                    : "No states match"
                                                            }
                                                            errorText={fieldState.error?.message}
                                                            onBlur={field.onBlur}
                                                            onValueChange={(next) => {
                                                                field.onChange(next);
                                                                if (
                                                                    !isDifferentPlace(
                                                                        next,
                                                                        field.value,
                                                                    )
                                                                )
                                                                    return;
                                                                setValue("city", "", {
                                                                    shouldDirty: true,
                                                                });
                                                                setValue("serviceAreas", [], {
                                                                    shouldDirty: true,
                                                                });
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            />

                                            <Controller
                                                name="city"
                                                control={control}
                                                render={({ field, fieldState }) => (
                                                    <div className="flex flex-col gap-2 min-inline-0">
                                                        <FieldLabel htmlFor="profile-city">
                                                            City
                                                        </FieldLabel>
                                                        <OptionCombobox
                                                            id="profile-city"
                                                            size="lg"
                                                            mobileDrawer
                                                            mobileLabel="City"
                                                            value={field.value}
                                                            options={cityOptions}
                                                            searchDebounceMs={
                                                                CITY_SEARCH_DEBOUNCE_MS
                                                            }
                                                            placeholder={
                                                                selectedState
                                                                    ? "Choose a city"
                                                                    : "Choose a state first"
                                                            }
                                                            startIcon={Building2}
                                                            loading={citiesLoading}
                                                            disabled={!selectedState}
                                                            emptyText={
                                                                citiesLoading
                                                                    ? "Loading cities…"
                                                                    : "No cities match"
                                                            }
                                                            errorText={fieldState.error?.message}
                                                            onBlur={field.onBlur}
                                                            onValueChange={(next) => {
                                                                field.onChange(next);
                                                                if (
                                                                    !isDifferentPlace(
                                                                        next,
                                                                        field.value,
                                                                    )
                                                                )
                                                                    return;
                                                                setValue("serviceAreas", [], {
                                                                    shouldDirty: true,
                                                                });
                                                            }}
                                                        />
                                                    </div>
                                                )}
                                            />
                                        </>
                                    )}

                                    {ownerAccount ? null : (
                                        <Controller
                                            name="serviceAreas"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-areas">
                                                        Areas you work
                                                    </FieldLabel>
                                                    <LocalityCombobox
                                                        id="profile-areas"
                                                        inputRef={field.ref}
                                                        mobileTriggerRef={field.ref}
                                                        multiple
                                                        mobileDrawer
                                                        mobileLabel="Areas you work"
                                                        size="lg"
                                                        cityId={selectedCity?.id}
                                                        value={field.value}
                                                        onValueChange={field.onChange}
                                                        onBlur={field.onBlur}
                                                        placeholder="Search a locality, e.g. Green Park"
                                                        errorText={fieldState.error?.message}
                                                        helperText={`Pick up to ${MAX_SERVICE_AREAS} localities in this city.`}
                                                    />
                                                </div>
                                            )}
                                        />
                                    )}

                                    {ownerAccount ? (
                                        <Controller
                                            name="orgName"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-org">
                                                        Organization
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id="profile-org"
                                                        size="lg"
                                                        startIcon={Building2}
                                                        placeholder="Leave blank if you list as an individual"
                                                        errorText={fieldState.error?.message}
                                                    />
                                                </div>
                                            )}
                                        />
                                    ) : null}
                                </div>
                            </div>
                        </WizardSection>

                        {ownerAccount ? (
                            <WizardSection
                                title={<>Your property preferences</>}
                                description="Brokers use this to decide which listings to bring you."
                            >
                                <div className={FORM_STACK_CLASS}>
                                    <div className={FORM_GRID_CLASS}>
                                        <Controller
                                            name="companyName"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-company">
                                                        Company name
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id="profile-company"
                                                        size="lg"
                                                        startIcon={Building2}
                                                        placeholder="e.g. Desai Estates"
                                                        errorText={fieldState.error?.message}
                                                    />
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="gstin"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-gstin">
                                                        GSTIN
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id="profile-gstin"
                                                        size="lg"
                                                        startIcon={Receipt}
                                                        placeholder="22AAAAA0000A1Z5"
                                                        errorText={fieldState.error?.message}
                                                    />
                                                </div>
                                            )}
                                        />
                                    </div>

                                    {/* Public profile URL temporarily hidden; retain this field for later. */}
                                    {FEATURE_PUBLIC_PROFILE_URL ? (
                                        <Controller
                                            name="publicSlug"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-slug">
                                                        Your public page
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id="profile-slug"
                                                        size="lg"
                                                        startIcon={Link2}
                                                        placeholder="desai-estates"
                                                        errorText={fieldState.error?.message}
                                                        helperText={publicSlugHelper(
                                                            field.value,
                                                            profile?.owner?.publicSlug,
                                                            profile?.qr?.publicProfileUrl,
                                                        )}
                                                    />
                                                </div>
                                            )}
                                        />
                                    ) : null}

                                    <Controller
                                        name="preferredCities"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <div className="flex flex-col gap-2 min-inline-0">
                                                <FieldLabel htmlFor="profile-preferred-cities">
                                                    Preferred cities
                                                </FieldLabel>
                                                <Input
                                                    {...field}
                                                    id="profile-preferred-cities"
                                                    size="lg"
                                                    startIcon={MapPin}
                                                    placeholder="e.g. Mumbai, Ahmedabad"
                                                    errorText={fieldState.error?.message}
                                                    helperText="Separate them with commas."
                                                />
                                            </div>
                                        )}
                                    />

                                    <Controller
                                        name="preferredLocalities"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <div className="flex flex-col gap-2 min-inline-0">
                                                <FieldLabel htmlFor="profile-preferred-localities">
                                                    Preferred localities
                                                </FieldLabel>
                                                <LocalityCombobox
                                                    id="profile-preferred-localities"
                                                    multiple
                                                    mobileDrawer
                                                    mobileLabel="Preferred localities"
                                                    size="lg"
                                                    inputRef={field.ref}
                                                    mobileTriggerRef={field.ref}
                                                    value={parseCommaList(field.value)}
                                                    options={(
                                                        profile?.owner?.preferredLocalities ?? []
                                                    ).map((value) => ({ value }))}
                                                    onValueChange={(next: string[]) =>
                                                        field.onChange(next.join(", "))
                                                    }
                                                    onBlur={field.onBlur}
                                                    placeholder="Add a preferred area"
                                                    errorText={fieldState.error?.message}
                                                    helperText="Add areas from any of your preferred cities."
                                                />
                                            </div>
                                        )}
                                    />

                                    <Controller
                                        name="bio"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <BioField
                                                name={field.name}
                                                value={field.value}
                                                onChange={field.onChange}
                                                onBlur={field.onBlur}
                                                placeholder="What kind of properties you look for, and why."
                                                errorMessage={fieldState.error?.message}
                                            />
                                        )}
                                    />
                                </div>
                            </WizardSection>
                        ) : (
                            <WizardSection
                                title={<>Your work</>}
                                description="Owners read this before they accept a request. It's the most important part of your profile."
                            >
                                <div className={FORM_STACK_CLASS}>
                                    <div className={FORM_GRID_CLASS}>
                                        <Controller
                                            name="experienceYears"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-experience">
                                                        Years of experience
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id="profile-experience"
                                                        size="lg"
                                                        startIcon={Award}
                                                        inputMode="numeric"
                                                        placeholder="8"
                                                        errorText={fieldState.error?.message}
                                                    />
                                                </div>
                                            )}
                                        />

                                        <Controller
                                            name="specializations"
                                            control={control}
                                            render={({ field, fieldState }) => (
                                                <div className="flex flex-col gap-2 min-inline-0">
                                                    <FieldLabel htmlFor="profile-specializations">
                                                        What you deal in
                                                    </FieldLabel>
                                                    <Input
                                                        {...field}
                                                        id="profile-specializations"
                                                        size="lg"
                                                        startIcon={Tags}
                                                        placeholder="e.g. Residential, commercial"
                                                        errorText={fieldState.error?.message}
                                                        helperText="Separate them with commas."
                                                    />
                                                </div>
                                            )}
                                        />

                                        {/* RERA verification temporarily hidden; retain UI for later. */}
                                        {FEATURE_RERA_VERIFICATION && (
                                            <>
                                                <Controller
                                                    name="licenseNumber"
                                                    control={control}
                                                    render={({ field, fieldState }) => (
                                                        <div className="flex flex-col gap-2 min-inline-0">
                                                            <FieldLabel htmlFor="profile-rera">
                                                                RERA number
                                                            </FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id="profile-rera"
                                                                size="lg"
                                                                startIcon={BadgeCheck}
                                                                placeholder="A52100012345"
                                                                errorText={
                                                                    fieldState.error?.message
                                                                }
                                                                helperText="Verified brokers get a badge owners can see."
                                                            />
                                                        </div>
                                                    )}
                                                />

                                                <Controller
                                                    name="reraState"
                                                    control={control}
                                                    render={({ field, fieldState }) => (
                                                        <div className="flex flex-col gap-2 min-inline-0">
                                                            <FieldLabel htmlFor="profile-rera-state">
                                                                RERA state
                                                            </FieldLabel>
                                                            <Input
                                                                {...field}
                                                                id="profile-rera-state"
                                                                size="lg"
                                                                startIcon={Landmark}
                                                                placeholder="e.g. Gujarat"
                                                                errorText={
                                                                    fieldState.error?.message
                                                                }
                                                            />
                                                        </div>
                                                    )}
                                                />
                                            </>
                                        )}
                                        {/* Public profile URL temporarily hidden; retain this field for later. */}
                                        {FEATURE_PUBLIC_PROFILE_URL ? (
                                            <Controller
                                                name="publicSlug"
                                                control={control}
                                                render={({ field, fieldState }) => (
                                                    <div className="flex flex-col gap-2 min-inline-0">
                                                        <FieldLabel htmlFor="profile-slug">
                                                            Your public page
                                                        </FieldLabel>
                                                        <Input
                                                            {...field}
                                                            id="profile-slug"
                                                            size="lg"
                                                            startIcon={Link2}
                                                            placeholder="rajesh-patel"
                                                            errorText={fieldState.error?.message}
                                                            helperText="Public profile links aren't available yet."
                                                        />
                                                    </div>
                                                )}
                                            />
                                        ) : null}
                                    </div>

                                    <Controller
                                        name="bio"
                                        control={control}
                                        render={({ field, fieldState }) => (
                                            <BioField
                                                name={field.name}
                                                value={field.value}
                                                onChange={field.onChange}
                                                onBlur={field.onBlur}
                                                placeholder="Two lines on what you know that other brokers don't."
                                                errorMessage={fieldState.error?.message}
                                            />
                                        )}
                                    />
                                </div>
                            </WizardSection>
                        )}

                        {/* Notification channel toggles temporarily hidden; retain for later. */}
                        {FEATURE_NOTIFICATION_PREFERENCES ? (
                            <NotificationPreferences
                                profile={profile}
                                onSaved={handleProfileReplaced}
                            />
                        ) : null}
                    </div>
                </div>

                <aside
                    className="
                      min-inline-0 xl:sticky
                      xl:inset-bs-[calc(var(--portal-sticky-offset)+0.25rem)]
                    "
                >
                    <ProfileStats profile={profile} layout="stack" />
                </aside>
            </div>

            {/* Sits above the portal bottom nav. lg uses the header Save. */}
            {isDirty ? (
                <div
                    className="
                      fixed inset-x-0 inset-be-[calc(4.75rem+env(safe-area-inset-bottom))] z-30
                      border-bs border-border-warm bg-surface/95 p-3 shadow-md backdrop-blur-sm
                      md:hidden
                    "
                >
                    <Button
                        type="submit"
                        variant="accent"
                        size="lg"
                        loading={isSubmitting}
                        disabled={!isDirty}
                        className="inline-full"
                    >
                        {isSubmitting ? "Saving…" : "Save changes"}
                    </Button>
                </div>
            ) : null}

            {/* Clearance so the last fields are not buried under the sticky Save. */}
            {isDirty ? <div className="block-16 md:hidden" aria-hidden /> : null}
        </form>
    );
}
