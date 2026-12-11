import { Suspense } from "react";
import type { Metadata } from "next";

import { AuthPageFallback } from "@/features/auth/auth-busy-state";
import { VerifyPendingPanel } from "@/features/auth/verify-pending-panel";

export const metadata: Metadata = { title: "Check your email" };

export default function Page() {
    return (
        <Suspense fallback={<AuthPageFallback title="Loading" description="Please wait." />}>
            <VerifyPendingPanel />
        </Suspense>
    );
}
