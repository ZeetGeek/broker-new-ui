import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthPageFallback } from "@/features/auth/auth-busy-state";
import { VerifyEmailPanel } from "@/features/auth/verify-email-panel";

export const metadata: Metadata = { title: "Verify your email" };

export default function Page() {
    return (
        <Suspense
            fallback={
                <AuthPageFallback
                    title="Verifying your email"
                    description="Checking your verification link."
                />
            }
        >
            <VerifyEmailPanel />
        </Suspense>
    );
}
