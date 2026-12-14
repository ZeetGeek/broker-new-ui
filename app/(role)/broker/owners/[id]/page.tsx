import type { Metadata } from "next";

import { OwnerProfilePage } from "@/features/owners/owner-profile-page";

export const metadata: Metadata = {
    title: "Owner profile",
    robots: { index: false, follow: false },
};

export default function Page() {
    return <OwnerProfilePage />;
}
