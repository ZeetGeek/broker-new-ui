import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthPageFallback } from "@/features/auth/auth-busy-state";
import { AuthCallbackPanel } from "@/features/auth/auth-callback-panel";

export const metadata: Metadata = { title: "Signing you in" };

export default function Page() {
    return (
        <Suspense
            fallback={
                <AuthPageFallback title="Signing you in" description="Completing Google sign-in." />
            }
        >
            <AuthCallbackPanel />
        </Suspense>
    );
}
