import type { Metadata } from "next";

import { ContactsPage } from "@/features/contacts/contacts-page";

export const metadata: Metadata = {
    title: "Contacts",
    robots: { index: false, follow: false },
};

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{ add?: string; flow?: string }>;
}) {
    const query = await searchParams;
    return (
        <ContactsPage
            key={`${query.add ?? ""}:${query.flow ?? ""}`}
            initialAddBuyer={query.add === "buyer"}
            initialAddOwner={query.add === "owner"}
            addDealFlow={query.flow === "add-deal"}
        />
    );
}
