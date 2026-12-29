"use client";

import {
    type ChangeEvent,
    type FocusEvent,
    type ReactNode,
    useCallback,
    useEffect,
    useMemo,
    useState,
} from "react";
import { Controller, useForm, useWatch } from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { profileApi, type UpdateProfileInput, type UserProfile } from "@/lib/api/profile";
import { profileSummary } from "@/lib/format/broker-page-summary";
import { toE164Phone } from "@/lib/format/phone";
import { clientPhoneCountry, savableMobile } from "@/lib/validation/client-phone";
import {
    BIO_MAX,
    createProfileFormSchema,
    MAX_SERVICE_AREAS,
    parseCommaList,
    type ProfileFormValues,
} from "@/lib/validation/profile";
import { useLocationOptions } from "@/hooks/use-locations";
import { useMarket } from "@/hooks/use-market";
import { useUnsavedChangesGuard } from "@/hooks/use-unsaved-changes-guard";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { CharacterCount } from "@/components/shared/character-count";
import {
    Award,
    BadgeCheck,
    Building2,
    Landmark,
    Link2,
    Map,
    MapPin,
    Receipt,
    Tags,
    UserRound,
} from "@/components/shared/icons";
import { LocalityCombobox } from "@/components/shared/locality-combobox";
import { OptionCombobox } from "@/components/shared/option-combobox";
import { PageHeader } from "@/components/shared/page-header";
import { PhoneInput } from "@/components/shared/phone-input";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

import {
    FEATURE_NOTIFICATION_PREFERENCES,
    FEATURE_PUBLIC_PROFILE_URL,
    FEATURE_RERA_VERIFICATION,
} from "@/config/index";
import { DeleteAccountSection } from "@/features/profile/delete-account-section";
import { NotificationPreferences } from "@/features/profile/notification-preferences";
import { ProfileAccountCard } from "@/features/profile/profile-account-card";
import { ProfileCard } from "@/features/profile/profile-card";
import { ProfilePhotoField } from "@/features/profile/profile-photo-field";
import { ProfileSkeleton } from "@/features/profile/profile-skeleton";
import {
    memberSinceDate,
    ProfileStatStrip,
    ProfileVerificationNote,
} from "@/features/profile/profile-stats";
import { FORM_GRID_CLASS, FORM_STACK_CLASS } from "@/features/properties/property-form/form-fields";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { refreshProfile } from "@/store/slices/auth-slice";
import { setProfile } from "@/store/slices/dashboard-slice";

import skeletonStyles from "@/features/profile/profile-skeleton.module.css";

/** Glass chip on the green hero — experience. */
const HERO_CHIP_CLASS = `
  inline-flex items-center gap-1 rounded-full border border-surface/15 bg-surface/10 px-2.5 py-1
  text-xs font-semibold text-surface
`;

/** Cities of a big state run into the thousands — filter after typing pauses. */
const CITY_SEARCH_DEBOUNCE_MS = 300;

/** Matches property-form TextAreaField — same height language as Input size="lg". */
const PROFILE_TEXTAREA_CLASS = `
  !block field-sizing-fixed resize-y rounded-control border-2 border-border-warm bg-surface
  px-4 py-3 text-[15px]/6 text-ink shadow-xs outline-none !inline-full min-block-28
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
        <div className="flex flex-col gap-2 inline-full min-inline-0">
            <FieldLabel htmlFor="profile-bio">About you</FieldLabel>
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
                className={PROFILE_TEXTAREA_CLASS}
            />
            {errorMessage ? (
                <p id="profile-bio-help" className="body-xs text-danger">
                    {errorMessage}
                </p>
            ) : (
                <CharacterCount
                    id="profile-bio-help"
                    value={value}
                    maxChars={BIO_MAX}
                    className="inline-full"
                />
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
        phone: toE164Phone(profile.phone),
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

    const market = useMarket();
    const phoneCountry = clientPhoneCountry(market?.iso2);
    const savedPhone = toE164Phone(profile?.phone);
    const formSchema = useMemo(
        () => createProfileFormSchema(phoneCountry, market?.name, savedPhone),
        [phoneCountry, market?.name, savedPhone],
    );

    const {
        control,
        handleSubmit,
        reset,
        setValue,
        setFocus,
        formState: { isSubmitting, isDirty },
    } = useForm<ProfileFormValues>({
        resolver: zodResolver(formSchema),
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

    /**
     * Deep link from the dashboard ("Add working areas"): /broker/profile?focus=areas
     * scrolls the field into view and focuses it once the form has rendered. The
     * param is dropped afterwards so a refresh does not jump again.
     */
    const showingForm = !(isLoading && !profile);
    useEffect(() => {
        if (!showingForm) return;
        const params = new URLSearchParams(window.location.search);
        if (params.get("focus") !== "areas") return;
        const frame = requestAnimationFrame(() => {
            setFocus("serviceAreas");
            document
                .getElementById("profile-areas")
                ?.closest("div.flex")
                ?.scrollIntoView({ block: "center", behavior: "smooth" });
            params.delete("focus");
            const query = params.toString();
            window.history.replaceState(
                window.history.state,
                "",
                `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
            );
        });
        return () => cancelAnimationFrame(frame);
    }, [showingForm, setFocus]);

    // Cheap phones switch apps mid-edit. Warn before the tab closes, and ask
    // before any in-app link leaves a dirty form (docs/MESSAGES.md rule 6).
    const leaveGuard = useUnsavedChangesGuard(isDirty && !isSubmitting);

    const countryName = useWatch({ control, name: "country" });
    const stateName = useWatch({ control, name: "state" });
    const cityName = useWatch({ control, name: "city" });
    const {
        stateOptions,
        cityOptions,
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
                    phone: toE164Phone(savableMobile(values.phone, phoneCountry ?? "", savedPhone)),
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
        [dispatch, handleProfileReplaced, profile, reset, phoneCountry, savedPhone],
    );

    if (isLoading && !profile) {
        return <ProfileSkeleton />;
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
            className={`flex flex-col gap-3 overflow-x-clip min-inline-0 sm:gap-4 lg:gap-5 ${skeletonStyles.contentReveal}`}
        >
            <PageHeader
                title="My profile"
                summaryLines={profileSummary(profile, isDirty, isSubmitting)}
                summaryLoading={isLoading && !profile}
                summaryError={loadError ? "Couldn't refresh your profile. Try again." : undefined}
            />

            <div className="grid grid-cols-1 items-start gap-4 min-inline-0 xl:grid-cols-[minmax(0,1fr)_340px]">
                <div className="flex flex-col gap-4 min-inline-0">
                    {submitError ? (
                        <p
                            role="alert"
                            className="body-sm rounded-control border border-danger/30 bg-danger-soft px-4 py-3 font-medium text-danger"
                        >
                            {submitError}
                        </p>
                    ) : null}

                    {profile ? (
                        <>
                            <section
                                aria-label="Your profile"
                                className="
                                  rounded-card border border-brand-ink/20
                                  bg-brand-gradient p-5 text-surface shadow-md min-inline-0
                                  sm:p-6
                                "
                            >
                                <ProfilePhotoField
                                    profile={profile}
                                    isOwner={ownerAccount}
                                    onUploaded={handleProfileReplaced}
                                >
                                    <p className="h3 wrap-break-word text-surface max-inline-full">
                                        {profile.fullName?.trim() || "Add your name"}
                                    </p>
                                    <ul
                                        aria-label="About your account"
                                        className="flex flex-wrap items-center justify-center gap-1.5 sm:justify-start"
                                    >
                                        <li className="rounded-full bg-highlight px-2.5 py-1 text-xs font-semibold text-highlight-ink">
                                            {ownerAccount ? "Owner" : "Broker"}
                                        </li>
                                        {!ownerAccount && profile.broker?.experienceYears ? (
                                            <li className={HERO_CHIP_CLASS}>
                                                <Award
                                                    aria-hidden
                                                    className="block-3.5 inline-3.5"
                                                />
                                                {profile.broker.experienceYears}{" "}
                                                {profile.broker.experienceYears === 1
                                                    ? "year"
                                                    : "years"}{" "}
                                                experience
                                            </li>
                                        ) : null}
                                    </ul>
                                    <p className="body-xs mbs-0.5 text-pretty text-surface/75">
                                        {ownerAccount
                                            ? "Brokers see this photo on your listings."
                                            : "Owners see this photo on your requests."}
                                    </p>
                                    <ProfileVerificationNote profile={profile} />
                                </ProfilePhotoField>
                            </section>
                            <ProfileStatStrip profile={profile} />
                        </>
                    ) : null}

                    <ProfileCard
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

                                <Controller
                                    name="phone"
                                    control={control}
                                    render={({ field, fieldState }) => (
                                        <div className="flex flex-col gap-2 min-inline-0">
                                            <FieldLabel htmlFor="profile-phone">
                                                Mobile number
                                            </FieldLabel>
                                            <PhoneInput
                                                name={field.name}
                                                ref={field.ref}
                                                value={field.value}
                                                onValueChange={field.onChange}
                                                onBlur={field.onBlur}
                                                id="profile-phone"
                                                size="lg"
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
                                    </>
                                ) : (
                                    <>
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
                                                                !isDifferentPlace(next, field.value)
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
                                                        searchDebounceMs={CITY_SEARCH_DEBOUNCE_MS}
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
                                                                !isDifferentPlace(next, field.value)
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
                                            <div className="flex flex-col gap-2 min-inline-0 md:col-span-2">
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
                    </ProfileCard>

                    {ownerAccount ? (
                        <ProfileCard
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
                        </ProfileCard>
                    ) : (
                        <ProfileCard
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
                                                            errorText={fieldState.error?.message}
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
                                                            errorText={fieldState.error?.message}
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
                        </ProfileCard>
                    )}

                    {/* Notification channel toggles temporarily hidden; retain for later. */}
                    {FEATURE_NOTIFICATION_PREFERENCES ? (
                        <NotificationPreferences
                            profile={profile}
                            onSaved={handleProfileReplaced}
                        />
                    ) : null}

                    {/* Phone: pinned above the bottom nav. md+: sticks to the foot of the form column. */}
                    {isDirty ? (
                        <div className="fixed inset-x-0 inset-be-[calc(3.75rem+max(0.5rem,env(safe-area-inset-bottom)))] z-30 flex items-center gap-2 border-bs border-border-warm bg-surface/95 p-3 shadow-md backdrop-blur-sm md:sticky md:inset-x-auto md:inset-be-4 md:rounded-card md:border md:px-4">
                            <p className="body-sm hidden flex-1 font-medium text-ink md:block">
                                You have unsaved changes
                            </p>
                            <Button
                                type="button"
                                variant="ghost"
                                size="lg"
                                disabled={isSubmitting}
                                onClick={() => {
                                    setSubmitError(null);
                                    reset(profile ? toFormValues(profile) : EMPTY_FORM);
                                }}
                            >
                                Discard
                            </Button>
                            <Button
                                type="submit"
                                variant="accent"
                                size="lg"
                                loading={isSubmitting}
                                disabled={!isDirty}
                                className="flex-1 md:flex-none"
                            >
                                {isSubmitting ? "Saving…" : "Save changes"}
                            </Button>
                        </div>
                    ) : null}
                </div>

                <aside
                    className="flex flex-col gap-4 min-inline-0 xl:sticky xl:inset-bs-[calc(var(--portal-sticky-offset)+0.25rem)]"
                    aria-label="Account"
                >
                    {profile ? (
                        <ProfileAccountCard
                            email={profile.email ?? ""}
                            country={countryName}
                            memberSince={memberSinceDate(profile)}
                            supportHref={ownerAccount ? undefined : "/broker/support"}
                        />
                    ) : null}
                    <DeleteAccountSection />
                </aside>
            </div>

            {/* Clearance so the last fields are not buried under the sticky Save. */}
            {isDirty ? <div className="block-16 md:hidden" aria-hidden /> : null}

            <AppModal
                open={leaveGuard.pendingHref !== null}
                // Its own history entry would be popped on close and undo the
                // "Leave without saving" navigation.
                manageBrowserHistory={false}
                onOpenChange={(open) => {
                    if (!open) leaveGuard.cancel();
                }}
                size="sm"
                title="Discard unsaved changes?"
                description="Your profile changes are not saved yet."
                footer={
                    <AppModalFooter
                        className="flex flex-wrap justify-end gap-2"
                        secondaryLabel="Keep editing"
                        secondaryVariant="ghost"
                        onSecondary={leaveGuard.cancel}
                        primaryLabel="Leave without saving"
                        primaryVariant="destructive"
                        onPrimary={() => leaveGuard.confirm()}
                    />
                }
            >
                <p className="body text-ink-muted">
                    Stay to save them, or leave and lose what you changed.
                </p>
            </AppModal>
        </form>
    );
}
