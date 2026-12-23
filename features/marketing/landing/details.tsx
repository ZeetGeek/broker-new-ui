import { type AppIcon, CalendarClock, Tag, WhatsAppIcon, Zap } from "@/components/shared/icons";

import { ShortAmountsCopy } from "./landing-currency";

const DETAILS: { icon: AppIcon; title: string; body: React.ReactNode }[] = [
    {
        icon: Zap,
        title: "Quick add, or save a draft",
        body: "Get a listing up fast with Quick add. Short on time? Save a draft and finish it later.",
    },
    {
        icon: CalendarClock,
        title: "Visits of the right length",
        body: "Choose 30 minutes, 45 minutes or an hour for each site visit, and set a reminder.",
    },
    {
        icon: WhatsAppIcon,
        title: "Call or WhatsApp in one tap",
        body: "Reach a client or an owner straight from their record. No hunting for the number.",
    },
    {
        icon: Tag,
        title: "Prices the way you say them",
        body: <ShortAmountsCopy />,
    },
];

/**
 * "The small things" — details the workspace tour does not show. Keep this to
 * things no other section says; the tour already covers listings, clients,
 * visits, pipeline, tasks and earnings.
 */
export function LandingDetails() {
    return (
        <section id="details" aria-labelledby="details-title" className="bg-canvas py-16 md:py-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <header className="mbe-10 grid items-end gap-4 md:mbe-12 lg:grid-cols-12 lg:gap-8">
                    <div className="flex flex-col gap-3 lg:col-span-7">
                        <p className="eyebrow">The small things</p>
                        <h2 id="details-title" className="display-3">
                            <span className="text-ink">Built for a broker&apos;s day.</span>{" "}
                            <span className="text-brand">Down to the details.</span>
                        </h2>
                    </div>
                    <p className="body-lg text-ink-muted lg:col-span-5">
                        Little things that save a minute here and a missed call there.
                    </p>
                </header>

                <ul className="grid gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                    {DETAILS.map(({ icon: Icon, title, body }) => (
                        <li
                            key={title}
                            // Phone: icon beside the text, so four cards do not fill four screens.
                            className="
                              flex items-start gap-4 rounded-card border border-border-warm
                              bg-surface p-5
                              sm:flex-col sm:gap-3 sm:p-6
                            "
                        >
                            <span
                                aria-hidden="true"
                                className="
                                  grid shrink-0 place-items-center rounded-inner bg-brand-soft
                                  text-brand block-12 inline-12
                                "
                            >
                                <Icon className="block-6 inline-6" />
                            </span>
                            <div className="flex flex-col gap-1.5 min-inline-0 sm:gap-3">
                                <h3 className="h5 text-ink sm:mbs-2">{title}</h3>
                                <p className="body text-ink-muted">{body}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
