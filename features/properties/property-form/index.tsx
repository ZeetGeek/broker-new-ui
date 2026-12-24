"use client";
import {
    type FormEvent,
    type MutableRefObject,
    type ReactNode,
    type RefObject,
    useCallback,
    useEffect,
    useId,
    useImperativeHandle,
    useMemo,
    useRef,
    useState,
} from "react";
import { type FieldPath, FormProvider, useForm, useWatch } from "react-hook-form";

import { ApiError } from "@/lib/api/client";
import { clientsApi } from "@/lib/api/clients";
import { myListingsApi } from "@/lib/api/my-listings";
import { getStoredUser } from "@/lib/auth/session";
import { buildBasicsSuggestedTitle } from "@/lib/format/property-title";
import { type ListingScoreTask, useListingScore } from "@/lib/hooks/use-listing-score";
import { useRouter } from "@/lib/navigation";
import {
    loadPropertyDraft,
    type PendingBuyerAttachment,
    propertyDraftKey,
    removePropertyDraft,
    savePropertyDraft,
    type StoredPropertyDraft,
} from "@/lib/properties/form-draft-storage";
import { isUsablePropertyPhoto, MAX_PROPERTY_PHOTOS } from "@/lib/properties/form-media";
import {
    propertyDraftValidationIssues,
    propertyPublishAttachmentIssues,
    QUICK_ADD_VALIDATION_FIELDS,
    quickAddValidationIssues,
} from "@/lib/properties/form-validation";
import { buildFullAddress, resolveFullAddress } from "@/lib/properties/full-address";
import { scrollPropertyFormField } from "@/lib/properties/scroll-form-field";
import { unsupportedPropertyClears } from "@/lib/properties/unsupported-property-clears";
import { BROKER_YOUR_LISTINGS_HREF, brokerPropertyDetailHref } from "@/lib/routes/broker";
import { OWNER_PROPERTIES_HREF, ownerPropertyDetailHref } from "@/lib/routes/owner";
import {
    DEFAULT_PROPERTY_DRAFT,
    fieldRuleSchemas,
    ownerCommissionIssues,
    type PropertyDraftValues,
    STEP_ROOT_FIELDS,
    stepSchemas,
} from "@/lib/schemas/property";
import { getShortcut, shortcutMatchesEvent } from "@/lib/shortcuts";
import { cn } from "@/lib/utils";
import {
    isStepVisible as ruleStepIsVisible,
    isVisible as ruleFieldIsVisible,
    stripHidden,
} from "@/lib/visibility/rules";
import { FieldRulesProvider } from "@/lib/visibility/use-field-rules";

import { AppModal } from "@/components/shared/app-modal";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import { AppModalHeader } from "@/components/shared/app-modal-header";
import toast from "@/components/shared/app-toast";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { ArrowLeft, ArrowRight, Check, ChevronDown, RotateCcw } from "@/components/shared/icons";
import { ShortcutTooltip } from "@/components/shared/shortcut-tooltip";
import { Skeleton } from "@/components/shared/skeleton";
import { SlidingTabs } from "@/components/shared/sliding-tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Progress, ProgressLabel } from "@/components/ui/progress";

import { FORM_STEPS, PROPERTY_TYPES, type PropertyFormStep, toLabel } from "@/constants/property";
import { ListingScoreCard } from "@/features/properties/property-form/listing-score-card";
import { LiveSummaryPanel } from "@/features/properties/property-form/live-summary-panel";
import { MobileFormHeader } from "@/features/properties/property-form/mobile-form-header";
import { MobileFormStepper } from "@/features/properties/property-form/mobile-form-stepper";
import { PropertyFormSkeleton } from "@/features/properties/property-form/property-form-skeleton";
import { QuickAdd } from "@/features/properties/property-form/quick-add";
import { StepNav } from "@/features/properties/property-form/step-nav";
import { StepArea } from "@/features/properties/property-form/steps/step-area";
import { StepBasics } from "@/features/properties/property-form/steps/step-basics";
import { StepCommission } from "@/features/properties/property-form/steps/step-commission";
import { StepDetails } from "@/features/properties/property-form/steps/step-details";
import { StepFurnishing } from "@/features/properties/property-form/steps/step-furnishing";
import { StepLocation } from "@/features/properties/property-form/steps/step-location";
import { StepMedia } from "@/features/properties/property-form/steps/step-media";
import { StepPricing } from "@/features/properties/property-form/steps/step-pricing";
import { StepPublish } from "@/features/properties/property-form/steps/step-publish";
import type {
    CreateMyListingInput,
    MyListingItem,
    MyListingPropertyType,
    MyListingStatus,
} from "@/features/properties/your-listings/types";

import { propertyFormModalLayout } from "./property-form-modal-layout";

import styles from "./property-form.module.css";

// v2: nearbyPlaces changed from {id,type,name,distanceKm}[] to a plain string[] of place types.
// v3: area units went international; bigha/guntha/kanal/marla/cent/ground no longer exist.
// v4: commission is owner-paid only; paidBy/mode are now fixed literals.
// v5: construction stage/progress/slabs and the RERA + handover dates were removed.
// v6: the availability block (visit days, times, key holder, caretaker) was removed.
const LOCAL_DRAFT_VERSION = 9;

/** Map old 10-step draft UI ids onto the merged 5-step wizard. */
const LEGACY_STEP_MAP: Record<string, PropertyFormStep> = {
    basics: "basics",
    location: "basics",
    details: "details",
    area: "details",
    pricing: "pricing",
    commission: "pricing",
    furnishing: "furnishing",
    highlights: "furnishing",
    media: "media",
    publish: "media",
};

function resolveDraftStep(step: string | undefined): PropertyFormStep | null {
    if (!step) return null;
    return (
        LEGACY_STEP_MAP[step] ??
        (FORM_STEPS.some((item) => item.id === step) ? (step as PropertyFormStep) : null)
    );
}

export type PropertyFormProps = {
    mode: "create" | "edit";
    /** Marketplace are the owner's own. Broker listings can attach a contact owner and buyers. */
    portal?: "broker" | "owner";
    propertyId?: string;
    initialListing?: MyListingItem | null;
    onCancel?: () => void;
    variant?: "dialog" | "page";
    className?: string;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    onSaved?: (listing: MyListingItem) => void;
    /** The parent owns the dialog and calls this handler to honor the form's close guard. */
    modalCloseRequest?: RefObject<(() => Promise<void>) | null>;
};

export function PropertyForm({
    mode,
    portal = "broker",
    propertyId,
    initialListing,
    onCancel,
    variant = "page",
    className,
    open = false,
    onOpenChange,
    onSaved,
    modalCloseRequest,
}: PropertyFormProps) {
    const router = useRouter();
    const saveToastId = useId();
    const saveToastState = useRef<"loading" | "error" | null>(null);
    const retrySave = useRef<((intent: "draft" | "publish", attachments: boolean) => void) | null>(
        null,
    );
    const formRef = useRef<HTMLFormElement>(null);
    const closeDraftSaved = useRef(false);
    const isDialog = variant === "dialog";
    const formIsActive = !isDialog || open;
    useEffect(() => {
        retrySave.current = (intent, attachments) => {
            if (attachments) void retryBuyerAttachments();
            else void persistProperty(intent);
        };
    });
    useEffect(() => {
        if (!formIsActive) return;
        return () => {
            if (saveToastState.current) toast.dismiss(saveToastId);
            toast.dismiss(`${saveToastId}-validation`);
        };
    }, [formIsActive, saveToastId]);
    const [step, setStep] = useState<PropertyFormStep>("basics");
    const [highestUnlocked, setHighestUnlocked] = useState(
        mode === "edit" ? FORM_STEPS.length - 1 : 0,
    );
    const [completedSteps, setCompletedSteps] = useState<Set<PropertyFormStep>>(new Set());
    const [entryMode, setEntryMode] = useState<"full" | "quick">("full");
    const [savedAt, setSavedAt] = useState<Date | null>(null);
    const [draftSavePending, setDraftSavePending] = useState(false);
    const [formBanner, setFormBanner] = useState<ReactNode>(null);
    const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
    const [mobileScoreOpen, setMobileScoreOpen] = useState(false);
    const [saving, setSaving] = useState(false);
    const [savingIntent, setSavingIntent] = useState<"draft" | "publish" | null>(null);
    const [restoringDraft, setRestoringDraft] = useState(true);
    const [storageError, setStorageError] = useState<string | null>(null);
    const [attachmentRetry, setAttachmentRetry] = useState<PendingBuyerAttachment | null>(null);
    const [confirmation, setConfirmation] = useState<{
        action: "fresh" | "close";
        description: string;
    } | null>(null);
    const pendingAttachmentRef = useRef<PendingBuyerAttachment | null>(null);
    const photoFilesRef = useRef<Map<string, File>>(new Map());
    const autosaveReadyRef = useRef(false);
    const recoveryRef = useRef<Promise<StoredPropertyDraft | null> | null>(null);
    const persistInFlightRef = useRef(false);
    const pendingFocusPathRef = useRef<string | null>(null);
    const accountId = getStoredUser()?.id ?? "device";
    const localStorageKey = propertyDraftKey(accountId, portal, propertyId);
    const extraStorageKey = propertyDraftKey(accountId, portal, propertyId, "extra");
    // Only a new listing keeps a draft on this device. An edit starts from the
    // saved listing every time, and its changes are kept only by saving.
    const keepsLocalDraft = mode === "create";
    const savedListingStatus: MyListingStatus | "sold" =
        mode === "edit" && initialListing
            ? initialListing.isSold
                ? "sold"
                : initialListing.status
            : "draft";

    // Brokers say "listing" everywhere (Quick add, My listings); owners add a property.
    const formTitle =
        mode === "edit" ? "Edit property" : portal === "owner" ? "Add property" : "Add listing";

    const defaultValues = useMemo(
        () => (initialListing ? listingToDraft(initialListing, portal) : cloneDefaultDraft(portal)),
        [initialListing, portal],
    );
    const methods = useForm<PropertyDraftValues>({
        defaultValues,
        mode: "onTouched",
        shouldUnregister: false,
    });
    const { isDirty } = methods.formState;
    const values = useWatch({ control: methods.control }) as PropertyDraftValues;
    // "Some details need changes" stayed up after every field was fixed.
    const hasFieldErrors = Object.keys(methods.formState.errors).length > 0;
    useEffect(() => {
        if (!hasFieldErrors) toast.dismiss(`${saveToastId}-validation`);
    }, [hasFieldErrors, saveToastId]);

    const draftUiState = useMemo(
        () => ({
            step,
            highestUnlocked,
            entryMode,
            completedSteps: Array.from(completedSteps),
        }),
        [completedSteps, entryMode, highestUnlocked, step],
    );

    const writeLocalDraft = useCallback(
        async (nextValues: PropertyDraftValues, ui = draftUiState) => {
            if (!keepsLocalDraft) return;
            await savePropertyDraft(
                localStorageKey,
                {
                    savedAt: new Date().toISOString(),
                    values: nextValues,
                    ui,
                    pendingAttachment: pendingAttachmentRef.current,
                },
                photoFilesRef.current,
            );
        },
        [draftUiState, keepsLocalDraft, localStorageKey],
    );
    const activeSteps = useMemo(
        () => FORM_STEPS.filter((item) => ruleStepIsVisible(item.id, values)),
        [values],
    );
    // Restored drafts or a property-type change can leave the current step hidden.
    if (!activeSteps.some((item) => item.id === step)) {
        const originalIndex = FORM_STEPS.findIndex((item) => item.id === step);
        const nextVisible = activeSteps.find(
            (item) => FORM_STEPS.findIndex((candidate) => candidate.id === item.id) > originalIndex,
        );
        setStep(nextVisible?.id ?? activeSteps[0]!.id);
    }
    const stepIndex = activeSteps.findIndex((item) => item.id === step);
    const isLastStep = stepIndex === activeSteps.length - 1;

    const listingScore = useListingScore(values);
    useEffect(() => {
        if (values.publish.listingScore !== listingScore.score) {
            methods.setValue("publish.listingScore", listingScore.score, { shouldDirty: false });
        }
    }, [listingScore.score, methods, values.publish.listingScore]);

    useEffect(() => {
        if (!formIsActive) return;
        let cancelled = false;
        // An edit draft left on this device by an older version is dropped, not restored.
        recoveryRef.current ??= keepsLocalDraft
            ? loadPropertyDraft(localStorageKey, photoFilesRef.current)
            : removePropertyDraft(localStorageKey).then(
                  () => null,
                  () => null,
              );
        void recoveryRef.current
            .then(async (parsed) => {
                if (cancelled) return;
                let base = defaultValues;
                if (mode === "edit") {
                    try {
                        const scoped = await loadPropertyDraft(extraStorageKey, new Map());
                        const legacy = scoped
                            ? null
                            : window.localStorage.getItem(
                                  `property-extra:v${LOCAL_DRAFT_VERSION}:${propertyId}`,
                              );
                        const extras =
                            scoped ??
                            (legacy
                                ? (JSON.parse(legacy) as { values?: Partial<PropertyDraftValues> })
                                : null);
                        if (extras?.values) base = mergeLocalExtras(base, extras.values);
                    } catch {
                        // Use the server values if local-only extras cannot be read.
                    }
                }
                if (cancelled) return;
                methods.reset(parsed?.values ? mergeDraft(base, parsed.values) : base);
                if (parsed?.pendingAttachment) {
                    pendingAttachmentRef.current = parsed.pendingAttachment;
                    setAttachmentRetry(parsed.pendingAttachment);
                }
                if (!parsed?.values) return;
                const restoredStep = resolveDraftStep(parsed.ui?.step);
                if (restoredStep) setStep(restoredStep);
                if (typeof parsed.ui?.highestUnlocked === "number") {
                    // Old drafts unlocked up to 9; clamp to the new 5-step range.
                    setHighestUnlocked(
                        Math.min(Math.max(parsed.ui.highestUnlocked, 0), FORM_STEPS.length - 1),
                    );
                }
                if (parsed.ui?.entryMode === "full" || parsed.ui?.entryMode === "quick") {
                    setEntryMode(parsed.ui.entryMode);
                }
                if (Array.isArray(parsed.ui?.completedSteps)) {
                    const mapped = parsed.ui.completedSteps
                        .map((item) => resolveDraftStep(item))
                        .filter((item): item is PropertyFormStep => Boolean(item));
                    setCompletedSteps(new Set(mapped));
                }
                setSavedAt(parsed.savedAt ? new Date(parsed.savedAt) : new Date());
                toast.success("Draft restored");
            })
            .catch(() => {
                if (!cancelled) setStorageError("Couldn't restore the saved draft on this device.");
            })
            .finally(() => {
                if (!cancelled) {
                    autosaveReadyRef.current = true;
                    setRestoringDraft(false);
                }
            });
        return () => {
            cancelled = true;
        };
    }, [
        defaultValues,
        extraStorageKey,
        formIsActive,
        keepsLocalDraft,
        localStorageKey,
        methods,
        mode,
        propertyId,
    ]);

    useEffect(() => {
        if (!keepsLocalDraft || !formIsActive || restoringDraft || !autosaveReadyRef.current)
            return;
        setDraftSavePending(true);
        const timer = window.setTimeout(async () => {
            if (!autosaveReadyRef.current) return;
            try {
                await writeLocalDraft(values);
                setSavedAt(new Date());
                setStorageError(null);
            } catch (error) {
                setSavedAt(null);
                setStorageError(
                    error instanceof Error
                        ? error.message
                        : "Couldn't save this draft on your device.",
                );
            } finally {
                setDraftSavePending(false);
            }
        }, 500);
        return () => window.clearTimeout(timer);
    }, [draftUiState, formIsActive, keepsLocalDraft, restoringDraft, values, writeLocalDraft]);

    useEffect(() => {
        if (!formIsActive) return;
        function flushDraft() {
            if (!autosaveReadyRef.current) return;
            void writeLocalDraft(methods.getValues()).catch(() => {});
        }
        function onVisibilityChange() {
            if (document.visibilityState === "hidden") flushDraft();
        }
        window.addEventListener("beforeunload", flushDraft);
        document.addEventListener("visibilitychange", onVisibilityChange);
        return () => {
            flushDraft();
            window.removeEventListener("beforeunload", flushDraft);
            document.removeEventListener("visibilitychange", onVisibilityChange);
        };
    }, [formIsActive, methods, writeLocalDraft]);

    useEffect(() => {
        const files = photoFilesRef.current;
        return () => {
            for (const url of files.keys()) {
                if (url.startsWith("blob:")) URL.revokeObjectURL(url);
            }
            files.clear();
        };
    }, []);

    // After a step jump (e.g. Publish), focus the first invalid field once it mounts.
    useEffect(() => {
        const path = pendingFocusPathRef.current;
        if (!path) return;
        const frame = requestAnimationFrame(() => {
            if (focusFieldByPath(path)) pendingFocusPathRef.current = null;
        });
        return () => cancelAnimationFrame(frame);
    }, [entryMode, step]);

    async function startFreshListing(confirmed = false) {
        // Auto-filled fields (country, generated address) mark the form dirty and
        // trigger autosave, so only ask when the broker has entered something.
        const hasEnteredData = draftHasEnteredData(methods.getValues(), defaultValues);
        if (hasEnteredData && !confirmed) {
            setConfirmation({
                action: "fresh",
                description: "This removes the current draft and its photos from this device.",
            });
            return;
        }
        autosaveReadyRef.current = false;
        try {
            await removePropertyDraft(localStorageKey);
        } catch {
            autosaveReadyRef.current = true;
            toast.error("Couldn't remove the saved draft. Try again.");
            return;
        }
        for (const url of photoFilesRef.current.keys()) {
            if (url.startsWith("blob:")) URL.revokeObjectURL(url);
        }
        photoFilesRef.current.clear();
        methods.reset(defaultValues);
        setStep("basics");
        setHighestUnlocked(mode === "edit" ? FORM_STEPS.length - 1 : 0);
        setCompletedSteps(new Set());
        // Stay in the mode the broker chose; Start fresh clears values, not the layout.
        setSavedAt(null);
        setFormBanner(null);
        setStorageError(null);
        autosaveReadyRef.current = true;
        toast.success("New listing started");
    }

    function validateStep(target: PropertyFormStep): boolean {
        methods.clearErrors(STEP_ROOT_FIELDS[target] as FieldPath<PropertyDraftValues>[]);
        const current = methods.getValues();
        const result = stepSchemas[target].safeParse(current);
        const ruleResult = fieldRuleSchemas[target].safeParse(current);
        const ownerIssues =
            portal === "owner" && target === "pricing"
                ? ownerCommissionIssues(current).map((issue) => ({
                      path: issue.path.split("."),
                      message: issue.message,
                  }))
                : [];
        if (result.success && ruleResult.success && ownerIssues.length === 0) return true;
        // Owner commission messages are more specific than the generic required ones.
        const ownerPaths = new Set(ownerIssues.map((issue) => issue.path.join(".")));
        const issues = [
            ...ownerIssues,
            ...[
                ...(result.success ? [] : result.error.issues),
                ...(ruleResult.success ? [] : ruleResult.error.issues),
            ].filter((issue) => !ownerPaths.has(issue.path.join("."))),
        ];
        // Only surface errors for fields the user can see on this listing type.
        const visibleIssues = issues.filter((issue) => {
            const path = issue.path.join(".");
            return path.length > 0 && ruleFieldIsVisible(path, current);
        });
        if (visibleIssues.length === 0) return true;

        for (const issue of visibleIssues) {
            const path = issue.path.join(".") as FieldPath<PropertyDraftValues>;
            methods.setError(path, { type: "zod", message: issue.message });
        }

        const firstPath = visibleIssues[0]!.path.join(".");
        pendingFocusPathRef.current = firstPath;
        requestAnimationFrame(() => {
            if (focusFieldByPath(firstPath)) pendingFocusPathRef.current = null;
        });
        return false;
    }

    function changeStep(next: PropertyFormStep) {
        const nextOriginalIndex = FORM_STEPS.findIndex((item) => item.id === next);
        if (nextOriginalIndex < 0) return;
        if (next === step) return;

        const currentActiveIndex = activeSteps.findIndex((item) => item.id === step);
        const nextActiveIndex = activeSteps.findIndex((item) => item.id === next);
        if (nextActiveIndex < 0) return;

        const goingForward = currentActiveIndex >= 0 && nextActiveIndex > currentActiveIndex;

        if (goingForward) {
            setFormBanner(null);
            const validatedSteps = new Set<PropertyFormStep>();
            for (const precedingStep of activeSteps.slice(0, nextActiveIndex)) {
                if (!validateStep(precedingStep.id)) {
                    setCompletedSteps(validatedSteps);
                    setHighestUnlocked((current) =>
                        Math.max(
                            current,
                            FORM_STEPS.findIndex((item) => item.id === precedingStep.id),
                        ),
                    );
                    setMobileSummaryOpen(false);
                    setMobileScoreOpen(false);
                    setStep(precedingStep.id);
                    return;
                }
                validatedSteps.add(precedingStep.id);
            }
            setCompletedSteps(validatedSteps);
            setHighestUnlocked((current) => Math.max(current, nextOriginalIndex));
        }

        setFormBanner(null);
        setMobileSummaryOpen(false);
        setMobileScoreOpen(false);
        setStep(next);
        saveSilent();
    }

    function goBack() {
        if (stepIndex <= 0) return;
        changeStep(activeSteps[stepIndex - 1]!.id);
    }

    function goNext() {
        const next = activeSteps[stepIndex + 1];
        if (!next) return;
        changeStep(next.id);
    }

    async function saveSilent() {
        if (!keepsLocalDraft) return;
        try {
            await writeLocalDraft(methods.getValues());
            setSavedAt(new Date());
        } catch {
            // Keep navigating even if storage is unavailable.
        }
    }

    async function persistProperty(intent: "draft" | "publish") {
        if (persistInFlightRef.current || restoringDraft || attachmentRetry) return;
        persistInFlightRef.current = true;
        toast.dismiss(`${saveToastId}-validation`);
        setFormBanner(null);
        const forceDraft = intent === "draft";
        const publishStatus = forceDraft ? "draft" : "active";
        methods.setValue("publish.status", publishStatus, { shouldDirty: true });
        const current: PropertyDraftValues = {
            ...methods.getValues(),
            publish: { ...methods.getValues().publish, status: publishStatus },
        };
        if (current.media.photos.some((photo) => photo.status === "processing")) {
            setFormBanner("Your photos are still processing. Wait for them to finish, then save.");
            toast.info("Photos are still processing", {
                description: "Wait for them to finish, then save.",
            });
            persistInFlightRef.current = false;
            return;
        }
        // Quick add shows photos, society and owner itself, so these fixes stay in Quick add.
        if (current.media.photos.filter(isUsablePropertyPhoto).length > MAX_PROPERTY_PHOTOS) {
            if (entryMode === "full") {
                setStep("media");
                setHighestUnlocked(FORM_STEPS.length - 1);
            }
            setFormBanner(
                `You can save up to ${MAX_PROPERTY_PHOTOS} photos. Remove some, then save.`,
            );
            showValidationToast();
            persistInFlightRef.current = false;
            return;
        }
        if (mode === "edit" && initialListing) {
            const clears = unsupportedPropertyClears(initialListing, current);
            const first = clears[0];
            if (first) {
                if (entryMode === "full") {
                    setStep(first.step);
                    setHighestUnlocked((value) =>
                        Math.max(
                            value,
                            FORM_STEPS.findIndex((step) => step.id === first.step),
                        ),
                    );
                }
                for (const issue of clears)
                    methods.setError(issue.path as FieldPath<PropertyDraftValues>, {
                        type: "unsupported-clear",
                        message: issue.message,
                    });
                setFormBanner(
                    `You can't remove these saved details yet: ${clears.map((issue) => issue.label).join(", ")}. Keep or replace them, then save.`,
                );
                pendingFocusPathRef.current = first.path;
                requestAnimationFrame(() => {
                    if (focusFieldByPath(first.path)) pendingFocusPathRef.current = null;
                });
                showValidationToast();
                persistInFlightRef.current = false;
                return;
            }
        }
        if (
            mode === "edit" &&
            initialListing?.exclusiveOwnerId &&
            !current.owner.contactId &&
            portal === "broker"
        ) {
            if (entryMode === "full") setStep("media");
            setFormBanner(
                "You can't remove a saved owner yet. Keep this owner or choose another one.",
            );
            showValidationToast();
            persistInFlightRef.current = false;
            return;
        }
        // Owner check runs after the field checks, so one Publish shows every problem
        // instead of only "attach an owner" while required fields are still empty.
        const attachmentIssues =
            !forceDraft && portal === "broker"
                ? propertyPublishAttachmentIssues(current, portal)
                : [];
        if (!forceDraft && portal === "broker")
            methods.clearErrors(["owner.contactId", "attachedBuyers"]);
        if (forceDraft && entryMode === "full") {
            const issues = propertyDraftValidationIssues(current);
            const first = issues[0];
            if (first) {
                for (const issue of issues)
                    methods.setError(issue.path as FieldPath<PropertyDraftValues>, {
                        type: "draft",
                        message: issue.message,
                    });
                setStep(first.step);
                setHighestUnlocked((value) =>
                    Math.max(
                        value,
                        FORM_STEPS.findIndex((item) => item.id === first.step),
                    ),
                );
                pendingFocusPathRef.current = first.path;
                requestAnimationFrame(() => {
                    if (focusFieldByPath(first.path)) pendingFocusPathRef.current = null;
                });
                showValidationToast();
                persistInFlightRef.current = false;
                return;
            }
        }
        // Report errors on Quick add controls first, including the publish photo minimum.
        if (entryMode === "quick") {
            if (!validateQuickAdd(methods, current, portal, intent)) {
                for (const issue of attachmentIssues)
                    methods.setError(issue.path, { type: "publish", message: issue.message });
                showValidationToast();
                persistInFlightRef.current = false;
                return;
            }
        }
        if (forceDraft && portal === "owner" && entryMode === "full") {
            // The API requires commission on every owner listing, drafts included.
            const commissionIssues = ownerCommissionIssues(current);
            if (commissionIssues.length > 0) {
                const pricingIndex = FORM_STEPS.findIndex((item) => item.id === "pricing");
                setHighestUnlocked((value) => Math.max(value, pricingIndex));
                setStep("pricing");
                for (const issue of commissionIssues) {
                    methods.setError(issue.path as FieldPath<PropertyDraftValues>, {
                        type: "owner-commission",
                        message: issue.message,
                    });
                }
                pendingFocusPathRef.current = commissionIssues[0]!.path;
                showValidationToast();
                persistInFlightRef.current = false;
                return;
            }
        } else if (!forceDraft && entryMode === "full") {
            // Quick add publishes with its own fields only (checked above), so a
            // broker is never pushed into Full details to finish a quick listing.
            const required = activeSteps.map((item) => item.id);
            for (const requiredStep of required) {
                if (!validateStep(requiredStep)) {
                    const problemIndex = FORM_STEPS.findIndex((item) => item.id === requiredStep);
                    setHighestUnlocked((value) => Math.max(value, problemIndex));
                    setStep(requiredStep);
                    showValidationToast();
                    persistInFlightRef.current = false;
                    return;
                }
            }
        }

        const ownerIssue = attachmentIssues[0];
        if (ownerIssue) {
            if (entryMode === "full") {
                setStep("media");
                setHighestUnlocked(FORM_STEPS.length - 1);
            }
            for (const issue of attachmentIssues)
                methods.setError(issue.path, { type: "publish", message: issue.message });
            setFormBanner("Attach an owner to publish this listing.");
            pendingFocusPathRef.current = ownerIssue.path;
            requestAnimationFrame(() => {
                if (focusFieldByPath(ownerIssue.path)) pendingFocusPathRef.current = null;
            });
            showValidationToast();
            persistInFlightRef.current = false;
            return;
        }

        // Intent wins over draftToLegacyInput: stripHidden removes publish.status, which
        // would otherwise always serialize as publish: false on edit updates.
        if (portal === "owner") {
            current.owner = { ...current.owner, contactId: "" };
            current.attachedBuyers = [];
        }
        // New/unpublished broker listings go live only after their contacts are attached.
        const publishAfterAttachments =
            !forceDraft &&
            portal === "broker" &&
            (mode !== "edit" || initialListing?.status !== "published");
        const input = {
            ...draftToLegacyInput(stripHidden(current), photoFilesRef),
            publish: !forceDraft && !publishAfterAttachments,
        };
        setSaving(true);
        setSavingIntent(intent);
        saveToastState.current = "loading";
        toast.message("loading", { id: saveToastId });
        try {
            if (mode === "edit" && propertyId) {
                const updated = await myListingsApi.update(propertyId, {
                    ...input,
                    status: forceDraft || publishAfterAttachments ? "draft" : "published",
                });
                if (!updated) {
                    const gone =
                        "This listing was deleted, so your changes weren't saved. Restore it from Deleted in My listings, then save again. Your changes are still here.";
                    setFormBanner(gone);
                    // The server refused it; this is not a connection problem.
                    showSaveFailure(gone, intent, false, true);
                    return;
                }
                await attachBuyersAndFinish(updated, current, forceDraft);
                return;
            }
            const created = await myListingsApi.create(input);
            await attachBuyersAndFinish(created, current, forceDraft);
        } catch (error) {
            const message =
                error instanceof Error
                    ? error.message
                    : "Couldn't save the listing. Your changes are still here. Try again.";
            setFormBanner(message);
            // A refused save (4xx/5xx) is not a connection problem, so the toast
            // repeats the reason instead of telling the user to check their internet.
            const rejected = error instanceof ApiError && error.status > 0;
            showSaveFailure(message, intent, false, rejected);
        } finally {
            if (saveToastState.current === "loading") {
                toast.dismiss(saveToastId);
                saveToastState.current = null;
            }
            persistInFlightRef.current = false;
            setSaving(false);
            setSavingIntent(null);
        }
    }

    function showSaveFailure(
        message: string,
        intent: "draft" | "publish",
        attachments = false,
        showReason = attachments,
    ) {
        saveToastState.current = "error";
        toast.message(navigator.onLine === false ? "offline" : "save-error", {
            id: saveToastId,
            // Attachment failures and server refusals carry their own reason.
            ...(showReason ? { description: message } : {}),
            action: {
                label: "Try again",
                onClick: () => {
                    if (!formRef.current?.isConnected) return;
                    retrySave.current?.(intent, attachments);
                },
            },
        });
    }

    function showValidationToast() {
        toast.message("validation", {
            id: `${saveToastId}-validation`,
            description: "Check the highlighted fields before saving.",
            action: {
                label: "Review details",
                onClick: () => {
                    if (pendingFocusPathRef.current) focusFieldByPath(pendingFocusPathRef.current);
                    else
                        formRef.current
                            ?.querySelector<HTMLElement>('[aria-invalid="true"]')
                            ?.focus();
                },
            },
        });
    }

    async function attachBuyersAndFinish(
        listing: MyListingItem,
        current: PropertyDraftValues,
        draft: boolean,
    ) {
        const buyerIds =
            portal === "broker"
                ? [
                      ...new Set(
                          current.attachedBuyers.map((buyer) => buyer.id.trim()).filter(Boolean),
                      ),
                  ]
                : [];
        try {
            if (buyerIds.length) {
                await clientsApi.setPropertyClients(listing.id, buyerIds);
            }
            await finishAfterAttachments(listing, draft);
        } catch {
            const pending = { listing, buyerIds, draft };
            pendingAttachmentRef.current = pending;
            setAttachmentRetry(pending);
            await writeLocalDraft(current).catch(() => {
                setStorageError(
                    "Listing saved, but this device couldn't keep the clients to attach. Try again before you leave.",
                );
            });
            setFormBanner(
                !draft && listing.status !== "published"
                    ? "Listing saved as a draft. Clients weren't attached and it wasn't published. Try again below. This won't create a copy."
                    : "Listing saved, but clients weren't attached. Try again below. This won't create a copy.",
            );
            showSaveFailure(
                "Listing saved. Try attaching clients or publishing again below.",
                draft ? "draft" : "publish",
                true,
            );
            return;
        }
    }

    async function finishAfterAttachments(listing: MyListingItem, draft: boolean) {
        let saved = listing;
        if (!draft && portal === "broker" && listing.status !== "published") {
            const published = await myListingsApi.setStatus(listing.id, "published");
            if (!published) throw new Error("Couldn't publish the saved listing.");
            saved = published;
        }
        await finishSave(saved, draft);
    }

    async function retryBuyerAttachments() {
        if (!attachmentRetry || persistInFlightRef.current) return;
        persistInFlightRef.current = true;
        setSaving(true);
        saveToastState.current = "loading";
        toast.message("loading", { id: saveToastId });
        try {
            await clientsApi.setPropertyClients(
                attachmentRetry.listing.id,
                attachmentRetry.buyerIds,
            );
            await finishAfterAttachments(attachmentRetry.listing, attachmentRetry.draft);
            setAttachmentRetry(null);
        } catch {
            setFormBanner(
                "Listing saved, but clients weren't attached or it wasn't published. Try again.",
            );
            showSaveFailure(
                "Listing saved, but clients weren't attached or it wasn't published.",
                attachmentRetry.draft ? "draft" : "publish",
                true,
            );
        } finally {
            persistInFlightRef.current = false;
            setSaving(false);
        }
    }

    async function finishSave(listing: MyListingItem, draft: boolean) {
        // Stop autosave so it cannot rewrite the local draft after we clear it.
        autosaveReadyRef.current = false;
        pendingAttachmentRef.current = null;
        try {
            const stored = draftForStorage(methods.getValues());
            if (listing.imageSrcs.length > 0) {
                stored.media.photos = listing.imageSrcs.map((url, index) => ({
                    id: `existing-${index}`,
                    url,
                    name: `Property photo ${index + 1}`,
                    tag: "other",
                    isCover: index === 0,
                    order: index,
                    alt: listing.title,
                    status: "ready" as const,
                }));
            }
            await savePropertyDraft(
                propertyDraftKey(accountId, portal, listing.id, "extra"),
                {
                    savedAt: new Date().toISOString(),
                    values: stored,
                },
                new Map(),
            );
        } catch {
            toast.error(
                "Listing saved, but some details kept only on this phone couldn't be saved.",
            );
        }
        await removePropertyDraft(localStorageKey).catch(() => {});
        if (mode === "create") {
            methods.reset(cloneDefaultDraft(portal));
            setStep("basics");
            setHighestUnlocked(0);
            setCompletedSteps(new Set());
            setEntryMode("full");
            setSavedAt(null);
            setFormBanner(null);
            // Release the photo previews too; clearing the map alone kept every
            // published photo's memory until the tab closed.
            for (const url of photoFilesRef.current.keys()) {
                if (url.startsWith("blob:")) URL.revokeObjectURL(url);
            }
            photoFilesRef.current.clear();
        }
        saveToastState.current = null;
        const href =
            portal === "owner"
                ? ownerPropertyDetailHref(listing.id)
                : brokerPropertyDetailHref(listing.id);
        toast.message(mode === "edit" ? "property-updated" : "property-created", {
            id: saveToastId,
            title: draft
                ? "Draft saved"
                : mode === "edit"
                  ? "Listing updated"
                  : "Listing published",
            description: draft
                ? "Publish it from your drafts when you're ready."
                : portal === "owner"
                  ? "Brokers can now see your listing."
                  : "Your listing is live.",
            action: { label: "View listing", onClick: () => router.push(href) },
        });
        onCancel?.();
        onOpenChange?.(false);
        if (onSaved) {
            onSaved(listing);
            return;
        }
        router.push(
            portal === "owner"
                ? ownerPropertyDetailHref(listing.id)
                : brokerPropertyDetailHref(listing.id),
        );
    }

    function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (entryMode === "quick" || isLastStep) void persistProperty("publish");
        else goNext();
    }

    function handleFormKeyDown(event: React.KeyboardEvent<HTMLFormElement>) {
        // Contact drawers render through a portal; their shortcuts belong to that drawer.
        if (!event.currentTarget.contains(event.target as Node)) return;
        if (event.key !== "Enter" || event.shiftKey) return;
        const target = event.target as HTMLElement;
        if (
            target.tagName === "TEXTAREA" ||
            target.tagName === "BUTTON" ||
            target.tagName === "SELECT" ||
            target.getAttribute("type") === "file"
        )
            return;
        // Bare Enter must not advance (inputs use it for tags / search / custom add).
        event.preventDefault();
        const shortcut = getShortcut("form_primary");
        if (!shortcut || !shortcutMatchesEvent(event.nativeEvent, shortcut.keys)) return;
        // Publishing is public and consequential, so it remains button-only.
        if (entryMode === "quick" || isLastStep) return;
        goNext();
    }

    async function requestClose() {
        if (saving || persistInFlightRef.current || confirmation) return;
        closeDraftSaved.current = false;
        if (attachmentRetry) {
            toast.error("Couldn't attach clients. Try again before you close this form.");
            return;
        }
        let locallySaved = false;
        if (keepsLocalDraft && autosaveReadyRef.current) {
            try {
                await writeLocalDraft(methods.getValues());
                setSavedAt(new Date());
                locallySaved = true;
                closeDraftSaved.current = true;
            } catch {
                // Still allow closing if storage is unavailable.
            }
        }
        if (isDirty) {
            setConfirmation({
                action: "close",
                description: !keepsLocalDraft
                    ? "Your changes to this property will be lost."
                    : locallySaved
                      ? "Your latest changes and photos are saved on this device."
                      : "This device couldn't save your latest changes. If you close, they'll be lost.",
            });
            return;
        }
        closeForm();
    }

    function closeForm() {
        if (closeDraftSaved.current) toast.message("draft-saved");
        closeDraftSaved.current = false;
        onOpenChange?.(false);
        onCancel?.();
        if (!isDialog && !onCancel)
            router.push(portal === "owner" ? OWNER_PROPERTIES_HREF : BROKER_YOUR_LISTINGS_HREF);
    }

    useImperativeHandle(modalCloseRequest, () => requestClose);

    const formActions = (
        <PropertyFormActions
            entryMode={entryMode}
            stepIndex={stepIndex}
            stepCount={activeSteps.length}
            isLastStep={isLastStep}
            isSubmitting={saving}
            savingIntent={savingIntent}
            showStartFresh={mode === "create"}
            onStartFresh={() => void startFreshListing()}
            onBack={goBack}
            onSaveDraft={() => void persistProperty("draft")}
            onNext={() => {
                if (entryMode === "quick" || isLastStep) void persistProperty("publish");
                else goNext();
            }}
        />
    );

    const surface = (
        <FormProvider {...methods}>
            <FieldRulesProvider>
                <form
                    ref={formRef}
                    onSubmit={handleFormSubmit}
                    onKeyDown={handleFormKeyDown}
                    noValidate
                    aria-busy={restoringDraft || undefined}
                    className={cn(
                        `relative flex flex-1 flex-col overflow-clip bg-surface min-block-0 min-inline-0`,
                        styles.surface,
                        className,
                    )}
                >
                    <fieldset
                        disabled={restoringDraft || saving || attachmentRetry != null}
                        className="contents"
                    >
                        <MobileFormHeader
                            title={formTitle}
                            // Always inside the full-screen modal now, route pages included.
                            isDialog
                            entryMode={entryMode}
                            saved={Boolean(savedAt) && !draftSavePending && !storageError}
                            restoring={restoringDraft}
                            busy={saving || attachmentRetry !== null}
                            showStartFresh={mode === "create"}
                            onClose={() => void requestClose()}
                            onSaveDraft={() => void persistProperty("draft")}
                            onModeChange={setEntryMode}
                            onPreview={() => setMobileSummaryOpen(true)}
                            onScore={() => setMobileScoreOpen(true)}
                            onStartFresh={() => void startFreshListing()}
                        />
                        <div className="hidden sm:contents">
                            <PropertyFormHeader
                                mode={mode}
                                title={formTitle}
                                entryMode={entryMode}
                                onEntryModeChange={setEntryMode}
                                isSaved={Boolean(savedAt) && !draftSavePending && !storageError}
                                savingIntent={savingIntent}
                                onSaveDraft={() => {
                                    void persistProperty("draft");
                                }}
                                onPublish={() => {
                                    void persistProperty("publish");
                                }}
                                showClose
                                restoring={restoringDraft}
                            />
                        </div>
                        {!restoringDraft ? (
                            <div className="hidden shrink-0 border-be border-border-warm bg-surface min-inline-0 sm:flex xl:hidden">
                                <MobileListingScore
                                    score={listingScore.score}
                                    tasks={listingScore.tasks}
                                    open={mobileScoreOpen}
                                    onOpenChange={(next) => {
                                        setMobileScoreOpen(next);
                                        if (next) setMobileSummaryOpen(false);
                                    }}
                                    onTip={(tipStep) => {
                                        changeStep(tipStep);
                                        setMobileScoreOpen(false);
                                    }}
                                />
                                <MobileDealSummary
                                    audience={portal}
                                    values={values}
                                    stepIndex={entryMode === "quick" ? 2 : stepIndex}
                                    photoFilesRef={photoFilesRef}
                                    listingStatus={savedListingStatus}
                                    open={mobileSummaryOpen}
                                    onOpenChange={(next) => {
                                        setMobileSummaryOpen(next);
                                        if (next) setMobileScoreOpen(false);
                                    }}
                                />
                            </div>
                        ) : null}
                        {restoringDraft ? (
                            <PropertyFormSkeleton />
                        ) : entryMode === "full" ? (
                            <>
                                {storageError ? (
                                    <p role="alert" className="px-4 py-2 text-sm text-danger">
                                        {storageError}
                                    </p>
                                ) : null}
                                <div
                                    className="
                                      hidden shrink-0 border-be border-border-warm bg-surface
                                      sm:block xl:hidden
                                    "
                                >
                                    <StepNav
                                        steps={activeSteps}
                                        activeStep={step}
                                        completedSteps={completedSteps}
                                        onStepChange={changeStep}
                                    />
                                </div>
                                <MobileFormStepper
                                    steps={activeSteps}
                                    step={step}
                                    completed={completedSteps}
                                    onChange={changeStep}
                                />
                                <div
                                    data-property-form-workspace
                                    className="
                                      grid flex-1 grid-cols-1 gap-4 bg-surface-muted p-2 min-block-0 min-inline-0 sm:p-4
                                      xl:grid-cols-[256px_minmax(0,1fr)_320px]
                                    "
                                >
                                    <aside
                                        className="
                                          hidden flex-col rounded-card bg-surface px-4 py-5
                                          shadow-md min-block-0
                                          xl:flex
                                        "
                                    >
                                        <StepNav
                                            steps={activeSteps}
                                            activeStep={step}
                                            completedSteps={completedSteps}
                                            onStepChange={changeStep}
                                        />
                                        <div className="shrink-0 border-bs border-border-warm pbs-5">
                                            {formActions}
                                        </div>
                                    </aside>
                                    <main
                                        data-property-form-scroll
                                        className="
                                          overflow-y-auto rounded-card bg-surface-muted shadow-md
                                          min-block-0 min-inline-0
                                        "
                                    >
                                        <div
                                            data-property-form-content
                                            className="
                                              rounded-card border border-border-warm bg-surface p-3
                                              min-block-full min-inline-0
                                              sm:p-6
                                              xl:p-7
                                            "
                                        >
                                            <div className="-m-1 p-1 pbe-2">
                                                <h1 className="sr-only">
                                                    {activeSteps[stepIndex]?.label}
                                                </h1>
                                                {formBanner ? (
                                                    <div
                                                        role="alert"
                                                        className="
                                                          mbe-5 rounded-control border
                                                          border-danger/30 bg-danger-soft px-4 py-3
                                                          text-sm font-medium text-danger
                                                        "
                                                    >
                                                        {formBanner}
                                                    </div>
                                                ) : null}
                                                <StepTransition step={step}>
                                                    <StepContent
                                                        propertyId={propertyId}
                                                        step={step}
                                                        portal={portal}
                                                        photoFilesRef={photoFilesRef}
                                                    />
                                                </StepTransition>
                                            </div>
                                            <div
                                                className="
                                                  mbs-6 hidden border-bs border-border-warm pbs-5
                                                  sm:block xl:hidden
                                                "
                                            >
                                                {formActions}
                                            </div>
                                        </div>
                                    </main>
                                    <aside
                                        className="
                                          -m-2 hidden overflow-y-auto bg-surface-muted p-2 min-block-0
                                          min-inline-0
                                          xl:block
                                        "
                                    >
                                        <div className="flex flex-col gap-4">
                                            <LiveSummaryPanel
                                                audience={portal}
                                                values={values}
                                                stepIndex={stepIndex}
                                                listingStatus={savedListingStatus}
                                                photoFilesRef={photoFilesRef}
                                                onGoToMedia={() => {
                                                    changeStep("media");
                                                }}
                                            />
                                            <ListingScoreCard
                                                score={listingScore.score}
                                                tasks={listingScore.tasks}
                                                onTip={(tipStep) => {
                                                    changeStep(tipStep);
                                                }}
                                            />
                                        </div>
                                    </aside>
                                </div>
                            </>
                        ) : (
                            <main
                                data-property-form-workspace
                                data-property-form-scroll
                                className="
                                  flex flex-1 flex-col overflow-y-auto bg-surface-muted p-3
                                  min-block-0 min-inline-0
                                  sm:p-4
                                "
                            >
                                {storageError ? (
                                    <p role="alert" className="mbe-4 text-sm text-danger">
                                        {storageError}
                                    </p>
                                ) : null}
                                <div className="mx-auto grid items-start gap-4 inline-full max-inline-4xl xl:grid-cols-[minmax(0,1fr)_320px] xl:max-inline-7xl">
                                    <div
                                        data-property-form-content
                                        className="
                                      flex flex-col rounded-card border border-border-warm
                                      bg-surface p-3 shadow-md min-inline-0
                                      sm:p-6
                                      xl:p-7
                                    "
                                    >
                                        {formBanner ? (
                                            <div
                                                role="alert"
                                                className="
                                              mbe-5 rounded-control border border-danger/30
                                              bg-danger-soft px-4 py-3 text-sm font-medium
                                              text-danger
                                            "
                                            >
                                                {formBanner}
                                            </div>
                                        ) : null}
                                        <QuickAdd
                                            photoFilesRef={photoFilesRef}
                                            portal={portal}
                                            propertyId={propertyId}
                                        />
                                        <div className="mbs-6 hidden border-bs border-border-warm pbs-5 sm:block">
                                            {formActions}
                                        </div>
                                    </div>
                                    <div className="sticky inset-bs-0 hidden min-inline-0 xl:block">
                                        <LiveSummaryPanel
                                            audience={portal}
                                            values={values}
                                            stepIndex={2}
                                            listingStatus={savedListingStatus}
                                            photoFilesRef={photoFilesRef}
                                        />
                                    </div>
                                </div>
                            </main>
                        )}
                        {!restoringDraft ? (
                            <AppModalFooter standalone className={styles.mobileFooter}>
                                <div className={styles.mobileButtons}>
                                    {entryMode === "full" && stepIndex > 0 ? (
                                        <Button type="button" variant="ghost" onClick={goBack}>
                                            <ArrowLeft aria-hidden /> Back
                                        </Button>
                                    ) : null}
                                    <Button
                                        className={styles.mobilePrimary}
                                        type="button"
                                        variant="accent"
                                        loading={savingIntent === "publish"}
                                        onClick={() => {
                                            if (entryMode === "quick" || isLastStep)
                                                void persistProperty("publish");
                                            else goNext();
                                        }}
                                    >
                                        {entryMode === "quick" || isLastStep
                                            ? "Publish"
                                            : "Continue"}
                                        {entryMode === "quick" || isLastStep ? (
                                            <Check aria-hidden />
                                        ) : (
                                            <ArrowRight aria-hidden />
                                        )}
                                    </Button>
                                </div>
                            </AppModalFooter>
                        ) : null}
                    </fieldset>
                    {attachmentRetry ? (
                        <div
                            role="alert"
                            className="
                              flex flex-wrap items-center gap-3 border-bs border-border-warm px-4
                              py-3
                            "
                        >
                            <p className="flex-1 text-sm text-danger">
                                Listing saved. Clients aren’t attached yet.
                            </p>
                            <Button
                                type="button"
                                onClick={() => {
                                    void retryBuyerAttachments();
                                }}
                                loading={saving}
                            >
                                Attach clients again
                            </Button>
                        </div>
                    ) : null}
                </form>
                <ConfirmDialog
                    open={confirmation !== null}
                    onOpenChange={(next) => {
                        if (!next) setConfirmation(null);
                    }}
                    title={confirmation?.action === "fresh" ? "Start fresh?" : "Close this form?"}
                    description={confirmation?.description}
                    confirmLabel={confirmation?.action === "fresh" ? "Start fresh" : "Close form"}
                    cancelLabel="Keep editing"
                    buttonSize={confirmation?.action === "close" ? "sm" : undefined}
                    onConfirm={() => {
                        const action = confirmation?.action;
                        setConfirmation(null);
                        if (action === "fresh") void startFreshListing(true);
                        else if (action === "close") closeForm();
                    }}
                />
            </FieldRulesProvider>
        </FormProvider>
    );

    if (modalCloseRequest) return surface;

    // The route pages (/properties/new, /properties/[id]/edit) use the same
    // full-screen modal as the in-app overlay, so a refresh or a shared link
    // looks identical to opening it from a button. Closing still routes back
    // to the list (closeForm) and saving routes to the listing.
    return (
        <AppModal
            open={formIsActive}
            title={formTitle}
            showHeader={false}
            scrollBody={false}
            bodyClassName="min-inline-0"
            {...propertyFormModalLayout}
            onOpenChange={(next) => {
                if (!next) void requestClose();
            }}
        >
            {surface}
        </AppModal>
    );
}

const ENTRY_MODE_TABS = [
    {
        value: "full" as const,
        label: (
            <>
                <span className="sm:hidden">Full</span>
                <span className="hidden sm:inline">Full details</span>
            </>
        ),
    },
    {
        value: "quick" as const,
        label: (
            <>
                <span className="sm:hidden">Quick</span>
                <span className="hidden sm:inline">Quick add</span>
            </>
        ),
    },
];

function PropertyFormHeader({
    mode,
    title,
    entryMode,
    onEntryModeChange,
    isSaved,
    savingIntent,
    onSaveDraft,
    onPublish,
    showClose,
    restoring,
}: {
    mode: "create" | "edit";
    title: string;
    entryMode: "full" | "quick";
    onEntryModeChange: (mode: "full" | "quick") => void;
    isSaved: boolean;
    savingIntent: "draft" | "publish" | null;
    onSaveDraft: () => void;
    onPublish: () => void;
    showClose: boolean;
    restoring: boolean;
}) {
    const isBusy = savingIntent != null;
    // Edits are not kept on the device, so only a new listing shows the draft badge.
    const savedHint =
        mode === "edit" ? null : (
            <div className="flex items-center min-block-5 min-inline-0 sm:min-inline-34">
                {restoring ? (
                    <Skeleton className="rounded-full block-5 inline-full" />
                ) : (
                    <Popover>
                        <PopoverTrigger
                            type="button"
                            className="
                              inline-flex items-center justify-center rounded-full
                              focus-visible:outline-2 focus-visible:outline-offset-4
                              focus-visible:outline-brand
                            "
                            aria-label="About details saved on this device"
                        >
                            <Badge color={isSaved ? "emerald" : "amber"} aria-live="polite">
                                {isSaved ? "Saved on this device" : "Not saved yet"}
                            </Badge>
                        </PopoverTrigger>
                        <PopoverContent align="start" className="text-sm text-ink max-inline-xs">
                            Unsaved changes are kept as a draft on this device. Save the listing to
                            add them to your account.
                        </PopoverContent>
                    </Popover>
                )}
            </div>
        );

    return showClose ? (
        <AppModalHeader
            title={title}
            titleExtra={savedHint}
            actions={
                <>
                    <SlidingTabs
                        value={entryMode}
                        onValueChange={onEntryModeChange}
                        label="Entry mode"
                        height={36}
                        options={ENTRY_MODE_TABS}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="default"
                        loading={savingIntent === "draft"}
                        disabled={isBusy}
                        onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            onSaveDraft();
                        }}
                        className="hidden sm:inline-flex"
                    >
                        Save draft
                    </Button>
                    <Button
                        type="button"
                        variant="accent"
                        size="default"
                        loading={savingIntent === "publish"}
                        disabled={isBusy}
                        onClick={(event) => {
                            event.preventDefault();
                            event.stopPropagation();
                            onPublish();
                        }}
                    >
                        Publish
                    </Button>
                </>
            }
            closeDisabled={isBusy}
            titleClassName="flex-none text-xl font-semibold"
            rowClassName="flex-wrap gap-3 sm:flex-nowrap"
            actionsClassName="justify-end inline-full sm:inline-auto"
            className="px-4 py-3 shadow-xs sm:px-6"
        />
    ) : (
        <header
            className="
              flex shrink-0 flex-wrap items-center justify-between gap-3 border-be
              border-border-warm bg-surface px-4 py-3 shadow-xs
              sm:flex-nowrap sm:px-6
            "
        >
            <div className="flex flex-1 flex-wrap items-center gap-2.5 min-inline-0">
                <h1 className="font-display text-xl font-semibold text-ink min-inline-0">
                    {title}
                </h1>
                {savedHint}
            </div>
            <div
                className="
                  flex shrink-0 items-center justify-end gap-2 inline-full
                  sm:inline-auto
                "
            >
                <SlidingTabs
                    value={entryMode}
                    onValueChange={onEntryModeChange}
                    label="Entry mode"
                    height={36}
                    options={ENTRY_MODE_TABS}
                />
                <Button
                    type="button"
                    variant="outline"
                    size="default"
                    loading={savingIntent === "draft"}
                    disabled={isBusy}
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onSaveDraft();
                    }}
                    className="hidden sm:inline-flex"
                >
                    Save draft
                </Button>
                <Button
                    type="button"
                    variant="accent"
                    size="default"
                    loading={savingIntent === "publish"}
                    disabled={isBusy}
                    onClick={(event) => {
                        event.preventDefault();
                        event.stopPropagation();
                        onPublish();
                    }}
                >
                    Publish
                </Button>
            </div>
        </header>
    );
}

function PropertyFormActions({
    entryMode,
    stepIndex,
    stepCount,
    isLastStep,
    isSubmitting,
    savingIntent = null,
    showStartFresh,
    onStartFresh,
    onBack,
    onSaveDraft,
    onNext,
}: {
    entryMode: "full" | "quick";
    stepIndex: number;
    stepCount: number;
    isLastStep: boolean;
    isSubmitting: boolean;
    savingIntent?: "draft" | "publish" | null;
    showStartFresh: boolean;
    onStartFresh: () => void;
    onBack: () => void;
    onSaveDraft: () => void;
    onNext: () => void;
}) {
    const showBack = entryMode === "full" && stepIndex > 0;
    const showPrimary = true;
    const progressPct = stepCount ? Math.round(((stepIndex + 1) / stepCount) * 100) : 0;
    const primaryLabel = isLastStep ? "Publish" : "Continue";

    if (entryMode === "quick") {
        return (
            <AppModalFooter className="flex flex-wrap items-center justify-between gap-3 pbe-[env(safe-area-inset-bottom)]">
                {showStartFresh ? (
                    <Button
                        type="button"
                        variant="ghost"
                        disabled={isSubmitting}
                        onClick={onStartFresh}
                        className="gap-2 text-ink-muted min-block-11"
                    >
                        <RotateCcw aria-hidden /> Start fresh
                    </Button>
                ) : (
                    <span />
                )}
                <div className="flex flex-wrap items-center gap-2">
                    <Button
                        type="button"
                        variant="outline"
                        loading={savingIntent === "draft"}
                        disabled={isSubmitting}
                        onClick={onSaveDraft}
                        className="min-block-11"
                    >
                        Save draft
                    </Button>
                    <Button
                        type="button"
                        variant="accent"
                        loading={savingIntent === "publish"}
                        disabled={isSubmitting}
                        onClick={onNext}
                        className="gap-2 min-block-11"
                    >
                        Publish <Check aria-hidden />
                    </Button>
                </div>
            </AppModalFooter>
        );
    }

    const primaryAction = (
        <Button
            type="button"
            variant="accent"
            size="md"
            loading={isSubmitting}
            disabled={isSubmitting}
            onClick={onNext}
            className="inline-full"
        >
            {primaryLabel}
            {isLastStep ? <Check aria-hidden /> : <ArrowRight aria-hidden />}
        </Button>
    );

    return (
        <AppModalFooter className="flex flex-col items-stretch gap-4 pbe-[env(safe-area-inset-bottom)] text-center shadow-none!">
            <div className="flex flex-col gap-4 min-inline-0">
                {showStartFresh ? (
                    <Button
                        type="button"
                        variant="outline"
                        size="md"
                        onClick={onStartFresh}
                        aria-label="Start fresh"
                        className="order-last text-ink-muted inline-full"
                    >
                        <RotateCcw aria-hidden />
                        <span>Start fresh</span>
                    </Button>
                ) : null}
                {entryMode === "full" ? (
                    <div className="flex flex-col gap-3 min-inline-0">
                        <Progress
                            value={progressPct}
                            className="
                              flex-col items-stretch gap-2 inline-full
                              **:data-[slot=progress-indicator]:bg-brand
                              **:data-[slot=progress-track]:bg-surface-muted
                              **:data-[slot=progress-track]:block-1.5
                              **:data-[slot=progress-track]:inline-full
                            "
                        >
                            <ProgressLabel className="body-xs tabular font-medium text-ink-muted">
                                Step {stepIndex + 1} of {stepCount}
                            </ProgressLabel>
                        </Progress>
                    </div>
                ) : null}
            </div>
            <div className="flex flex-col gap-2">
                {entryMode === "full" ? (
                    <Button
                        type="button"
                        variant="outline"
                        disabled={isSubmitting}
                        onClick={onSaveDraft}
                        className="inline-full sm:hidden"
                    >
                        Save draft
                    </Button>
                ) : null}
                {showBack ? (
                    <Button
                        type="button"
                        variant="outline"
                        onClick={onBack}
                        className="order-2 inline-full"
                    >
                        Back
                    </Button>
                ) : null}
                {showPrimary ? (
                    isLastStep ? (
                        primaryAction
                    ) : (
                        <ShortcutTooltip shortcutId="form_primary" label="Continue">
                            {primaryAction}
                        </ShortcutTooltip>
                    )
                ) : null}
            </div>
        </AppModalFooter>
    );
}

function StepContent({
    propertyId,
    step,
    portal,
    photoFilesRef,
}: {
    propertyId?: string;
    step: PropertyFormStep;
    portal: "broker" | "owner";
    photoFilesRef: MutableRefObject<Map<string, File>>;
}) {
    if (step === "basics") {
        return (
            <div
                className="
                  flex flex-col divide-y divide-border-warm
                  [&>*+*]:pbs-4 sm:[&>*+*]:pbs-6
                  [&>*:not(:last-child)]:pbe-4 sm:[&>*:not(:last-child)]:pbe-6
                "
            >
                <StepBasics />
                <StepLocation />
            </div>
        );
    }
    if (step === "details") {
        return (
            <div
                className="
                  flex flex-col divide-y divide-border-warm
                  [&>*+*]:pbs-4 sm:[&>*+*]:pbs-6
                  [&>*:not(:last-child)]:pbe-4 sm:[&>*:not(:last-child)]:pbe-6
                "
            >
                <StepDetails />
                <StepArea />
            </div>
        );
    }
    if (step === "pricing") {
        return (
            <div
                className="
                  flex flex-col divide-y divide-border-warm
                  [&>*+*]:pbs-4 sm:[&>*+*]:pbs-6
                  [&>*:not(:last-child)]:pbe-4 sm:[&>*:not(:last-child)]:pbe-6
                "
            >
                <StepPricing />
                <StepCommission portal={portal} />
            </div>
        );
    }
    if (step === "furnishing") {
        return <StepFurnishing />;
    }
    return (
        <div
            className="
              flex flex-col divide-y divide-border-warm
              [&>*+*]:pbs-4 sm:[&>*+*]:pbs-6
              [&>*:not(:last-child)]:pbe-4 sm:[&>*:not(:last-child)]:pbe-6
            "
        >
            <StepMedia photoFilesRef={photoFilesRef} />
            {portal === "broker" ? <StepPublish propertyId={propertyId} /> : null}
        </div>
    );
}

function StepTransition({ step, children }: { step: PropertyFormStep; children: ReactNode }) {
    const [shown, setShown] = useState(false);
    useEffect(() => {
        const frame = requestAnimationFrame(() => setShown(true));
        return () => cancelAnimationFrame(frame);
    }, [step]);
    return <div className={cn("t-auth-enter -m-1 p-1", shown && "is-shown")}>{children}</div>;
}

function MobileListingScore({
    score,
    tasks,
    open,
    onOpenChange,
    onTip,
}: {
    score: number;
    tasks: ListingScoreTask[];
    open: boolean;
    onOpenChange: (open: boolean) => void;
    onTip: (step: PropertyFormStep) => void;
}) {
    return (
        <div className="flex-1 min-inline-0">
            <Button
                type="button"
                variant="ghost"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => onOpenChange(true)}
                className="gap-2 px-3 text-xs text-ink inline-full min-block-11"
            >
                <span className="tabular shrink-0 font-semibold text-brand-text">{score}%</span>
                Listing score
                <ChevronDown aria-hidden className="shrink-0 block-4 inline-4" />
            </Button>
            <AppModal
                open={open}
                onOpenChange={onOpenChange}
                title="Listing score"
                description={`${score}% complete`}
                nativeScroll
                padding="sm"
                className={styles.mobilePanel}
            >
                <ListingScoreCard
                    score={score}
                    tasks={tasks}
                    onTip={onTip}
                    showHeading={false}
                    className="border-0 p-0 shadow-none"
                />
            </AppModal>
        </div>
    );
}

function MobileDealSummary({
    audience,
    values,
    stepIndex,
    photoFilesRef,
    listingStatus,
    open,
    onOpenChange,
}: {
    audience: "owner" | "broker";
    listingStatus: MyListingStatus | "sold";
    values: PropertyDraftValues;
    stepIndex: number;
    photoFilesRef: MutableRefObject<Map<string, File>>;
    open: boolean;
    onOpenChange: (open: boolean) => void;
}) {
    const [view, setView] = useState<"listing" | "deal">("listing");
    return (
        <div className="flex-1 border-s border-border-warm min-inline-0">
            <Button
                type="button"
                variant="ghost"
                aria-haspopup="dialog"
                aria-expanded={open}
                onClick={() => onOpenChange(true)}
                className="gap-2 px-3 text-xs text-ink inline-full min-block-11"
            >
                Preview &amp; deal
                <ChevronDown aria-hidden className="shrink-0 block-4 inline-4" />
            </Button>
            <AppModal
                open={open}
                onOpenChange={onOpenChange}
                title="Property preview"
                header={
                    <SlidingTabs
                        value={view}
                        onValueChange={setView}
                        label="Preview view"
                        stretch
                        options={[
                            { value: "listing" as const, label: "Listing" },
                            { value: "deal" as const, label: "Deal summary" },
                        ]}
                    />
                }
                nativeScroll
                padding="sm"
                className={styles.mobilePanel}
            >
                <LiveSummaryPanel
                    audience={audience}
                    values={values}
                    stepIndex={stepIndex}
                    photoFilesRef={photoFilesRef}
                    view={view}
                    listingStatus={listingStatus}
                />
            </AppModal>
        </div>
    );
}

function cloneDefaultDraft(portal: "broker" | "owner" = "broker"): PropertyDraftValues {
    const draft = JSON.parse(JSON.stringify(DEFAULT_PROPERTY_DRAFT)) as PropertyDraftValues;
    // A listing is always offered in the holder's country. State and city stay
    // empty until the user picks them.
    const marketName = getStoredUser()?.country?.name;
    if (marketName && marketName !== draft.location.country) {
        draft.location.country = marketName;
        draft.location.state = "";
        draft.location.city = "";
    }
    // Owners must type the commission themselves; no pre-filled rate.
    if (portal === "owner") {
        draft.commission.sale.value = null;
        draft.commission.rent.value = null;
    }
    return draft;
}

function mergeDraft(
    base: PropertyDraftValues,
    saved: Partial<PropertyDraftValues>,
): PropertyDraftValues {
    const merged = { ...base, ...saved } as PropertyDraftValues;
    for (const key of Object.keys(base) as (keyof PropertyDraftValues)[]) {
        if (base[key] && typeof base[key] === "object" && !Array.isArray(base[key])) {
            (merged as Record<string, unknown>)[key] = {
                ...(base[key] as object),
                ...((saved[key] as object | undefined) ?? {}),
            };
        }
    }
    merged.media.photos = (merged.media.photos ?? []).filter((photo) => Boolean(photo.url));
    merged.attachedBuyers = Array.isArray(merged.attachedBuyers) ? merged.attachedBuyers : [];
    if (!merged.owner.contactId) merged.owner.contactId = "";
    // Legacy drafts may still store removed commission pickers ("months", etc.).
    merged.commission.sale.mode = "percent";
    merged.commission.sale.paidBy = "owner";
    merged.commission.rent.mode = "flat";
    merged.commission.rent.paidBy = "owner";
    return merged;
}

/**
 * True when the broker has entered something worth confirming before Start
 * fresh. Country is fixed to the account's market and the full address is
 * generated from the other fields, so neither counts unless the address was
 * written by hand.
 */
function draftHasEnteredData(values: PropertyDraftValues, defaults: PropertyDraftValues): boolean {
    const comparable = (draft: PropertyDraftValues) => {
        const copy = structuredClone(draft);
        const autoAddress = resolveFullAddress(copy.location) === buildFullAddress(copy.location);
        copy.location.country = "";
        if (autoAddress) copy.location.fullAddress = "";
        return copy;
    };
    return !valuesMatch(comparable(values), comparable(defaults));
}

/** Deep equality that treats `undefined`, `null` and `""` as the same blank. */
function valuesMatch(a: unknown, b: unknown): boolean {
    const blank = (value: unknown) => value === undefined || value === null || value === "";
    if (blank(a) && blank(b)) return true;
    if (Array.isArray(a) || Array.isArray(b)) {
        const left = Array.isArray(a) ? a : [];
        const right = Array.isArray(b) ? b : [];
        return left.length === right.length && left.every((item, i) => valuesMatch(item, right[i]));
    }
    if (typeof a === "object" && a !== null && typeof b === "object" && b !== null) {
        const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
        for (const key of keys) {
            if (
                !valuesMatch(
                    (a as Record<string, unknown>)[key],
                    (b as Record<string, unknown>)[key],
                )
            )
                return false;
        }
        return true;
    }
    return a === b;
}

/** Local-only extras must never overwrite newer server prices, photos or contacts. */
function mergeLocalExtras(
    base: PropertyDraftValues,
    saved: Partial<PropertyDraftValues>,
): PropertyDraftValues {
    const next = structuredClone(base);
    // These are saved on the server now. A value kept only on this device by an
    // older version fills a blank server value, and goes up on the next save.
    next.location.unitNumber = next.location.unitNumber || saved.location?.unitNumber || "";
    next.location.streetOrRoad = next.location.streetOrRoad || saved.location?.streetOrRoad || "";
    next.location.fullAddress = next.location.fullAddress || saved.location?.fullAddress || "";
    next.area.carpetArea = next.area.carpetArea ?? saved.area?.carpetArea ?? null;
    next.details.propertyAge = next.details.propertyAge ?? saved.details?.propertyAge ?? null;
    next.details.propertyCondition =
        next.details.propertyCondition || saved.details?.propertyCondition || "";
    return next;
}

function draftForStorage(values: PropertyDraftValues): PropertyDraftValues {
    const safe = JSON.parse(JSON.stringify(values)) as PropertyDraftValues;
    safe.media.photos = safe.media.photos.filter(
        (photo) => Boolean(photo.url) && !photo.url.startsWith("blob:"),
    );
    return safe;
}

function listingToDraft(
    listing: MyListingItem,
    portal: "broker" | "owner" = "broker",
): PropertyDraftValues {
    const draft = cloneDefaultDraft(portal);
    draft.basics.listingFor =
        listing.transactionType === "sale"
            ? "sell"
            : listing.transactionType === "both"
              ? "both"
              : "rent";
    draft.basics.category = listing.category;
    draft.basics.propertyType = legacyPropertyTypeToDraft(listing.propertyType);
    const savedType = listing.subtype ? apiSubtypeToDraft(listing.subtype) : "";
    if (savedType) {
        // Older agricultural listings were saved as `land`; recover it from the subtype.
        const inCategory = (category: keyof typeof PROPERTY_TYPES) =>
            (PROPERTY_TYPES[category] as readonly string[]).includes(savedType);
        if (!inCategory(draft.basics.category) && inCategory("agricultural")) {
            draft.basics.category = "agricultural";
        }
        if (inCategory(draft.basics.category)) draft.basics.propertyType = savedType;
    }
    draft.basics.title = listing.title;
    draft.basics.description = listing.description;
    draft.location.city = listing.city;
    draft.location.country = listing.country || draft.location.country;
    draft.location.state = listing.state || draft.location.state;
    draft.location.locality = listing.locality;
    draft.location.unitNumber = listing.unitNumber || "";
    draft.location.streetOrRoad = listing.streetOrRoad || "";
    draft.location.fullAddress = listing.fullAddress || "";
    // A missing landmark stays empty; filling it with the locality made a
    // required field look answered with the wrong place.
    draft.location.landmark = listing.landmark || "";
    draft.location.pincode = listing.pinCode;
    draft.location.projectOrSociety = listing.society || "";
    // Only residential listings carry a BHK; never invent one for a shop or plot.
    draft.details.bedrooms = listing.isOneRk ? "1rk" : listing.bhk ? String(listing.bhk) : "";
    draft.details.bathrooms = listing.bathrooms;
    draft.details.balconies = listing.balconies;
    draft.details.floorNumber = listing.floorNumber ?? null;
    draft.details.totalFloors = listing.totalFloors;
    draft.details.propertyAge = listing.propertyAge == null ? null : Number(listing.propertyAge);
    draft.details.propertyCondition = listing.propertyCondition || "";
    draft.details.facing = listing.facing ?? "";
    // A count that was never saved reopens empty rather than as "none".
    draft.details.coveredParking =
        listing.parkingSpaces === null
            ? null
            : listing.parking === "none"
              ? 0
              : listing.parking === "3plus"
                ? 3
                : Number(listing.parking);
    draft.area.carpetArea = listing.carpetAreaSqft ?? null;
    draft.area.plotArea = listing.areaSqft || null;
    draft.area.areaSqft = listing.areaSqft;
    draft.sale.expectedPrice = listing.saleAmountInr;
    draft.sale.pricePerSqft =
        listing.saleAmountInr && listing.areaSqft
            ? Math.round(listing.saleAmountInr / listing.areaSqft)
            : null;
    draft.rent.monthlyRent = listing.rentAmountInr;
    draft.sale.maintenanceCharge = listing.maintenanceInr;
    draft.rent.maintenanceAmount = listing.maintenanceInr;
    draft.rent.securityDeposit = listing.securityDeposit;
    draft.rent.securityDepositMode = listing.securityDepositMode ?? "months_of_rent";
    draft.commission.sale.value = listing.commissionPercent ?? draft.commission.sale.value;
    draft.commission.rent.mode = "flat";
    draft.commission.rent.value = listing.commissionAmount ?? (portal === "owner" ? null : 0);
    draft.rent.availableFrom = listing.availableFrom?.slice(0, 10) ?? "";
    draft.furnishing.status =
        listing.furnishing === "furnished"
            ? "fully_furnished"
            : listing.furnishing === "semi"
              ? "semi_furnished"
              : listing.furnishing === "unfurnished"
                ? "unfurnished"
                : "";
    draft.amenities.society = listing.amenities;
    draft.location.nearbyPlaces = listing.nearbyPlaces ?? [];
    draft.details.commercial.suitableFor = listing.suitableFor ?? [];
    draft.details.commercial.cabins = listing.cabins ?? null;
    draft.details.commercial.meetingRooms = listing.meetingRooms ?? null;
    draft.details.commercial.workstations = listing.workstations ?? null;
    draft.details.commercial.ceilingHeightFt = listing.ceilingHeightFt ?? null;
    draft.media.videoUrl = listing.videoUrl ?? "";
    draft.media.virtualTourUrl = listing.virtualTourUrl ?? "";
    if (portal === "broker") {
        draft.owner.contactId = listing.exclusiveOwnerId || "";
        draft.owner.name = listing.ownerName || "";
        draft.owner.avatarUrl = listing.ownerAvatarUrl || undefined;
        draft.owner.phone = listing.ownerPhoneDigits || "";
    }
    draft.media.photos = listing.imageSrcs.map((url, index) => ({
        id: `existing-${index}`,
        url,
        name: `Property photo ${index + 1}`,
        tag: "other",
        isCover: index === 0,
        order: index,
        alt: listing.title,
        status: "ready",
    }));
    draft.publish.status = listing.status === "published" ? "active" : "draft";
    return draft;
}

function legacyPropertyTypeToDraft(value: MyListingPropertyType): string {
    if (value === "farmhouse") return "farm_house";
    if (value === "flat") return "apartment";
    if (value === "office") return "office_space";
    if (value === "plot") return "residential_plot";
    if (value === "agricultural") return "agricultural_land";
    return value;
}

/** Form type ↔ API `subtype`. Only `1rk` (invalid enum name) and legacy `flat` differ. */
function draftTypeToApiSubtype(value: string): string | undefined {
    if (!value) return undefined;
    return value === "1rk" ? "one_rk" : value;
}

function apiSubtypeToDraft(value: string): string {
    if (value === "one_rk") return "1rk";
    if (value === "flat") return "apartment";
    return value;
}

function draftPropertyTypeToLegacy(values: PropertyDraftValues): MyListingPropertyType {
    const value = values.basics.propertyType;
    const direct = [
        "apartment",
        "villa",
        "independent_house",
        "builder_floor",
        "penthouse",
        "shop",
        "showroom",
        "warehouse",
        "factory",
    ];
    if (direct.includes(value)) return value as MyListingPropertyType;
    if (value === "farm_house") return "farmhouse";
    if (
        ["office_space", "coworking_space", "business_center", "commercial_building"].includes(
            value,
        )
    )
        return "office";
    if (["retail_space", "restaurant_space"].includes(value)) return "shop";
    if (["godown", "industrial_shed", "cold_storage"].includes(value)) return "warehouse";
    if (
        ["residential_plot", "commercial_plot", "industrial_plot", "na_plot", "farm_land"].includes(
            value,
        )
    )
        return "plot";
    if (["agricultural_land", "orchard", "poultry_farm"].includes(value)) return "agricultural";
    return "apartment";
}

function draftToLegacyInput(
    values: PropertyDraftValues,
    photoFilesRef: MutableRefObject<Map<string, File>>,
): CreateMyListingInput {
    const propertyType = draftPropertyTypeToLegacy(values);
    // "10+" (Quick add) parsed as NaN and saved as no BHK at all; keep it as
    // the lowest true count. Titles already read "5+ BHK" from 5 up.
    const bhk =
        values.details.bedrooms === "1rk"
            ? 1
            : values.details.bedrooms === "10_plus"
              ? 10
              : Number(values.details.bedrooms) || 0;
    const usablePhotos = values.media.photos.filter(isUsablePropertyPhoto);
    const imageSrcs = usablePhotos.map((photo) => photo.url);
    const photoFiles = usablePhotos
        .map((photo) => photoFilesRef.current.get(photo.url) ?? photoFilesRef.current.get(photo.id))
        .filter((file): file is File => Boolean(file));
    const listingFor = values.basics.listingFor;
    const transactionType =
        listingFor === "sell" ? "sale" : listingFor === "both" ? "both" : "rent";
    const fullAddress = resolveFullAddress(values.location);
    const generatedTitle =
        buildBasicsSuggestedTitle({
            bedrooms: values.details.bedrooms,
            propertyType: values.basics.propertyType,
            locality: values.location.locality,
            city: values.location.city,
        }) ||
        [
            bhk ? `${bhk} BHK` : null,
            toLabel(values.basics.propertyType),
            values.location.locality
                ? `in ${values.location.locality}, ${values.location.city}`
                : null,
        ]
            .filter(Boolean)
            .join(" ");
    const amenities = Object.values(values.amenities).flat();
    // Left empty is not "no parking": saving 0 showed "Parking: None" on
    // listings where nobody answered.
    const parking = values.details.coveredParking;
    return {
        transactionType,
        category: values.basics.category,
        propertyType,
        subtype: draftTypeToApiSubtype(values.basics.propertyType),
        bhk,
        isOneRk: values.details.bedrooms === "1rk",
        title: values.basics.title.trim() || generatedTitle,
        locality: values.location.locality,
        city: values.location.city,
        state: values.location.state,
        address: values.location.streetOrRoad || fullAddress,
        pinCode: values.location.pincode,
        landmark: values.location.landmark,
        // stripHidden drops projectOrSociety for non-gated plots.
        society: values.location.projectOrSociety ?? "",
        unitNumber: values.location.unitNumber ?? "",
        streetOrRoad: values.location.streetOrRoad ?? "",
        fullAddress,
        carpetAreaSqft: values.area.carpetArea ?? null,
        propertyAge: values.details.propertyAge ?? null,
        propertyCondition: values.details.propertyCondition ?? "",
        saleAmountInr:
            transactionType === "sale" || transactionType === "both"
                ? values.sale.expectedPrice
                : null,
        rentAmountInr:
            transactionType === "rent" || transactionType === "both"
                ? values.rent.monthlyRent
                : null,
        areaSqft: values.area.areaSqft,
        furnishing:
            values.furnishing.status === "fully_furnished"
                ? "furnished"
                : values.furnishing.status === "semi_furnished"
                  ? "semi"
                  : values.furnishing.status === "unfurnished"
                    ? "unfurnished"
                    : "",
        imageSrcs,
        photoFiles,
        bathrooms: values.details.bathrooms,
        balconies: values.details.balconies,
        floorNumber: values.details.floorNumber,
        totalFloors: values.details.totalFloors,
        facing: (values.details.facing || null) as CreateMyListingInput["facing"],
        parking:
            parking == null
                ? null
                : parking <= 0
                  ? "none"
                  : parking === 1
                    ? "1"
                    : parking === 2
                      ? "2"
                      : "3plus",
        maintenanceInr: values.sale.maintenanceCharge ?? values.rent.maintenanceAmount ?? null,
        availableFrom:
            transactionType === "rent" || transactionType === "both"
                ? values.rent.availableFrom || null
                : null,
        securityDeposit:
            transactionType === "rent" || transactionType === "both"
                ? values.rent.securityDeposit
                : null,
        securityDepositMode:
            transactionType === "rent" || transactionType === "both"
                ? values.rent.securityDepositMode
                : null,
        commissionPercent:
            transactionType === "sale" || transactionType === "both"
                ? values.commission.sale.value
                : null,
        commissionAmount:
            transactionType === "rent" || transactionType === "both"
                ? values.commission.rent.value
                : null,
        description: values.basics.description,
        amenities,
        nearbyPlaces: values.location.nearbyPlaces ?? [],
        suitableFor: values.details.commercial.suitableFor ?? [],
        cabins: values.details.commercial.cabins ?? null,
        meetingRooms: values.details.commercial.meetingRooms ?? null,
        workstations: values.details.commercial.workstations ?? null,
        ceilingHeightFt: values.details.commercial.ceilingHeightFt ?? null,
        videoUrl: values.media.videoUrl?.trim() || "",
        virtualTourUrl: values.media.virtualTourUrl?.trim() || "",
        publish: values.publish.status === "active",
        exclusiveOwnerId: values.owner.contactId.trim() || null,
    };
}

/** Scroll to and focus a form control by its draft path (e.g. `rent.availableFrom`). */
function focusFieldByPath(path: string): boolean {
    const id = path.replace(/\./g, "-");
    const byId = document.getElementById(id);
    const byName = document.querySelector<HTMLElement>(`[name="${CSS.escape(path)}"]`);
    const byLabel = document.querySelector<HTMLElement>(`[aria-labelledby="${id}-label"]`);
    const root = byId ?? byName ?? byLabel;
    if (!root) return false;

    // Reveal collapsed sections before scrolling to a validation error.
    let section = root.closest("details");
    while (section) {
        section.open = true;
        section = section.parentElement?.closest("details") ?? null;
    }
    scrollPropertyFormField(root);
    const focusable = root.matches("input, select, textarea, button, [tabindex]")
        ? root
        : root.querySelector<HTMLElement>("input, select, textarea, button, [tabindex]");
    focusable?.focus({ preventScroll: true });
    return true;
}

const QUICK_ADD_ERROR_FIELDS = [
    ...QUICK_ADD_VALIDATION_FIELDS,
] as readonly FieldPath<PropertyDraftValues>[];

/** Field-level validation for Quick add — same inline errors as Full details. */
function validateQuickAdd(
    methods: ReturnType<typeof useForm<PropertyDraftValues>>,
    values: PropertyDraftValues,
    portal: "broker" | "owner",
    intent: "draft" | "publish",
): boolean {
    methods.clearErrors([...QUICK_ADD_ERROR_FIELDS]);
    const issues = quickAddValidationIssues(values, portal, intent);

    if (!issues.length) return true;

    for (const issue of issues) {
        methods.setError(issue.path as FieldPath<PropertyDraftValues>, {
            type: "quick",
            message: issue.message,
        });
    }
    const firstPath = issues[0]!.path;
    requestAnimationFrame(() => {
        focusFieldByPath(firstPath);
    });
    return false;
}
