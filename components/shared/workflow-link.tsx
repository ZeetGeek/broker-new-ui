"use client";
import type { ComponentProps } from "react";
import Link from "next/link";

import { useProgress } from "@/lib/navigation";
import { navigateWorkflow } from "@/lib/workflows/navigation";

import { usePersonDetails } from "@/components/shared/person-details-context";
import { useWorkflow } from "@/components/shared/workflow-context";

/** Keep real hrefs for modified clicks, direct access and browser link menus. */
export function WorkflowLink({ onNavigate, ...props }: ComponentProps<typeof Link>) {
    const open = useWorkflow();
    const openPerson = usePersonDetails();
    const { stop } = useProgress();
    return (
        <Link
            {...props}
            onNavigate={(event) => {
                // The progress bar starts on the anchor click, before this runs. When an
                // overlay opens instead of a page, the route never changes, so stop it here
                // or it hangs at the top of the screen over the modal.
                const openedOverlay = navigateWorkflow(
                    event,
                    onNavigate,
                    open,
                    props.href,
                    (href) =>
                        openPerson?.(
                            href,
                            typeof props.children === "string" ? props.children : "Profile",
                        ) ?? false,
                );
                if (openedOverlay) stop();
            }}
        />
    );
}
