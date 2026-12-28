import { FaqAccordion } from "./faq-accordion";
import { LANDING_FAQS } from "./faq-data";
import { Reveal } from "./reveal";
import { SectionHeader } from "./section-header";

/** Common questions. One answer open at a time; answers stay in the HTML while closed. */
export function LandingFaq() {
    return (
        <section id="faq" aria-labelledby="faq-title" className="bg-surface py-14 md:py-24">
            <div className="mx-auto grid gap-8 px-4 inline-full max-inline-7xl md:px-8 lg:grid-cols-12 lg:gap-16">
                <SectionHeader
                    id="faq-title"
                    eyebrow="Common questions"
                    lead="CRM questions,"
                    accent="answered plainly."
                    className="lg:sticky lg:inset-bs-24 lg:col-span-4 lg:self-start"
                />

                <Reveal className="lg:col-span-8">
                    <FaqAccordion items={LANDING_FAQS} />
                </Reveal>
            </div>
        </section>
    );
}
