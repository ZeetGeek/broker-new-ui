import type { Metadata } from "next";

import { TermsPage } from "@/features/marketing/legal/terms";

export const metadata: Metadata = {
    title: "Terms of use",
    description: "The rules for creating an account and using the service.",
};

export default function Page() {
    return <TermsPage />;
}
