import { APP_NAME } from "@/config";

import { SectionHeader } from "./section-header";

/** Who it is for, said plainly — including that team accounts are not here yet. */
export function LandingAudience() {
    return (
        <section aria-labelledby="audience-title" className="bg-surface py-14 md:py-32">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="audience-title"
                    eyebrow="Who it's for"
                    align="center"
                    lead="A CRM for agents"
                    accent="who run their own business"
                    lede={`${APP_NAME} is for agents and brokers who look after their own listings and clients. Each account is one person's own workspace. Team accounts are not available yet.`}
                />
            </div>
        </section>
    );
}
