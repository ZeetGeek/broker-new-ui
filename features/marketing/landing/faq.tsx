import { FaqMotion } from "./faq-motion";

export function LandingFaq() {
    return (
        <>
            <section className="lp-sec" id="faq" style={{ padding: "112px 0" }}>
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
                            <span style={{ color: "var(--color-ink)" }}>Short answers.</span>{" "}
                            <span style={{ color: "#52564B" }}>No jargon.</span>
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
                        <details
                            className="lp-fq lp-rv"
                            open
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
                                <span>Do my clients need an account?</span>
                                <span className="lp-fqi" aria-hidden="true"></span>
                            </summary>
                            <p
                                style={{
                                    margin: "0",
                                    padding: "0 56px 24px 0",
                                    fontSize: "15px",
                                    color: "#52564B",
                                }}
                            >
                                No. Clients are contact records that you manage. They never log in.
                            </p>
                        </details>
                        <details className="lp-fq lp-rv" style={{ borderTop: "1px solid #E4DED2" }}>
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
                                <span>Does it work on a phone?</span>
                                <span className="lp-fqi" aria-hidden="true"></span>
                            </summary>
                            <p
                                style={{
                                    margin: "0",
                                    padding: "0 56px 24px 0",
                                    fontSize: "15px",
                                    color: "#52564B",
                                }}
                            >
                                Yes. It is designed for phones first, including lower-cost Android
                                phones.
                            </p>
                        </details>
                        <details className="lp-fq lp-rv" style={{ borderTop: "1px solid #E4DED2" }}>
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
                                <span>What should I add first?</span>
                                <span className="lp-fqi" aria-hidden="true"></span>
                            </summary>
                            <p
                                style={{
                                    margin: "0",
                                    padding: "0 56px 24px 0",
                                    fontSize: "15px",
                                    color: "#52564B",
                                }}
                            >
                                Start with one listing and one client. Then schedule a visit between
                                them.
                            </p>
                        </details>
                    </div>
                </div>
            </section>
        </>
    );
}
