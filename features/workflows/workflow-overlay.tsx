"use client";
import { lazy, Suspense, useRef } from "react";
import dynamic from "next/dynamic";

import type { WorkflowTarget } from "@/lib/workflows/target";

import { AppModal } from "@/components/shared/app-modal";
import { DrawerRecordSkeleton } from "@/components/shared/drawer-skeleton";
import { useWorkflowState } from "@/components/shared/workflow-context";

import {
    CONTACT_FORM_DRAWER_CLASS,
    ContactFormSkeleton,
} from "@/features/contacts/contact-form-skeleton";
import { VisitDrawerSkeleton } from "@/features/new-site-visits/visit-drawer-skeleton";
import { VisitOverlay } from "@/features/new-site-visits/visit-overlay";
import { propertyFormModalLayout } from "@/features/properties/property-form/property-form-modal-layout";
import { TaskDrawerSkeleton } from "@/features/tasks/task-drawer-skeleton";

import { PropertyEditStatus } from "./property-edit-status";

function LoadingWorkflow() {
    const state = useWorkflowState();
    const target = state?.selection?.target;
    const close = () => state?.close();
    if (target?.kind === "task") {
        return (
            <TaskDrawerSkeleton
                mode={target.mode === "delete" ? "detail" : target.mode}
                onClose={close}
            />
        );
    }
    if (target?.kind === "visit") {
        const mode =
            target.mode === "schedule" || target.mode === "reschedule" ? target.mode : "detail";
        return (
            <VisitOverlay
                title={
                    mode === "schedule"
                        ? "Schedule a visit"
                        : mode === "reschedule"
                          ? "Reschedule visit"
                          : "Visit details"
                }
                onClose={close}
            >
                <VisitDrawerSkeleton mode={mode} />
            </VisitOverlay>
        );
    }
    if (target?.kind === "contact") {
        const owner = target.mode === "create-owner";
        return (
            <AppModal
                open
                title={owner ? "Add owner" : "Add client"}
                size="lg"
                padding="md"
                className={CONTACT_FORM_DRAWER_CLASS}
                onOpenChange={(open) => !open && close()}
            >
                <ContactFormSkeleton variant={owner ? "owner" : "buyer"} />
            </AppModal>
        );
    }
    const title = target?.kind === "deal" ? "Deal details" : "Property details";
    return (
        <AppModal
            open
            title={title}
            size="md"
            className="contacts-detail-drawer"
            onOpenChange={(open) => !open && close()}
        >
            <DrawerRecordSkeleton label={`Loading ${title.toLowerCase()}`} />
        </AppModal>
    );
}
const ContactCreateWorkflow = dynamic(
    () => import("./contact-create-workflow").then((module) => module.ContactCreateWorkflow),
    { ssr: false, loading: LoadingWorkflow },
);
const DealWorkflow = dynamic(
    () => import("./deal-workflow").then((module) => module.DealWorkflow),
    { ssr: false, loading: LoadingWorkflow },
);
const PropertyWorkflow = lazy(() =>
    import("./property-workflow").then((module) => ({ default: module.PropertyWorkflow })),
);
const TaskWorkflow = dynamic(
    () => import("./task-workflow").then((module) => module.TaskWorkflow),
    { ssr: false, loading: LoadingWorkflow },
);
const VisitWorkflow = dynamic(
    () => import("./visit-workflow").then((module) => module.VisitWorkflow),
    { ssr: false, loading: LoadingWorkflow },
);

type WorkflowOverlayProps = {
    target: WorkflowTarget;
    onClose: () => void;
};

function PropertyEditWorkflow({
    target,
    onClose,
}: Omit<WorkflowOverlayProps, "target"> & {
    target: Extract<WorkflowTarget, { kind: "property" }>;
}) {
    const modalCloseRequest = useRef<(() => Promise<void>) | null>(null);

    return (
        <AppModal
            open
            title="Edit property"
            showHeader={false}
            scrollBody={false}
            bodyClassName="min-inline-0"
            {...propertyFormModalLayout}
            onOpenChange={(open) => {
                if (open) return;
                if (modalCloseRequest.current) void modalCloseRequest.current();
                else onClose();
            }}
        >
            <Suspense fallback={<PropertyEditStatus />}>
                <PropertyWorkflow
                    target={target}
                    onClose={onClose}
                    modalCloseRequest={modalCloseRequest}
                />
            </Suspense>
        </AppModal>
    );
}

export function WorkflowOverlay({ target, onClose }: WorkflowOverlayProps) {
    switch (target.kind) {
        case "contact":
            return <ContactCreateWorkflow target={target} onClose={onClose} />;
        case "property":
            return target.mode === "edit" ? (
                <PropertyEditWorkflow target={target} onClose={onClose} />
            ) : (
                <Suspense fallback={<LoadingWorkflow />}>
                    <PropertyWorkflow target={target} onClose={onClose} />
                </Suspense>
            );
        case "task":
            return <TaskWorkflow target={target} onClose={onClose} />;
        case "visit":
            return <VisitWorkflow target={target} onClose={onClose} />;
        case "deal":
            return <DealWorkflow target={target} onClose={onClose} />;
    }
}
