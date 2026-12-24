import type { Metadata } from "next";

import { PrivacyPage } from "@/features/marketing/legal/privacy";

export const metadata: Metadata = {
    title: "Privacy policy",
    description: "What information is collected, why, and the choices you have.",
};

export default function Page() {
    return <PrivacyPage />;
}
