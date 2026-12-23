import { FaqMotion } from "./faq-motion";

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

export function LandingFaq() {
    return (
        <>
            <section className="lp-sec bg-surface" id="faq" style={{ padding: "96px 0" }}>
                <FaqMotion />
                <div
                    className="lp-c lp-faqrow"
                    style={{
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 32px",
                        boxSizing: "border-box",
                        display: "flex",
                        gap: "72px",
                    }}
                >
                    <div
                        className="lp-rv"
                        style={{
                            flex: "1 1 0",
                            minWidth: "0",
                            display: "flex",
                            flexDirection: "column",
                            gap: "12px",
                            alignSelf: "flex-start",
                        }}
                    >
                        <p
                            style={{
                                margin: "0",
                                fontSize: "12px",
                                fontWeight: "600",
                                letterSpacing: ".1em",
                                textTransform: "uppercase",
                                color: "#52564B",
                                lineHeight: "1.2",
                                textAlign: "left",
                            }}
                        >
                            Common questions
                        </p>
                        <h2
                            className="lp-h2"
                            style={{
                                margin: "0",
                                fontFamily:
                                    "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                fontSize: "44px",
                                lineHeight: "1.08",
                                letterSpacing: "-.02em",
                                fontWeight: "700",
                                textAlign: "left",
                            }}
                        >
                            {/* One sentence per line, so the pair never breaks mid-phrase. */}
                            <span style={{ display: "block", color: "var(--color-ink)" }}>
                                Short answers.
                            </span>{" "}
                            <span style={{ display: "block", color: "#1B7A5A" }}>No jargon.</span>
                        </h2>
                    </div>
                    <div
                        className="lp-faqlist"
                        style={{
                            flex: "2 1 0",
                            minWidth: "0",
                            display: "flex",
                            flexDirection: "column",
                        }}
                    >
                        {FAQS.map(({ q, a }, i) => (
                            <details
                                key={q}
                                className="lp-fq lp-rv"
                                open={i === 0}
                                style={{ borderTop: "1px solid #E4DED2" }}
                            >
                                <summary
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "24px",
                                        padding: "24px 0",
                                        cursor: "pointer",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        lineHeight: "1.25",
                                    }}
                                >
                                    <span>{q}</span>
                                    <span className="lp-fqi" aria-hidden="true"></span>
                                </summary>
                                <p
                                    style={{
                                        margin: "0",
                                        padding: "0 56px 24px 0",
                                        fontSize: "16px",
                                        color: "#52564B",
                                    }}
                                >
                                    {a}
                                </p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>
        </>
    );
}
