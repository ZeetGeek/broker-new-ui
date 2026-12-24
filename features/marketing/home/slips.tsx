import {
    type AppIcon,
    CalendarClock,
    CheckCircle2,
    MessageCircle,
    PhoneCall,
    Share2,
} from "@/components/shared/icons";

import { APP_NAME } from "@/config";

import { ArtObject } from "./art-object";
import { type ArtSlot, LANDING_ART } from "./images";
import { RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

const SLIPS: { art: ArtSlot; icon: AppIcon; problem: string; fix: string }[] = [
    {
        art: LANDING_ART.slipChats,
        icon: MessageCircle,
        problem: "A client's number is buried somewhere in your chats.",
        fix: "Every client sits on one card.",
    },
    {
        art: LANDING_ART.slipDoubleBooked,
        icon: CalendarClock,
        problem: "Two site visits end up booked for the same time.",
        fix: "You only pick from free times.",
    },
    {
        art: LANDING_ART.slipShared,
        icon: Share2,
        problem: "You share a listing and the client goes straight to the owner.",
        fix: "Shared listings hide the address.",
    },
    {
        art: LANDING_ART.slipOwnerCalls,
        icon: PhoneCall,
        problem: "The owner calls again to ask if there is any news.",
        fix: "Each listing's progress in one place.",
    },
];

/** "Where deals slip" — four everyday problems, each with its fix. */
export function LandingSlips() {
    return (
        <section id="slips" aria-labelledby="slips-title" className="bg-canvas py-14 md:py-32">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="slips-title"
                    eyebrow="Where deals slip"
                    lead="Small slips cost deals."
                    accent="Each one has a fix."
                    lede={`Four everyday gaps that cost brokers clients, and how ${APP_NAME} closes each one.`}
                />

                <RevealList
                    as="ul"
                    className="mbs-8 grid gap-3 sm:grid-cols-2 sm:gap-4 md:mbs-16 md:gap-6 lg:grid-cols-4"
                >
                    {SLIPS.map(({ art, icon, problem, fix }) => (
                        <RevealItem
                            key={problem}
                            className="flex flex-col overflow-clip rounded-card border border-border-warm bg-surface shadow-xs transition-[translate,box-shadow] duration-150 hover:-translate-y-0.5 hover:shadow-md"
                        >
                            <ArtObject
                                art={art}
                                icon={icon}
                                sizes="(min-width: 1024px) 300px, (min-width: 640px) 45vw, 90vw"
                                className="aspect-5/2 shrink-0 rounded-none inline-full sm:aspect-4/3"
                            />
                            <div className="flex flex-1 flex-col gap-3 p-4 sm:gap-4 sm:p-6">
                                <p className="h5 text-pretty text-ink">{problem}</p>
                                <p className="body mbs-auto flex items-start gap-2 font-medium text-brand-text">
                                    <CheckCircle2
                                        aria-hidden="true"
                                        className="mbs-0.5 shrink-0 block-5 inline-5"
                                    />
                                    {fix}
                                </p>
                            </div>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
