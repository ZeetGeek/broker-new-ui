"use client";
import { useRef, useState } from "react";

import type { BrokerVisit } from "@/lib/api/site-visits";
import { formatVisitDate, formatVisitTime } from "@/lib/visits/time";
import { useMobileMenu } from "@/hooks/use-mobile-menu";

import { AppModalFooter } from "@/components/shared/app-modal-footer";
import { ContactName } from "@/components/shared/contact-name";
import { DrawerSection } from "@/components/shared/drawer-section";
import { IconButton } from "@/components/shared/icon-button";
import {
    CalendarDays,
    CalendarPlus,
    Clock,
    MapPin,
    MoreHorizontal,
    Plus,
} from "@/components/shared/icons";
import {
    mobileActionClass,
    MobileActionDrawer,
    mobileActionGroupClass,
} from "@/components/shared/mobile-action-drawer";
import { UserAvatar } from "@/components/shared/user-avatar";
import { WorkflowLink as Link } from "@/components/shared/workflow-link";
import { Button } from "@/components/ui/button";

import { getVisitActions, visitDurationLabel, visitState } from "./model";
import { VISIT_ACTIONS } from "./visit-actions";
import { VisitOverlay } from "./visit-overlay";
import { VisitStatusBadge } from "./visit-status";

import styles from "./visits.module.css";

export type VisitIntent = "completed" | "not_attended" | "cancelled";

const CONFIRM_COPY: Record<VisitIntent, { title: string; description: string; action: string }> = {
    completed: {
        title: "Mark visit as completed?",
        description: "The client came and saw the property. The deal stays in its stage.",
        action: "Mark completed",
    },
    not_attended: {
        title: "Mark visit as not attended?",
        description: "The visit stays in your history. You can schedule another visit later.",
        action: "Mark not attended",
    },
    cancelled: {
        title: "Cancel this visit?",
        description: "The time opens up for other visits. The visit stays in your history.",
        action: "Cancel visit",
    },
};

export function AttendanceConfirmation({
    visit,
    intent,
    busy,
    error,
    onClose,
    onConfirm,
}: {
    visit: BrokerVisit;
    intent: VisitIntent;
    busy: boolean;
    error: string;
    onClose: () => void;
    onConfirm: () => Promise<void>;
}) {
    const copy = CONFIRM_COPY[intent];
    const correcting = visit.status === "completed" || visit.status === "no_show";
    return (
        <VisitOverlay
            compact
            title={
                correcting
                    ? `Change to ${intent === "completed" ? "completed" : "not attended"}?`
                    : intent === "cancelled"
                      ? `Cancel visit with ${visit.clientName}?`
                      : copy.title
            }
            description={correcting ? "Correct what happened at this visit." : copy.description}
            busy={busy}
            onClose={onClose}
            error={error}
            footer={(close) => (
                <AppModalFooter
                    secondaryLabel={intent === "cancelled" ? "Keep visit" : "Go back"}
                    secondaryVariant="outline"
                    secondaryDisabled={busy}
                    onSecondary={close}
                    primaryLabel={busy ? "Saving…" : copy.action}
                    primaryVariant={intent === "cancelled" ? "destructive" : "accent"}
                    primaryDisabled={busy}
                    primaryLoading={busy}
                    onPrimary={() => void onConfirm()}
                />
            )}
        >
            <div className={styles.confirmSummary}>
                <strong>
                    <ContactName
                        name={visit.clientName}
                        contactId={visit.clientId}
                        contactType="buyer"
                    />
                </strong>
                <span>
                    {visit.propertyTitle} · {visit.locality}
                </span>
                <span>
                    {formatVisitDate(visit.startsAt)} · {formatVisitTime(visit.startsAt)} –{" "}
                    {formatVisitTime(visit.endsAt)} IST
                </span>
            </div>
        </VisitOverlay>
    );
}

export function VisitDetail({
    visit,
    now,
    busy,
    onBack,
    onConfirm,
    onReschedule,
    onScheduleAnother,
}: {
    visit: BrokerVisit;
    now: number;
    busy: boolean;
    onBack: () => void;
    onConfirm: (intent: VisitIntent) => void;
    onReschedule: () => void;
    onScheduleAnother: () => void;
}) {
    const mobile = useMobileMenu();
    const [actionsOpen, setActionsOpen] = useState(false);
    const pendingAction = useRef<(() => void) | null>(null);
    const state = visitState(visit, now);
    const waitingForOwner = visit.status === "scheduled" && !visit.isExclusive;
    const primary = (action: string) => action === "completed" || action === "reschedule";
    const followUpHref = `/broker/tasks?${new URLSearchParams({
        view: "create",
        visitClient: visit.clientId,
        visitProperty: visit.propertyId,
        visitTitle: `Follow up with ${visit.clientName} after ${visit.propertyTitle}`,
    })}`;
    const visitActions = getVisitActions(visit, now).sort((a, b) => {
        const rank = (action: keyof typeof VISIT_ACTIONS) =>
            VISIT_ACTIONS[action].danger ? 0 : primary(action) ? 2 : 1;
        return rank(a) - rank(b);
    });
    const footerActions = mobile ? visitActions.filter(primary) : visitActions;
    const menuActions = visitActions.filter((action) => !primary(action) && action !== "view");
    const relatedActions = (
        <>
            {visit.isExclusive && (
                <Button size="sm" variant="outline" disabled={busy} onClick={onScheduleAnother}>
                    <CalendarPlus aria-hidden />
                    Schedule another visit
                </Button>
            )}
            <Button
                size="sm"
                variant="outline"
                disabled={busy}
                render={<Link href={followUpHref} />}
            >
                <Plus aria-hidden />
                Add follow-up task
            </Button>
        </>
    );
    function runVisitAction(action: keyof typeof VISIT_ACTIONS) {
        if (action === "reschedule") onReschedule();
        else if (action === "view") onBack();
        else onConfirm(action);
    }
    function selectAction(action: () => void) {
        pendingAction.current = action;
        setActionsOpen(false);
    }
    return (
        <VisitOverlay
            title="Visit details"
            busy={busy}
            onClose={onBack}
            headerActions={
                mobile && menuActions.length > 0 ? (
                    <MobileActionDrawer
                        open={actionsOpen}
                        onOpenChange={setActionsOpen}
                        onOpenChangeComplete={(open) => {
                            if (open) return;
                            const action = pendingAction.current;
                            pendingAction.current = null;
                            action?.();
                        }}
                        title="Visit actions"
                        trigger={
                            <IconButton size="md" disabled={busy} aria-label="Visit actions">
                                <MoreHorizontal aria-hidden />
                            </IconButton>
                        }
                    >
                        <div className={mobileActionGroupClass}>
                            {menuActions.map((action) => {
                                const { label, icon: Icon, danger } = VISIT_ACTIONS[action];
                                return (
                                    <button
                                        key={action}
                                        type="button"
                                        className={mobileActionClass}
                                        data-destructive={danger || undefined}
                                        disabled={busy}
                                        onClick={() => selectAction(() => runVisitAction(action))}
                                    >
                                        <Icon aria-hidden />
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </MobileActionDrawer>
                ) : undefined
            }
            footer={
                mobile && footerActions.length === 0
                    ? undefined
                    : () => (
                          <AppModalFooter
                              className={mobile ? styles.detailButtonGrid : styles.detailFooter}
                          >
                              {!mobile && relatedActions}
                              {footerActions.map((action) => {
                                  const { label, icon: Icon, danger } = VISIT_ACTIONS[action];
                                  return (
                                      <Button
                                          key={action}
                                          size="sm"
                                          className={danger ? styles.detailFooterDanger : undefined}
                                          disabled={busy}
                                          variant={
                                              danger
                                                  ? "ghost"
                                                  : primary(action)
                                                    ? "accent"
                                                    : "outline"
                                          }
                                          onClick={() => runVisitAction(action)}
                                      >
                                          <Icon aria-hidden />
                                          {action === "view" ? "Close" : label}
                                      </Button>
                                  );
                              })}
                          </AppModalFooter>
                      )
            }
        >
            <div className="flex flex-col min-inline-0">
                <DrawerSection title="Property" description="The property for this visit.">
                    <div className="flex flex-col gap-4">
                        <div className={styles.detailProperty}>
                            <div>
                                <h2>{visit.propertyTitle}</h2>
                                <p>
                                    {visit.locality}
                                    {visit.city && visit.city !== visit.locality
                                        ? `, ${visit.city}`
                                        : ""}
                                </p>
                            </div>
                            <VisitStatusBadge state={state} />
                        </div>
                        {waitingForOwner && (
                            <p className={styles.muted}>
                                Waiting for the owner to confirm this time.
                            </p>
                        )}
                    </div>
                </DrawerSection>
                {state === "needs_update" && (
                    <div className={styles.attendancePrompt}>
                        <Clock aria-hidden />
                        <div>
                            <strong>Did this visit happen?</strong>
                            <p>The visit time has ended. Mark what happened, or move it.</p>
                        </div>
                    </div>
                )}
                <DrawerSection
                    title="Visit date and time"
                    description="Check when the visit starts and how long it lasts."
                >
                    <section className={styles.detailSchedule} aria-label="Visit date and time">
                        <div>
                            <CalendarDays aria-hidden />
                            <div>
                                <span>Visit date</span>
                                <time dateTime={visit.startsAt}>
                                    {formatVisitDate(visit.startsAt)}
                                </time>
                            </div>
                        </div>
                        <div>
                            <Clock aria-hidden />
                            <div>
                                <span>{visitDurationLabel(visit.durationMinutes)} · IST</span>
                                <p>
                                    {formatVisitTime(visit.startsAt)} –{" "}
                                    {formatVisitTime(visit.endsAt)}
                                </p>
                            </div>
                        </div>
                    </section>
                </DrawerSection>
                <DrawerSection
                    title="Client and place"
                    description="See who is visiting and where to meet."
                >
                    <section className={styles.detailGroup} aria-label="Client and place">
                        <div className={styles.detailLine}>
                            <UserAvatar
                                name={visit.clientName}
                                imageUrl={visit.clientAvatarUrl ?? undefined}
                                size="sm"
                            />
                            <div>
                                <span>Client</span>
                                <strong>
                                    <ContactName
                                        name={visit.clientName}
                                        contactId={visit.clientId}
                                        contactType="buyer"
                                    />
                                </strong>
                            </div>
                        </div>
                        <div className={`${styles.detailLine} ${styles.detailMeetingPoint}`}>
                            <span className={styles.meetingPointIcon} aria-hidden>
                                <MapPin />
                            </span>
                            <div>
                                <span>Place</span>
                                <strong>
                                    {visit.locality}
                                    {visit.city && visit.city !== visit.locality
                                        ? `, ${visit.city}`
                                        : ""}
                                </strong>
                            </div>
                        </div>
                    </section>
                </DrawerSection>
                {visit.notes && (
                    <DrawerSection
                        title="Visit notes"
                        description="Preparation notes for this visit."
                    >
                        <section className={styles.detailNotes} aria-label="Visit notes">
                            <div>
                                <p className={styles.note}>{visit.notes}</p>
                            </div>
                        </section>
                    </DrawerSection>
                )}
                {mobile && (
                    <div className={`mbs-4 ${styles.detailButtonGrid}`}>{relatedActions}</div>
                )}
            </div>
        </VisitOverlay>
    );
}
