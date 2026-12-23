import type { ReactNode } from "react";

import { AuthHeading } from "./auth-heading";
import { AuthSuccessCheck } from "./auth-success-check";

/**
 * Same column rhythm as login / reset / register: heading stack, primary
 * control, then a centered muted footer line. Check sits above the heading,
 * unless the email has not gone out yet.
 */
export function AuthCheckEmailPanel({
    title = "Check your email",
    description,
    children,
    footer,
    sent = true,
}: {
    title?: string;
    description: ReactNode;
    /** Primary action(s) — typically one full-width accent Button. */
    children: ReactNode;
    /** Centered footer line, same pattern as “Remember your password? Log in”. */
    footer: ReactNode;
    /** False hides the success check: there is no email to look for yet. */
    sent?: boolean;
}) {
    return (
        <div className="flex flex-col gap-6" role="status" aria-live="polite">
            <div className="flex flex-col items-center gap-4">
                {sent ? <AuthSuccessCheck /> : null}
                <AuthHeading title={title} description={description} />
            </div>

            <div className="flex flex-col gap-5">{children}</div>

            <p className="body text-center text-ink-muted">{footer}</p>
        </div>
    );
}
