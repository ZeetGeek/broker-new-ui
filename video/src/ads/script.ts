/**
 * Ad voice lines: one source for the voice generator (voice/ads.ts, plain Node) and Remotion.
 * Pure data only, no Remotion imports. Script and shot list: script/ads.md.
 */

export type AdId = "meta" | "google";

export type AdScript = {
    id: AdId;
    /** What the voice says. Changing it means re-running `npm run voice:ads`. */
    line: string;
    /** Caption lines, in order; together they are exactly `line`. One shows at a time. */
    captions: string[];
    /** Phrases the picture cuts on (first words of each beat, matched in the word timings). */
    cues: Record<string, string>;
};

export const AD_SCRIPTS: Record<AdId, AdScript> = {
    meta: {
        id: "meta",
        line:
            "Still running your deals from WhatsApp, a diary… and memory? " +
            "Meet Ogently. " +
            "Every client, listing and follow-up, in one app on your phone. " +
            "Call or WhatsApp in one tap. " +
            "See every deal, and what you'll earn. " +
            "Try it free for sixty days. No card needed. " +
            "Tap below to start.",
        captions: [
            "Still running your deals",
            "from WhatsApp, a diary…",
            "and memory?",
            "Meet Ogently.",
            "Every client, listing",
            "and follow-up,",
            "in one app on your phone.",
            "Call or WhatsApp",
            "in one tap.",
            "See every deal,",
            "and what you'll earn.",
            "Try it free for sixty days.",
            "No card needed.",
            "Tap below to start.",
        ],
        cues: {
            meet: "Meet Ogently",
            every: "Every client",
            call: "Call or WhatsApp",
            see: "See every deal",
            earn: "what you'll earn",
            try: "Try it free",
            tap: "Tap below",
        },
    },
    google: {
        id: "google",
        line:
            "Quick test, broker. " +
            "Where's the owner's number for that villa? " +
            "Who needs a follow-up today? " +
            "And what have you earned so far? " +
            "Had to think? With Ogently, it's all one tap away. " +
            "Your listings, clients, follow-ups and earnings, in one app on your phone. " +
            "Start your sixty-day free trial today. No card needed.",
        captions: [
            "Quick test, broker.",
            "Where's the owner's number for that villa?",
            "Who needs a follow-up today?",
            "And what have you earned so far?",
            "Had to think?",
            "With Ogently,",
            "it's all one tap away.",
            "Your listings,",
            "clients, follow-ups",
            "and earnings,",
            "in one app on your phone.",
            "Start your sixty-day free trial today.",
            "No card needed.",
        ],
        cues: {
            owner: "Where's the owner's",
            followUp: "Who needs a",
            earned: "And what have you",
            think: "Had to think",
            with: "With Ogently",
            your: "Your listings",
            start: "Start your",
        },
    },
};
