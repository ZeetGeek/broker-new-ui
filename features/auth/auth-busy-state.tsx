"use client";

import { LoadingSpinner } from "@/components/shared/loading-spinner";

import { AuthFormFrame } from "./auth-back-link";
import { AuthHeading } from "./auth-heading";

/**
 * Full-page wait for auth routes that have no form yet (token verify, OAuth
 * callback, Suspense). Form submits must NOT use this — keep the form and use
 * `Button loading` instead (see docs/LOADING.md).
 */
export function AuthBusyState({ title, description }: { title: string; description: string }) {
    return (
        <div
            className="
              mx-auto flex flex-col items-center gap-6 text-center inline-full max-inline-96
            "
            role="status"
            aria-live="polite"
            aria-busy="true"
        >
            <LoadingSpinner label={title} />
            <AuthHeading title={title} description={description} />
        </div>
    );
}

export function AuthPageFallback({
    title = "Loading",
    description = "Please wait.",
}: {
    title?: string;
    description?: string;
}) {
    return (
        <AuthFormFrame>
            <AuthBusyState title={title} description={description} />
        </AuthFormFrame>
    );
}
