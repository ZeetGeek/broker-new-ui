"use client";

import { type FormEvent, type ReactNode, useEffect, useId, useMemo, useState } from "react";

import type { BookableLead, BrokerVisit } from "@/lib/api/site-visits";
import { formatPersonName } from "@/lib/format/person-name";
import { cn } from "@/lib/utils";
import { MAX_CHARS } from "@/lib/validation/text-limits";
import {
    formatVisitDate,
    formatVisitTime,
    formatVisitTimeRange,
    inputValueInIst,
} from "@/lib/visits/time";

import { EmptyState } from "@/components/empty-state";
import { AppModalFooter } from "@/components/shared/app-modal-footer";
import toast from "@/components/shared/app-toast";
import { CharacterCount } from "@/components/shared/character-count";
import { DrawerLoading, DrawerSkeletonField } from "@/components/shared/drawer-skeleton";
import {
    ArrowRight,
    Bell,
    Briefcase,
    Building2,
    CalendarCheck,
    CalendarPlus,
    Clock,
    MapPin,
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
    bookableDates,
    draftForLead,
    DURATION_CHIPS,
    isTimeTaken,
    remindersForStart,
    rescheduleDraft,
    upcomingStarts,
    validateVisitDraft,
    type VisitDraft,
    visitDurationLabel,
    visitErrorMessage,
} from "./model";
import { TimeChips } from "./time-chips";
import { useBookableLeads, useFreeTimes, useVisitMutations } from "./use-visits";
import { VisitOverlay } from "./visit-overlay";
import { VisitDatePicker } from "./visit-pickers";
import { VisitReminderPicker } from "./visit-reminder-picker";

import styles from "./visits.module.css";

function Required() {
    return (
        <span aria-label="required" className="ms-1 text-danger">
            *
        </span>
    );
}

const LABEL_CLASS = "text-sm font-semibold text-ink";

/** One step of the form: a plain heading, no collapse, no restated description. */
function VisitFormSection({
    title,
    meta,
    children,
}: {
    title: string;
    meta?: string;
    children: ReactNode;
}) {
    const headingId = useId();
    return (
        <section
            aria-labelledby={headingId}
            className="flex flex-col gap-4 py-6 first:pbs-0 last:pbe-0"
        >
            <div className="flex items-baseline justify-between gap-3">
                <h3 id={headingId} className="text-base font-semibold text-ink">
                    {title}
                </h3>
                {meta ? <p className="body-xs text-ink-subtle">{meta}</p> : null}
            </div>
            {children}
        </section>
    );
}

/** Visit length as three chips; the chosen one is filled. */
function DurationControl({
    labelledBy,
    value,
    invalid,
    onChange,
}: {
    labelledBy: string;
    value: number | null;
    invalid: boolean;
    onChange: (minutes: (typeof DURATION_CHIPS)[number]["value"]) => void;
}) {
    return (
        <div role="group" aria-labelledby={labelledBy} className="flex flex-wrap gap-2">
            {DURATION_CHIPS.map((chip) => (
                <Button
                    key={chip.value}
                    type="button"
                    size="md"
                    variant={value === chip.value ? "accent" : "outline"}
                    aria-pressed={value === chip.value}
                    aria-invalid={invalid || undefined}
                    onClick={() => onChange(chip.value)}
                >
                    <Clock aria-hidden />
                    {chip.label}
                </Button>
            ))}
        </div>
    );
}

/**
 * Reads back the chosen slot in words. On a reschedule it shows the old time
 * beside the new one, so the broker sees exactly what moves.
 */
function SlotReadout({
    startAt,
    durationMinutes,
    previous,
}: {
    startAt: string;
    durationMinutes: number;
    previous?: BrokerVisit;
}) {
    const moved = previous && previous.startsAt !== startAt;
    const unchanged = previous && !moved && previous.durationMinutes === durationMinutes;
    return (
        <div
            aria-live="polite"
            className="flex items-center gap-3 rounded-inner bg-brand-soft px-3.5 py-3"
        >
            <CalendarCheck aria-hidden className="shrink-0 text-brand block-5 inline-5" />
            <div className="flex flex-col gap-0.5 min-inline-0">
                {moved ? (
                    <p className="body-xs flex flex-wrap items-center gap-1.5 text-ink-muted">
                        <span className="line-through decoration-ink-subtle/60">
                            {formatVisitDate(previous.startsAt)},{" "}
                            {formatVisitTime(previous.startsAt)}
                        </span>
                        <ArrowRight aria-hidden className="block-3 inline-3" />
                        <span className="sr-only">moves to</span>
                    </p>
                ) : null}
                <p className="body-sm font-semibold text-brand-deep">
                    <time dateTime={startAt}>
                        {formatVisitDate(startAt)} ·{" "}
                        {formatVisitTimeRange(startAt, durationMinutes)}
                    </time>
                </p>
                <p className="body-xs text-brand-text">
                    {unchanged ? "Current time · " : ""}
                    {visitDurationLabel(durationMinutes)} · IST
                </p>
            </div>
        </div>
    );
}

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
        <div className="overflow-hidden rounded-card border border-border-warm shadow-xs">
            <div className="flex items-center gap-3 p-3.5 min-inline-0">
                <PropertyCoverImage
                    src={visit.coverImage}
                    propertyType={visit.propertyType || visit.propertyTitle}
                    alt=""
                    size={56}
                />
                <div className="flex flex-col gap-1 min-inline-0">
                    <p className="body-sm line-clamp-2 font-semibold text-ink">
                        {visit.propertyTitle}
                    </p>
                    {location && (
                        <p className="body-xs flex items-center gap-1 text-ink-muted">
                            <MapPin aria-hidden className="shrink-0 block-3.5 inline-3.5" />
                            <span className="truncate">{location}</span>
                        </p>
                    )}
                </div>
            </div>
            {/* Two equal columns split by a hairline, each with its role as a
                small label above the name, so who is who reads at a glance. */}
            <ul
                aria-label="Visit contacts"
                className="grid grid-cols-2 divide-x divide-border-warm border-bs border-border-warm"
            >
                <li className="flex items-center gap-2.5 px-3.5 py-3 min-inline-0">
                    <UserAvatar
                        name={visit.clientName}
                        imageUrl={visit.clientAvatarUrl ?? undefined}
                        size="xs"
                    />
                    <div className="flex flex-col min-inline-0">
                        <span className="body-xs text-ink-muted">Client</span>
                        <span className="body-sm truncate font-semibold text-ink">{client}</span>
                    </div>
                </li>
                <li className="flex items-center gap-2.5 px-3.5 py-3 min-inline-0">
                    {owner ? (
                        <UserAvatar
                            name={visit.ownerName ?? owner}
                            imageUrl={visit.ownerAvatarUrl ?? undefined}
                            size="xs"
                        />
                    ) : (
                        <span
                            aria-hidden
                            className="grid shrink-0 place-items-center rounded-full bg-surface-muted text-ink-muted block-8 inline-8"
                        >
                            <Building2 className="block-4 inline-4" />
                        </span>
                    )}
                    <div className="flex flex-col min-inline-0">
                        <span className="body-xs text-ink-muted">Owner</span>
                        <span className="body-sm truncate font-semibold text-ink">
                            {owner || (visit.isExclusive ? "Your listing" : "Not available")}
                        </span>
                    </div>
                </li>
            </ul>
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
    const [rawDraft, setDraft] = useState(initial);
    const [submitted, setSubmitted] = useState(false);
    const [saveError, setSaveError] = useState("");
    const leadsQuery = useBookableLeads();
    const { book, reschedule, updateReminders } = useVisitMutations();
    const busy = book.isPending || reschedule.isPending || updateReminders.isPending;
    const leads = useMemo(() => leadsQuery.data ?? [], [leadsQuery.data]);

    // Client and property can be chosen in either order; each list narrows to
    // the deals that match the other choice.
    const clientPeople = useMemo(
        () =>
            [
                ...new Map(
                    leads
                        .filter(
                            (lead) =>
                                !rawDraft.propertyId || lead.propertyId === rawDraft.propertyId,
                        )
                        .map((lead) => [lead.clientId, lead]),
                ).values(),
            ]
                .map((lead) =>
                    mapFilterPersonToPicker({ id: lead.clientId, name: lead.clientName }, "client"),
                )
                .sort((a, b) => a.name.localeCompare(b.name)),
        [leads, rawDraft.propertyId],
    );
    const propertyPickerRows = useMemo(
        () =>
            [
                ...new Map(
                    leads
                        .filter((lead) => !rawDraft.clientId || lead.clientId === rawDraft.clientId)
                        .map((lead) => [lead.propertyId, lead]),
                ).values(),
            ].map((lead) =>
                mapVisitLeadPropertyToPicker({
                    propertyId: lead.propertyId,
                    propertyTitle: lead.propertyTitle,
                }),
            ),
        [leads, rawDraft.clientId],
    );

    // Free times belong to the property; the client only narrows them when known.
    const free = useFreeTimes(
        rawDraft.propertyId && rawDraft.durationMinutes && rawDraft.date
            ? {
                  propertyId: rawDraft.propertyId,
                  ...(rawDraft.leadId ? { leadId: rawDraft.leadId } : {}),
                  date: rawDraft.date,
                  durationMinutes: rawDraft.durationMinutes,
                  excludeShowingId: visit?.id,
              }
            : null,
    );

    // A time picked before the client may not be free for that client: once the
    // refreshed list no longer has it, treat it as unpicked.
    const staleStart =
        !visit && !!rawDraft.startAt && !!free.data && !free.data.includes(rawDraft.startAt);
    const draft = staleStart ? { ...rawDraft, startAt: "" } : rawDraft;

    const patch = (next: Partial<VisitDraft>) => {
        setSaveError("");
        setDraft((current) => ({ ...current, ...next }));
    };
    const chooseClient = (clientId: string) => {
        const own = leads.filter((lead) => lead.clientId === clientId);
        const onProperty = own.find((lead) => lead.propertyId === draft.propertyId);
        if (onProperty) {
            // Property already chosen: keep it and the time.
            patch({ clientId, leadId: onProperty.leadId });
            return;
        }
        const only = own.length === 1 ? own[0] : undefined;
        patch({
            clientId,
            propertyId: only?.propertyId ?? "",
            leadId: only?.leadId ?? "",
            startAt: "",
        });
    };
    const chooseProperty = (propertyId: string) => {
        const onProperty = leads.filter((lead) => lead.propertyId === propertyId);
        const lead = draft.clientId
            ? onProperty.find((item) => item.clientId === draft.clientId)
            : onProperty.length === 1
              ? onProperty[0]
              : undefined;
        patch({
            propertyId,
            clientId: lead?.clientId ?? "",
            leadId: lead?.leadId ?? "",
            startAt: "",
        });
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
                    <div className="flex flex-col divide-y divide-border-warm min-inline-0">
                        {intentMissed && (
                            <p role="alert" className={cn(styles.conflict, "mbe-6")}>
                                You can’t schedule a visit for this deal. Choose a client with an
                                open deal on one of your listings.
                            </p>
                        )}
                        {visit ? (
                            <section aria-label="Visit" className="pbe-6">
                                <RescheduleVisitSummary visit={visit} />
                            </section>
                        ) : (
                            <VisitFormSection title="Client and property">
                                {loadingLeads ? (
                                    <DrawerLoading label="Loading clients and properties">
                                        <div className="grid gap-4">
                                            <DrawerSkeletonField />
                                            <DrawerSkeletonField />
                                        </div>
                                    </DrawerLoading>
                                ) : (
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div className={styles.field}>
                                            <label
                                                htmlFor={`${formId}-client`}
                                                className={LABEL_CLASS}
                                            >
                                                Client
                                                <Required />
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
                                                className={LABEL_CLASS}
                                            >
                                                Property
                                                <Required />
                                            </label>
                                            <PropertyPickerField
                                                id={`${formId}-property`}
                                                properties={propertyPickerRows}
                                                value={draft.propertyId || null}
                                                onConfirm={(id) => chooseProperty(id ?? "")}
                                                required
                                                disabled={Boolean(lockedLeadId) || busy}
                                                errorText={show("propertyId")}
                                                placeholder="Choose a property"
                                                triggerSize="md"
                                            />
                                        </div>
                                    </div>
                                )}
                            </VisitFormSection>
                        )}

                        <VisitFormSection title={visit ? "New time" : "When"} meta="Times in IST">
                            <div className={styles.field}>
                                <span id={`${formId}-length`} className={LABEL_CLASS}>
                                    Visit length
                                    <Required />
                                </span>
                                <DurationControl
                                    labelledBy={`${formId}-length`}
                                    value={draft.durationMinutes}
                                    invalid={Boolean(show("durationMinutes"))}
                                    onChange={(durationMinutes) =>
                                        patch({ durationMinutes, startAt: "" })
                                    }
                                />
                                {show("durationMinutes") && (
                                    <p role="alert" className={styles.fieldError}>
                                        {show("durationMinutes")}
                                    </p>
                                )}
                            </div>
                            <div className={styles.field}>
                                <label htmlFor={`${formId}-date`} className={LABEL_CLASS}>
                                    Visit date
                                    <Required />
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
                                <span id={`${formId}-start`} className={LABEL_CLASS}>
                                    Start time
                                    <Required />
                                </span>
                                <TimeChips
                                    labelledBy={`${formId}-start`}
                                    ready={Boolean(
                                        draft.propertyId && draft.durationMinutes && draft.date,
                                    )}
                                    loading={free.isPending}
                                    failed={free.isError}
                                    onRetry={() => void free.refetch()}
                                    starts={upcomingStarts(free.data ?? [], now)}
                                    value={draft.startAt}
                                    onChange={chooseStart}
                                    invalid={Boolean(show("startAt"))}
                                    waitingText={
                                        !draft.propertyId
                                            ? "Choose a property to see free times."
                                            : !draft.durationMinutes
                                              ? "Choose a visit length to see free times."
                                              : "Choose a date to see free times."
                                    }
                                />
                                {show("startAt") && (
                                    <p role="alert" className={styles.fieldError}>
                                        {show("startAt")}
                                    </p>
                                )}
                            </div>
                            {draft.startAt && draft.durationMinutes ? (
                                <SlotReadout
                                    startAt={draft.startAt}
                                    durationMinutes={draft.durationMinutes}
                                    previous={visit}
                                />
                            ) : null}
                        </VisitFormSection>

                        <VisitFormSection title="Remind me">
                            {draft.date && draft.startAt ? (
                                <VisitReminderPicker
                                    reminders={draft.reminders}
                                    date={draft.date}
                                    startTime={inputValueInIst(draft.startAt).slice(11)}
                                    now={now}
                                    onChange={(reminders) => patch({ reminders })}
                                    disabled={busy}
                                />
                            ) : (
                                <p className="body-sm flex items-center gap-2 text-ink-muted">
                                    <Bell
                                        aria-hidden
                                        className="shrink-0 text-ink-subtle block-4 inline-4"
                                    />
                                    Pick a start time, then choose when to be reminded.
                                </p>
                            )}
                            {draft.date && draft.startAt && show("reminders") && (
                                <p role="alert" className={styles.fieldError}>
                                    {show("reminders")}
                                </p>
                            )}
                        </VisitFormSection>

                        <VisitFormSection title="Notes" meta="Optional">
                            <div className={styles.field}>
                                <label htmlFor={`${formId}-notes`} className="sr-only">
                                    Visit notes
                                </label>
                                <Textarea
                                    id={`${formId}-notes`}
                                    className={styles.notesInput}
                                    value={draft.notes}
                                    onChange={(event) => patch({ notes: event.target.value })}
                                    maxLength={MAX_CHARS.visitNote}
                                    rows={3}
                                    placeholder="Meeting point or anything useful, e.g. Meet at the main gate"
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
                        </VisitFormSection>
                    </div>
                </fieldset>
            </form>
        </VisitOverlay>
    );
}
