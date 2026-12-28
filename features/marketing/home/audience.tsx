import { APP_NAME } from "@/config";

import { RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

const FOR = [
    {
        title: "Independent agents",
        body: "You find the buyers and tenants, keep the owners close and close the deals yourself.",
    },
    {
        title: "Brokers who run their own business",
        body: "Your listings, your clients and your commission, kept in one place that is only yours.",
    },
    {
        title: "Agents who work from their phone",
        body: "Between site visits, on mobile data, on a lower-cost Android phone. It is built for that.",
    },
];

/** Who it is for, as three photo cards. The FAQ covers that team accounts are not here yet. */
export function LandingAudience() {
    return (
        <section
            id="audience"
            aria-labelledby="audience-title"
            className="bg-surface py-14 md:py-24"
        >
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="audience-title"
                    eyebrow="Who it's for"
                    lead="Made for agents"
                    accent="who run their own business."
                    lede={`${APP_NAME} is one person's own workspace for listings, clients, viewings and deals.`}
                    wide
                />

                {/* Photo cards. Each slot is empty for now: the photo goes in as a `fill` image
                    behind the two fade layers. */}
                <RevealList className="mbs-10 grid gap-4 md:mbs-14 md:grid-cols-3 md:gap-x-6 md:gap-y-0">
                    {FOR.map(({ title, body }) => (
                        // Two shared rows (photo space, then the text), so every title starts on the
                        // same line and every card is the same height, however long the text runs.
                        <RevealItem
                            key={title}
                            className="
                              relative isolate row-span-2 grid grid-rows-subgrid gap-y-0 overflow-clip
                              rounded-card border border-border-warm bg-canvas
                            "
                        >
                            {/* Blur that grows toward the bottom, then a dark fade, so the text reads on any photo. */}
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 inset-be-0 -z-10 mask-t-from-40% backdrop-blur-md block-2/3"
                            />
                            <span
                                aria-hidden="true"
                                className="absolute inset-x-0 inset-be-0 -z-10 bg-linear-to-t from-brand-ink via-brand-ink/70 to-transparent block-2/3"
                            />

                            {/* Open space above the text, where the photo shows clearly. */}
                            <span aria-hidden="true" className="aspect-square md:aspect-5/4" />
                            <div className="flex flex-col gap-2 px-6 pbe-6 md:px-8 md:pbe-8">
                                <h3 className="h4 text-canvas">{title}</h3>
                                <p className="body text-pretty text-canvas/80">{body}</p>
                            </div>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
