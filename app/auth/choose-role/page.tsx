import { Suspense } from "react";
import type { Metadata } from "next";

import { GoogleRolePickerPanel } from "@/features/auth/google-role-picker-panel";

export const metadata: Metadata = { title: "Finish account setup" };

export default function Page() {
    return (
        <Suspense fallback={null}>
            <GoogleRolePickerPanel />
        </Suspense>
    );
}
