import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";

import { FaqAccordion } from "./faq-accordion";
import { Reveal } from "./reveal";
import { SectionHeader } from "./section-header";

const FAQS = [
    {
        q: `What is ${APP_NAME}?`,
        a: `${APP_NAME} is a real estate CRM for agents and brokers. It keeps your listings, clients, owners, viewings, deals and tasks in one place.`,
    },
    {
        q: `Is ${APP_NAME} free?`,
        a: "Yes. The current version is free to use.",
    },
    {
        q: "Does it work on my phone?",
        a: "Yes. It is built for phones first, including lower-cost Android phones. It opens in your phone's browser, so there is nothing to install. You can also sign in on a computer when you want a bigger screen.",
    },
    {
        q: "Do my clients need an account?",
        a: "No. Clients are records you keep for yourself. They never sign up or log in. When you share a listing, they open the link without an account.",
    },
    {
        q: "What does a client see when I share a listing?",
        a: "They see the photos, details and asking price. The exact address, the owner's lowest price and your commission stay hidden. To ask a question or book a viewing, they reply to you.",
    },
    {
        q: `Can I call or WhatsApp clients from ${APP_NAME}?`,
        a: "Yes. Every client and owner card has Call and WhatsApp buttons. They open your phone's dialer or your own WhatsApp with the number filled in. You type and send the message yourself.",
    },
    {
        q: "Can I keep owner contacts as well?",
        a: "Yes. Add owners next to your clients and link them to their listings. Every deal then shows the owner and the client together.",
    },
    {
        q: "Can I use it in my country?",
        a: "You choose your country when you sign up. You then see listings and prices for that country.",
    },
    {
        q: "Can my team use it?",
        a: "Not yet. Each account is for one person.",
    },
    {
        q: "What should I add first?",
        a: "One listing. The last step asks for the owner, and you can add them right there. Then add a client who may want the property and book the first viewing.",
    },
    {
        q: "How do I get help?",
        a: `Email ${SUPPORT_EMAIL}.`,
    },
];

/** Common questions. One answer open at a time; answers stay in the HTML while closed. */
export function LandingFaq() {
    return (
        <section id="faq" aria-labelledby="faq-title" className="bg-canvas py-14 md:py-32">
            <div className="mx-auto grid gap-8 px-4 inline-full max-inline-7xl md:px-8 lg:grid-cols-12 lg:gap-16">
                <SectionHeader
                    id="faq-title"
                    eyebrow="Common questions"
                    lead="Short answers."
                    accent="No jargon."
                    className="lg:sticky lg:inset-bs-24 lg:col-span-4 lg:self-start"
                />

                <Reveal className="lg:col-span-8">
                    <FaqAccordion items={FAQS} />
                </Reveal>
            </div>
        </section>
    );
}
