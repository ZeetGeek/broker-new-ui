import type { Metadata } from "next";

import { SupportPage } from "@/features/support/support-page";

export const metadata: Metadata = {
    title: "Help & support",
    robots: { index: false, follow: false },
};

export default function Page() {
    return <SupportPage />;
}
