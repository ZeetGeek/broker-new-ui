"use client";

import { contactsSummary } from "@/lib/format/broker-page-summary";
import { summaryLine } from "@/lib/format/page-summary";

import { PageHeader } from "@/components/shared/page-header";

import { FEATURE_PLATFORM_OWNER } from "@/config/index";
import type { ContactsSummary, ContactsTab } from "@/features/contacts/types";

export function ContactsIntro({
    summary,
    tab,
    isDeletedView = false,
    isLoading = false,
    hasError = false,
}: {
    summary: ContactsSummary | null;
    tab: ContactsTab;
    isDeletedView?: boolean;
    isLoading?: boolean;
    hasError?: boolean;
}) {
    if (isDeletedView)
        return (
            <PageHeader
                title={tab === "owners" ? "Deleted owners" : "Deleted clients"}
                summaryLines={[
                    summaryLine(
                        "Restore someone, or erase their details for good.",
                        "Restore or erase details",
                    ),
                ]}
            />
        );
    return (
        <PageHeader
            title={tab === "owners" ? "Owners" : "Clients"}
            summaryLines={contactsSummary(summary, tab, FEATURE_PLATFORM_OWNER)}
            summaryLoading={isLoading}
            summaryPlaceholder={tab === "owners" ? "Loading your owners…" : "Loading your clients…"}
            summaryError={
                hasError
                    ? `Couldn’t load your ${tab === "owners" ? "owner" : "client"} summary. Try again.`
                    : undefined
            }
        />
    );
}
