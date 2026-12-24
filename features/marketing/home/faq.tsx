import { Plus } from "@/components/shared/icons";

import { Reveal } from "./reveal";
import { SectionHeader } from "./section-header";

const FAQS = [
    {
        q: "Does it work on my phone?",
        a: "Yes. It is built for phones first, including lower-cost Android phones. It opens in your phone's browser, so there is nothing to install. You can also sign in on a computer when you want a bigger screen.",
    },
    {
        q: "Do my clients need an account?",
        a: "No. Clients are records you keep for yourself. They never sign up or log in. When you share a listing with them, they open the link without an account.",
    },
    {
        q: "What does a client see when I share a listing?",
        a: "Send the link on WhatsApp or copy it anywhere. The client sees photos, details and the asking price. The exact address, the owner's lowest price and your commission stay hidden. To ask a question or book a viewing, the client replies to you.",
    },
    {
        q: "Can I call or WhatsApp clients from the app?",
        a: "Yes. Every client and owner card has Call and WhatsApp buttons. They open your phone's dialer or your own WhatsApp with the number filled in. You type and send the message yourself.",
    },
    {
        q: "Can I keep owner contacts as well?",
        a: "Yes. Add owners next to your clients, note whether each is an individual, a builder or a company, and link them to their listing. Every deal then shows the owner and the client together.",
    },
    {
        q: "What should I add first?",
        a: "One listing. Its last step asks for the owner, and you can add them right there. Attach a client who may want the property, and a deal starts in your pipeline. Then book the first site visit.",
    },
];

/** Common questions. Native `<details>`, so it works before any JavaScript loads. */
export function LandingFaq() {
    return (
        <section id="faq" aria-labelledby="faq-title" className="bg-canvas py-20 md:py-32">
            <div className="mx-auto grid gap-10 px-4 inline-full max-inline-7xl md:px-8 lg:grid-cols-12 lg:gap-16">
                <SectionHeader
                    id="faq-title"
                    eyebrow="Common questions"
                    lead="Short answers."
                    accent="No jargon."
                    className="lg:sticky lg:inset-bs-24 lg:col-span-4 lg:self-start"
                />

                <Reveal className="flex flex-col lg:col-span-8">
                    {FAQS.map(({ q, a }, i) => (
                        <details
                            key={q}
                            open={i === 0}
                            className="group border-be border-border-warm first:border-bs"
                        >
                            <summary
                                className="
                                  flex cursor-pointer list-none items-center justify-between gap-6 py-6
                                  min-block-11
                                  [&::-webkit-details-marker]:hidden
                                "
                            >
                                <span className="h5 text-ink">{q}</span>
                                <span
                                    aria-hidden="true"
                                    className="
                                      grid shrink-0 place-items-center rounded-full bg-surface text-ink
                                      transition-transform duration-150 block-10 inline-10
                                      group-open:rotate-45 group-open:bg-highlight
                                    "
                                >
                                    <Plus className="block-5 inline-5" />
                                </span>
                            </summary>
                            <p className="body-lg pe-14 pbe-6 text-ink-muted">{a}</p>
                        </details>
                    ))}
                </Reveal>
            </div>
        </section>
    );
}
