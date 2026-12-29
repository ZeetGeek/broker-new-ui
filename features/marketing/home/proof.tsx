import { cn } from "@/lib/utils";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import { APP_NAME } from "@/config";

import { BROKER_QUOTES } from "./quotes";
import { RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

/** First letters of the first two words of a name, for the avatar without a photo. */
function initials(name: string) {
    return name
        .split(/\s+/)
        .slice(0, 2)
        .map((word) => word.charAt(0).toUpperCase())
        .join("");
}

/**
 * What brokers say, in their own words. Renders nothing until `BROKER_QUOTES`
 * has a real quote in it, so the page never shows an empty or made-up one.
 */
export function LandingProof() {
    if (BROKER_QUOTES.length === 0) return null;
    const single = BROKER_QUOTES.length === 1;

    return (
        <section aria-labelledby="proof-title" className="bg-canvas pbs-14 md:pbs-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="proof-title"
                    eyebrow="From brokers"
                    align="center"
                    lead={`Brokers who use ${APP_NAME},`}
                    accent="in their own words."
                />

                <RevealList
                    className={cn(
                        "mbs-10 grid gap-4 md:mbs-14 md:gap-6",
                        single
                            ? "mx-auto max-inline-3xl"
                            : BROKER_QUOTES.length === 2
                              ? "md:grid-cols-2"
                              : "md:grid-cols-3",
                    )}
                >
                    {BROKER_QUOTES.map(({ quote, name, role, place, photo }) => (
                        <RevealItem key={name}>
                            <figure
                                className="
                                  flex flex-col gap-6 rounded-card border border-border-warm bg-surface
                                  p-6 shadow-xs block-full md:p-8
                                "
                            >
                                <blockquote
                                    className={cn(
                                        "flex-1 text-pretty text-ink",
                                        single ? "h4" : "body-lg",
                                    )}
                                >
                                    “{quote}”
                                </blockquote>
                                <figcaption className="flex items-center gap-3 border-bs border-border-warm pbs-5">
                                    <Avatar size="lg">
                                        {photo && <AvatarImage src={photo} alt="" />}
                                        <AvatarFallback className="bg-brand-soft font-semibold text-brand-text">
                                            {initials(name)}
                                        </AvatarFallback>
                                    </Avatar>
                                    <span className="flex flex-col">
                                        <span className="body font-semibold text-ink">{name}</span>
                                        <span className="body-sm text-ink-muted">
                                            {place ? `${role} · ${place}` : role}
                                        </span>
                                    </span>
                                </figcaption>
                            </figure>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
