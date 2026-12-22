import { PageHeader } from "@/components/shared/page-header";

import { SUPPORT_EMAIL } from "@/config/constants";

import { SupportContactCard } from "./support-contact-card";
import { SupportReportForm } from "./support-report-form";
import { SupportFaq, SupportTips } from "./support-side-rail";

/** Broker Help & support: email-only for now, so the page prepares the email. */
export function SupportPage() {
    return (
        <div className="flex flex-col gap-3 overflow-x-clip min-inline-0 sm:gap-4">
            <PageHeader
                title="Help & support"
                summary={<span className="text-ink-muted">Found a bug? Tell us.</span>}
            />

            <div
                className="
                  grid grid-cols-1 items-start gap-4 min-inline-0
                  lg:grid-cols-[minmax(0,1fr)_340px]
                "
            >
                <div className="flex flex-col gap-4 min-inline-0">
                    <SupportContactCard email={SUPPORT_EMAIL} />
                    <SupportReportForm email={SUPPORT_EMAIL} />
                </div>

                <aside aria-label="Support tips" className="flex flex-col gap-4 min-inline-0">
                    <SupportTips />
                    <SupportFaq />
                </aside>
            </div>
        </div>
    );
}
