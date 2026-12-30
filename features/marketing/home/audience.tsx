import { AppImage } from "@/components/shared/app-image";

import { APP_NAME } from "@/config";

import { RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

const FOR = [
    {
        title: "Independent agents",
        photo: "/landing/independent-agent-keys.webp",
        body: "You find the buyers and tenants, keep the owners close and close the deals yourself.",
    },
    {
        title: "Brokers who run their own business",
        photo: "/landing/broker-reviewing-plans.webp",
        body: "Your listings, your clients and your commission, kept in one place that is only yours.",
    },
    {
        title: "Agents who work from their phone",
        photo: "/landing/agent-between-visits.webp",
        body: "Between site visits, on mobile data, on a lower-cost Android phone. It is built for that.",
    },
];

/**
 * Who it is for, as three photo cards. The FAQ covers that team accounts are not here yet.
 * On tablets (`md` to `lg`) two sit on the first row and the third is centred below.
 */
export function LandingAudience() {
    return (
        <section
            id="audience"
            aria-labelledby="audience-title"
            className="bg-surface pbs-8 pbe-14 md:pbs-12 md:pbe-24"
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

                <RevealList className="mx-auto mbs-10 grid gap-4 max-inline-md md:mbs-14 md:grid-cols-4 md:gap-6 md:max-inline-none lg:grid-cols-3">
                    {FOR.map(({ title, body, photo }) => (
                        <RevealItem
                            key={title}
                            className="relative isolate overflow-clip rounded-card bg-brand-ink md:col-span-2 md:last:col-start-2 lg:col-span-1 lg:last:col-start-auto"
                        >
                            {/* Keep the crop independent of how many lines the caption takes. */}
                            <div className="absolute inset-x-0 inset-bs-0 -z-10 aspect-4/5">
                                <AppImage
                                    src={photo}
                                    alt=""
                                    fill
                                    sizes="(min-width: 1280px) 390px, (min-width: 1024px) 31vw, (min-width: 768px) 46vw, (min-width: 480px) 448px, 100vw"
                                    fallbackSrc={null}
                                    placeholder="empty"
                                />
                                <span className="absolute inset-0 bg-linear-to-t from-brand-ink via-brand-ink/80 via-32% to-transparent to-52%" />
                            </div>
                            <div aria-hidden="true" className="aspect-6/5" />
                            <div className="flex flex-col gap-2 px-5 pbe-6 lg:px-6 lg:pbe-8">
                                <h3 className="h4 text-canvas">{title}</h3>
                                <p className="body text-pretty text-canvas/90">{body}</p>
                            </div>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
