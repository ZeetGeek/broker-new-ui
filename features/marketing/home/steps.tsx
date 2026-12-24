import { Reveal, RevealItem, RevealList } from "./reveal";

const STEPS = [
    {
        title: "Create your account",
        body: "Sign up as a broker. It opens in your phone's browser, so there is nothing to install.",
    },
    {
        title: "Add your first listing",
        body: "Photos, price and details. The last step asks for the owner, so you can add them right there.",
    },
    {
        title: "Attach a client, book a visit",
        body: "A deal starts in your pipeline. Pick a free time and the visit lands in your day.",
    },
];

/** "How it starts" — three steps, type only. */
export function LandingSteps() {
    return (
        <section
            id="how"
            aria-labelledby="how-title"
            className="bg-brand-ink py-14 text-canvas md:py-32"
        >
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <Reveal as="header" className="flex flex-col gap-4 max-inline-3xl">
                    <p className="eyebrow text-highlight">How it starts</p>
                    <h2 id="how-title" className="display-2 text-balance">
                        <span className="text-canvas">Three steps.</span>{" "}
                        <span className="text-highlight">Start with one listing.</span>
                    </h2>
                </Reveal>

                <RevealList as="ol" className="mbs-8 grid gap-6 md:mbs-16 md:grid-cols-3 md:gap-8">
                    {STEPS.map((step, i) => (
                        <RevealItem
                            key={step.title}
                            className="flex gap-4 border-bs border-canvas/15 pbs-5 md:flex-col md:pbs-6"
                        >
                            <span
                                aria-hidden="true"
                                className="display-1 shrink-0 text-highlight inline-8 md:inline-auto"
                            >
                                {i + 1}
                            </span>
                            <div className="flex flex-col gap-2 md:gap-4">
                                <h3 className="h3 text-canvas">{step.title}</h3>
                                <p className="body-lg text-canvas/75">{step.body}</p>
                            </div>
                        </RevealItem>
                    ))}
                </RevealList>
            </div>
        </section>
    );
}
