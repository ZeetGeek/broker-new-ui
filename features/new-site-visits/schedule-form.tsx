"use client";

import { type FormEvent, useEffect, useId, useMemo, useState } from "react";

import type { BookableLead, BrokerVisit } from "@/lib/api/site-visits";
import { formatPersonName } from "@/lib/format/person-name";
import { MAX_CHARS } from "@/lib/validation/text-limits";
import { formatVisitDate, formatVisitTime, inputValueInIst } from "@/lib/visits/time";

import { EmptyState } from "@/components/empty-state";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { CharacterCount } from "@/components/shared/character-count";
import { revealDrawerSections } from "@/components/shared/drawer-section";
import { DrawerLoading, DrawerSkeletonField } from "@/components/shared/drawer-skeleton";
import {
    Bell,
    Briefcase,
    Building2,
    CalendarPlus,
    Clock,
    RefreshCw,
} from "@/components/shared/icons";
import { mapFilterPersonToPicker } from "@/components/shared/map-to-people-picker-person";
import { mapVisitLeadPropertyToPicker } from "@/components/shared/map-to-property-picker-property";
import { PeopleInlineSelect } from "@/components/shared/people-inline-select";
import { PropertyCoverImage } from "@/components/shared/property-cover-image";
import { PropertyPickerField } from "@/components/shared/property-picker";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

import {
    FORM_SECTIONS_CLASS,
    WizardSection,
} from "@/features/properties/property-form/form-fields";

import {
    bookableDates,
    draftForLead,
    DURATION_CHIPS,
    isTimeTaken,
    remindersForStart,
    rescheduleDraft,
    upcomingStarts,
    validateVisitDraft,
    type VisitDraft,
    visitErrorMessage,
} from "./model";
import { TimeChips } from "./time-chips";
import { useBookableLeads, useFreeTimes, useVisitMutations } from "./use-visits";
import { VisitOverlay } from "./visit-overlay";
import { VisitDatePicker } from "./visit-pickers";
import { VisitReminderPicker } from "./visit-reminder-picker";

import styles from "./visits.module.css";

function RescheduleVisitSummary({ visit }: { visit: BrokerVisit }) {
    const locality = visit.locality.trim();
    const city = visit.city.trim();
    const location =
        locality.toLowerCase() === city.toLowerCase()
            ? city
            : [locality, city].filter(Boolean).join(", ");
    const client = formatPersonName(visit.clientName);
    const owner = formatPersonName(visit.ownerName);

    return (
        <div className={styles.rescheduleSummary}>
            <div className={styles.rescheduleProperty}>
                <PropertyCoverImage src={visit.coverImage} alt="" size={64} />
                <div className="min-inline-0">
                    <p className="body-sm font-semibold text-ink">{visit.propertyTitle}</p>
                    {location && <p className="body-xs text-ink-muted">{location}</p>}
                </div>
            </div>
            <ul className={styles.reschedulePeople} aria-label="Visit contacts">
                <li className={styles.reschedulePerson}>
                    <UserAvatar
                        name={visit.clientName}
                        imageUrl={visit.clientAvatarUrl ?? undefined}
                        size="xs"
                    />
                    <div className="min-inline-0">
                        <p className="body-xs text-ink-muted">Client</p>
                        <p className="body-sm font-medium text-ink">{client}</p>
                    </div>
                </li>
                <li className={styles.reschedulePerson}>
                    {owner ? (
                        <UserAvatar
                            name={visit.ownerName ?? owner}
                            imageUrl={visit.ownerAvatarUrl ?? undefined}
                            size="xs"
                        />
                    ) : (
                        <span className={styles.rescheduleOwnerIcon} aria-hidden>
                            <Building2 />
                        </span>
                    )}
                    <div className="min-inline-0">
                        <p className="body-xs text-ink-muted">Owner</p>
                        <p className="body-sm font-medium text-ink">
                            {owner || (visit.isExclusive ? "Your listing" : "Not available")}
                        </p>
                    </div>
                </li>
            </ul>
            <p className={styles.rescheduleCurrentTime}>
                <Clock aria-hidden className="shrink-0 block-4 inline-4" />
                <span>
                    Current visit:{" "}
                    <time dateTime={visit.startsAt}>
                        {formatVisitDate(visit.startsAt)}, {formatVisitTime(visit.startsAt)} IST
                    </time>
                </span>
            </p>
        </div>
    );
}

/**
 * Book a visit, or move one (`visit`). Client → property → length → date →
 * a free start time from the server, so a time shown is a time that books.
 */
export function ScheduleForm({
    visit,
    intent,
    intentMissed = false,
    lockedLeadId,
    onDone,
    onBack,
}: {
    visit?: BrokerVisit;
    intent?: BookableLead | null;
    intentMissed?: boolean;
    lockedLeadId?: string;
    onDone: () => void;
    onBack: () => void;
}) {
    const formId = useId();
    const [openedAt] = useState(() => Date.now());
    const [now, setNow] = useState(openedAt);
    useEffect(() => {
        const timer = window.setInterval(() => setNow(Date.now()), 15_000);
        return () => window.clearInterval(timer);
    }, []);
    const dates = useMemo(() => bookableDates(openedAt), [openedAt]);
    const [initial] = useState<VisitDraft>(() => {
        if (visit) return rescheduleDraft(visit, openedAt);
        return { ...draftForLead(intent), date: dates[0] };
    });
    const [draft, setDraft] = useState(initial);
    const [submitted, setSubmitted] = useState(false);
    const [saveError, setSaveError] = useState("");
    const leadsQuery = useBookableLeads();
    const { book, reschedule, updateReminders } = useVisitMutations();
    const busy = book.isPending || reschedule.isPending || updateReminders.isPending;
    const leads = useMemo(() => leadsQuery.data ?? [], [leadsQuery.data]);

    const clientPeople = useMemo(
        () =>
            [...new Map(leads.map((lead) => [lead.clientId, lead])).values()]
                .map((lead) =>
                    mapFilterPersonToPicker({ id: lead.clientId, name: lead.clientName }, "client"),
                )
                .sort((a, b) => a.name.localeCompare(b.name)),
        [leads],
    );
    const clientLeads = leads.filter((lead) => lead.clientId === draft.clientId);
    const propertyPickerRows = useMemo(
        () =>
            clientLeads.map((lead) =>
                mapVisitLeadPropertyToPicker({
                    propertyId: lead.propertyId,
                    propertyTitle: lead.propertyTitle,
                }),
            ),
        [clientLeads],
    );

    const free = useFreeTimes(
        draft.propertyId && draft.leadId && draft.durationMinutes && draft.date
            ? {
                  propertyId: draft.propertyId,
                  leadId: draft.leadId,
                  date: draft.date,
                  durationMinutes: draft.durationMinutes,
                  excludeShowingId: visit?.id,
              }
            : null,
    );

    const patch = (next: Partial<VisitDraft>) => {
        setSaveError("");
        setDraft((current) => ({ ...current, ...next }));
    };
    const chooseClient = (clientId: string) => {
        const own = leads.filter((lead) => lead.clientId === clientId);
        const only = own.length === 1 ? own[0] : undefined;
        patch({
            clientId,
            propertyId: only?.propertyId ?? "",
            leadId: only?.leadId ?? "",
            startAt: "",
        });
    };
    const chooseProperty = (propertyId: string) => {
        const lead = clientLeads.find((item) => item.propertyId === propertyId);
        patch({ propertyId, leadId: lead?.leadId ?? "", startAt: "" });
    };

    const chooseStart = (startAt: string) => {
        const current = Date.now();
        // Keep the visit's own reminders while its time is unchanged; for a new
        // time, drop any that have already passed so none fires straight away.
        patch({
            startAt,
            ...(startAt === visit?.startsAt
                ? {}
                : { reminders: remindersForStart(draft.reminders, startAt, current) }),
        });
    };

    const errors = validateVisitDraft(draft, now, visit?.startsAt);
    const dirty = JSON.stringify(draft) !== JSON.stringify(initial);

    const submit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (busy) return;
        if (lockedLeadId && draft.leadId !== lockedLeadId) {
            setSaveError(
                "This visit must use the deal you chose. Close this form and open it again.",
            );
            return;
        }
        setSubmitted(true);
        // Check against the clock at submit, not the last tick.
        const valid =
            Object.keys(validateVisitDraft(draft, Date.now(), visit?.startsAt)).length === 0;
        if (!valid || !draft.durationMinutes) {
            revealDrawerSections(event.currentTarget);
            const form = event.currentTarget;
            requestAnimationFrame(() =>
                form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus(),
            );
            return;
        }
        const notes = draft.notes.trim();
        try {
            const onlyReminders =
                !!visit &&
                draft.startAt === visit.startsAt &&
                draft.durationMinutes === visit.durationMinutes &&
                notes === visit.notes.trim();
            if (visit && onlyReminders) {
                await updateReminders.mutateAsync({ id: visit.id, reminders: draft.reminders });
                toast.success("Reminders updated");
            } else if (visit) {
                await reschedule.mutateAsync({
                    id: visit.id,
                    startAt: draft.startAt,
                    durationMinutes: draft.durationMinutes,
                    notes,
                    reminders: draft.reminders,
                });
                toast.message("visit-rescheduled");
            } else {
                await book.mutateAsync({
                    propertyId: draft.propertyId,
                    leadId: draft.leadId,
                    startAt: draft.startAt,
                    durationMinutes: draft.durationMinutes,
                    ...(notes ? { notes } : {}),
                    reminders: draft.reminders,
                });
                toast.message("visit-booked", {
                    description: "Your visit is saved for the selected time.",
                });
            }
            onDone();
        } catch (error) {
            setSaveError(visitErrorMessage(error));
            // Keep what was entered; drop the time only if someone took it meanwhile.
            if (isTimeTaken(error)) setDraft((current) => ({ ...current, startAt: "" }));
            void free.refetch();
        }
    };

    const show = (key: keyof VisitDraft) => (submitted ? errors[key] : undefined);
    const noLeads = !visit && leadsQuery.isSuccess && leads.length === 0;
    const loadingLeads = !visit && leadsQuery.isPending;

    if (noLeads || (!visit && leadsQuery.isError && leads.length === 0)) {
        return (
            <VisitOverlay
                title="Schedule a visit"
                onClose={onBack}
                dirty={dirty}
                footer={(close) => <AppModalFooter secondaryLabel="Close" onSecondary={close} />}
            >
                <EmptyState
                    size="card"
                    icon={leadsQuery.isError ? RefreshCw : CalendarPlus}
                    variant={leadsQuery.isError ? "error" : "default"}
                    heading={
                        leadsQuery.isError ? "Couldn't load clients" : "No deals ready for a visit"
                    }
                    description={
                        leadsQuery.isError
                            ? "Check your internet and try again."
                            : "Add a client to one of your listings in the Pipeline, then come back."
                    }
                    action={
                        leadsQuery.isError
                            ? {
                                  label: "Try again",
                                  icon: RefreshCw,
                                  onClick: () => void leadsQuery.refetch(),
                                  disabled: leadsQuery.isFetching,
                              }
                            : { label: "View pipeline", icon: Briefcase, href: "/broker/pipeline" }
                    }
                />
            </VisitOverlay>
        );
    }

    return (
        <VisitOverlay
            title={visit ? "Reschedule visit" : "Schedule a visit"}
            className={visit ? styles.rescheduleDrawer : undefined}
            onClose={onBack}
            busy={busy}
            dirty={dirty}
            error={saveError}
            footer={(close) => (
                <AppModalFooter
                    secondaryLabel="Cancel"
                    secondaryVariant="outline"
                    secondaryDisabled={busy}
                    onSecondary={close}
                    primaryLabel={busy ? "Saving…" : visit ? "Save new time" : "Schedule visit"}
                    primaryVariant="accent"
                    primaryType="submit"
                    primaryFormId={formId}
                    primaryDisabled={busy || loadingLeads}
                    primaryLoading={busy}
                />
            )}
        >
            <form id={formId} onSubmit={submit} noValidate>
                <fieldset disabled={busy} className="m-0 border-0 p-0 min-inline-0">
                    <div className={FORM_SECTIONS_CLASS}>
                        {intentMissed && (
                            <p role="alert" className={styles.conflict}>
                                You can’t schedule a visit for this deal. Choose a client with an
                                open deal on one of your listings.
                            </p>
                        )}
                        <WizardSection
                            title={visit ? "Visit summary" : "Client and property"}
                            description={
                                visit ? undefined : "Choose the client, then their property."
                            }
                        >
                            {visit ? (
                                <RescheduleVisitSummary visit={visit} />
                            ) : loadingLeads ? (
                                <DrawerLoading label="Loading clients and properties">
                                    <div className="grid gap-4">
                                        <DrawerSkeletonField />
                                        <DrawerSkeletonField />
                                    </div>
                                </DrawerLoading>
                            ) : (
                                <div className="flex flex-col gap-4">
                                    <div className={styles.field}>
                                        <label
                                            htmlFor={`${formId}-client`}
                                            className="text-sm font-semibold text-ink"
                                        >
                                            Client
                                            <span
                                                aria-label="required"
                                                className="ms-1 text-danger"
                                            >
                                                *
                                            </span>
                                        </label>
                                        <PeopleInlineSelect
                                            id={`${formId}-client`}
                                            lockedScope="client"
                                            people={clientPeople}
                                            value={draft.clientId || null}
                                            onValueChange={(id) => chooseClient(id ?? "")}
                                            disabled={Boolean(lockedLeadId) || busy}
                                            errorText={show("clientId")}
                                            placeholder="Choose a client"
                                            size="md"
                                        />
                                    </div>
                                    <div className={`${styles.field} ${styles.propertyField}`}>
                                        <label
                                            htmlFor={`${formId}-property`}
                                            className="text-sm font-semibold text-ink"
                                        >
                                            Property
                                            <span
                                                aria-label="required"
                                                className="ms-1 text-danger"
                                            >
                                                *
                                            </span>
                                        </label>
                                        <PropertyPickerField
                                            id={`${formId}-property`}
                                            properties={propertyPickerRows}
                                            value={draft.propertyId || null}
                                            onConfirm={(id) => chooseProperty(id ?? "")}
                                            required
                                            disabled={
                                                Boolean(lockedLeadId) || busy || !draft.clientId
                                            }
                                            errorText={show("propertyId")}
                                            helperText={
                                                !draft.clientId
                                                    ? "Choose a client first to see properties."
                                                    : undefined
                                            }
                                            placeholder="Choose a property"
                                            triggerSize="md"
                                        />
                                    </div>
                                </div>
                            )}
                        </WizardSection>

                        {!noLeads && (
                            <WizardSection
                                title="Visit date and time"
                                description="Choose the length, date, and start time. Times are in IST."
                            >
                                <div className="flex flex-col gap-4">
                                    <div className={styles.field}>
                                        <span
                                            id={`${formId}-length`}
                                            className="text-sm font-semibold text-ink"
                                        >
                                            Visit length
                                            <span
                                                aria-label="required"
                                                className="ms-1 text-danger"
                                            >
                                                *
                                            </span>
                                        </span>
                                        <div
                                            role="group"
                                            aria-labelledby={`${formId}-length`}
                                            className="flex flex-wrap gap-2"
                                        >
                                            {DURATION_CHIPS.map((chip) => (
                                                <Button
                                                    key={chip.value}
                                                    type="button"
                                                    size={visit ? "sm" : "md"}
                                                    variant={
                                                        draft.durationMinutes === chip.value
                                                            ? "accent"
                                                            : "outline"
                                                    }
                                                    aria-pressed={
                                                        draft.durationMinutes === chip.value
                                                    }
                                                    aria-invalid={
                                                        Boolean(show("durationMinutes")) ||
                                                        undefined
                                                    }
                                                    onClick={() =>
                                                        patch({
                                                            durationMinutes: chip.value,
                                                            startAt: "",
                                                        })
                                                    }
                                                >
                                                    <Clock aria-hidden />
                                                    {chip.label}
                                                </Button>
                                            ))}
                                        </div>
                                        {show("durationMinutes") && (
                                            <p role="alert" className={styles.fieldError}>
                                                {show("durationMinutes")}
                                            </p>
                                        )}
                                    </div>
                                    <div className={styles.field}>
                                        <label
                                            htmlFor={`${formId}-date`}
                                            className="text-sm font-semibold text-ink"
                                        >
                                            Visit date
                                            <span
                                                aria-label="required"
                                                className="ms-1 text-danger"
                                            >
                                                *
                                            </span>
                                        </label>
                                        <VisitDatePicker
                                            id={`${formId}-date`}
                                            value={draft.date}
                                            minDate={dates[0]}
                                            maxDate={dates[dates.length - 1]}
                                            onChange={(date) => patch({ date, startAt: "" })}
                                            disabled={busy}
                                            error={show("date")}
                                        />
                                    </div>
                                    <div className={styles.field}>
                                        <span
                                            id={`${formId}-start`}
                                            className="text-sm font-semibold text-ink"
                                        >
                                            Available start time (IST)
                                            <span
                                                aria-label="required"
                                                className="ms-1 text-danger"
                                            >
                                                *
                                            </span>
                                        </span>
                                        <TimeChips
                                            labelledBy={`${formId}-start`}
                                            ready={Boolean(
                                                draft.leadId && draft.durationMinutes && draft.date,
                                            )}
                                            loading={free.isPending}
                                            failed={free.isError}
                                            onRetry={() => void free.refetch()}
                                            starts={upcomingStarts(free.data ?? [], now)}
                                            value={draft.startAt}
                                            onChange={chooseStart}
                                            invalid={Boolean(show("startAt"))}
                                        />
                                        {show("startAt") && (
                                            <p role="alert" className={styles.fieldError}>
                                                {show("startAt")}
                                            </p>
                                        )}
                                    </div>
                                </div>
                            </WizardSection>
                        )}

                        {!noLeads && (
                            <WizardSection
                                title="Reminders"
                                description="Choose when to be reminded."
                            >
                                <div className="flex flex-col gap-4">
                                    {draft.date && draft.startAt ? (
                                        <VisitReminderPicker
                                            reminders={draft.reminders}
                                            date={draft.date}
                                            startTime={inputValueInIst(draft.startAt).slice(11)}
                                            now={now}
                                            onChange={(reminders) => patch({ reminders })}
                                            disabled={busy}
                                            compact={Boolean(visit)}
                                        />
                                    ) : (
                                        <p className={styles.reminderHint}>
                                            <Bell
                                                aria-hidden="true"
                                                className="shrink-0 block-4 inline-4"
                                            />
                                            Choose a start time first to set a reminder.
                                        </p>
                                    )}
                                    {draft.date && draft.startAt && show("reminders") && (
                                        <p role="alert" className={styles.fieldError}>
                                            {show("reminders")}
                                        </p>
                                    )}
                                </div>
                            </WizardSection>
                        )}

                        {!noLeads && (
                            <WizardSection
                                title="Visit notes"
                                description="Add a meeting point or useful detail."
                            >
                                <div className={styles.field}>
                                    <label
                                        htmlFor={`${formId}-notes`}
                                        className="text-sm font-semibold text-ink"
                                    >
                                        Notes (optional)
                                    </label>
                                    <Textarea
                                        id={`${formId}-notes`}
                                        className={styles.notesInput}
                                        value={draft.notes}
                                        onChange={(event) => patch({ notes: event.target.value })}
                                        maxLength={MAX_CHARS.visitNote}
                                        rows={3}
                                        placeholder="e.g. Meet at the main gate"
                                        aria-invalid={Boolean(show("notes")) || undefined}
                                        aria-describedby={`${formId}-notes-count`}
                                    />
                                    <CharacterCount
                                        id={`${formId}-notes-count`}
                                        value={draft.notes}
                                        maxChars={MAX_CHARS.visitNote}
                                    />
                                    {show("notes") && (
                                        <p role="alert" className={styles.fieldError}>
                                            {show("notes")}
                                        </p>
                                    )}
                                </div>
                            </WizardSection>
                        )}
                    </div>
                </fieldset>
            </form>
        </VisitOverlay>
    );
}
