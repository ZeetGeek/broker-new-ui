import type { CSSProperties } from "react";

import { APP_NAME } from "@/config/index";

const HEADING = "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif";

const LABEL: CSSProperties = {
    margin: "0",
    fontSize: "12px",
    fontWeight: "600",
    letterSpacing: ".1em",
    textTransform: "uppercase",
    lineHeight: "1.2",
};

export function LandingSlips() {
    return (
        <section className="lp-sec" id="slips" style={{ padding: "96px 0" }}>
            <div
                className="lp-c lp-cg"
                style={{
                    maxWidth: "1280px",
                    margin: "0 auto",
                    padding: "0 32px",
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: "48px",
                }}
            >
                <div
                    className="lp-rv"
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "12px",
                    }}
                >
                    <p style={{ ...LABEL, color: "#52564B" }}>Where deals slip</p>
                    <h2
                        className="lp-h2"
                        style={{
                            margin: "0",
                            fontFamily: HEADING,
                            fontSize: "44px",
                            lineHeight: "1.08",
                            letterSpacing: "-.02em",
                            fontWeight: "700",
                            textAlign: "center",
                        }}
                    >
                        <span style={{ color: "var(--color-ink)" }}>Small slips cost deals.</span>{" "}
                        <span style={{ color: "#1B7A5A" }}>Each one has a fix.</span>
                    </h2>
                    <p
                        style={{
                            margin: "0",
                            maxWidth: "640px",
                            textAlign: "center",
                            fontSize: "16px",
                            color: "#52564B",
                        }}
                    >
                        Most of your work happens on the phone, between site visits. These are the
                        gaps that cost clients and commission, and what {APP_NAME} does about each
                        one.
                    </p>
                </div>
                <div
                    className="lp-mfw"
                    style={{ width: "100%", display: "flex", flexWrap: "wrap", gap: "24px" }}
                >
                    <div
                        className="lp-rv lp-mf"
                        style={{
                            flex: "0 0 calc((100% - 24px) / 2)",
                            minWidth: "0",
                            display: "flex",
                        }}
                    >
                        <div
                            className="lp-card lp-fc"
                            style={{
                                flex: "1",
                                minWidth: "0",
                                background: "#fff",
                                border: "1px solid #E4DED2",
                                borderRadius: "20px",
                                padding: "28px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                            }}
                        >
                            <p style={{ ...LABEL, color: "#52564B" }}>The problem</p>
                            <p style={{ margin: "0", fontSize: "16px", color: "var(--color-ink)" }}>
                                A client&apos;s number is buried somewhere in your WhatsApp chats.
                            </p>
                            <div
                                style={{ height: "1px", background: "#E4DED2", margin: "4px 0" }}
                            />
                            <p style={{ ...LABEL, color: "#1B7A5A" }}>The fix</p>
                            <h3
                                style={{
                                    margin: "0",
                                    fontFamily: HEADING,
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    letterSpacing: "-.01em",
                                    lineHeight: "1.2",
                                    color: "var(--color-ink)",
                                }}
                            >
                                Every client on one card.
                            </h3>
                            <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                Number, budget, preferred areas and the properties you showed them.
                                Call or WhatsApp in one tap.
                            </p>
                        </div>
                    </div>
                    <div
                        className="lp-rv2 lp-mf"
                        style={{
                            flex: "0 0 calc((100% - 24px) / 2)",
                            minWidth: "0",
                            display: "flex",
                        }}
                    >
                        <div
                            className="lp-card lp-fc"
                            style={{
                                flex: "1",
                                minWidth: "0",
                                background: "#fff",
                                border: "1px solid #E4DED2",
                                borderRadius: "20px",
                                padding: "28px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                            }}
                        >
                            <p style={{ ...LABEL, color: "#52564B" }}>The problem</p>
                            <p style={{ margin: "0", fontSize: "16px", color: "var(--color-ink)" }}>
                                Two site visits end up booked for the same time.
                            </p>
                            <div
                                style={{ height: "1px", background: "#E4DED2", margin: "4px 0" }}
                            />
                            <p style={{ ...LABEL, color: "#1B7A5A" }}>The fix</p>
                            <h3
                                style={{
                                    margin: "0",
                                    fontFamily: HEADING,
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    letterSpacing: "-.01em",
                                    lineHeight: "1.2",
                                    color: "var(--color-ink)",
                                }}
                            >
                                Only free times to choose from.
                            </h3>
                            <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                When you book a visit, you only see start times that are open. A
                                visit cannot overlap another of yours, or another visit for the same
                                client.
                            </p>
                        </div>
                    </div>
                    <div
                        className="lp-rv lp-mf"
                        style={{
                            flex: "0 0 calc((100% - 24px) / 2)",
                            minWidth: "0",
                            display: "flex",
                        }}
                    >
                        <div
                            className="lp-card lp-fc"
                            style={{
                                flex: "1",
                                minWidth: "0",
                                background: "#fff",
                                border: "1px solid #E4DED2",
                                borderRadius: "20px",
                                padding: "28px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                            }}
                        >
                            <p style={{ ...LABEL, color: "#52564B" }}>The problem</p>
                            <p style={{ margin: "0", fontSize: "16px", color: "var(--color-ink)" }}>
                                You share a listing and the client goes straight to the owner.
                            </p>
                            <div
                                style={{ height: "1px", background: "#E4DED2", margin: "4px 0" }}
                            />
                            <p style={{ ...LABEL, color: "#1B7A5A" }}>The fix</p>
                            <h3
                                style={{
                                    margin: "0",
                                    fontFamily: HEADING,
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    letterSpacing: "-.01em",
                                    lineHeight: "1.2",
                                    color: "var(--color-ink)",
                                }}
                            >
                                Share listings without the address.
                            </h3>
                            <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                The link shows photos, details and the asking price. The exact
                                address, the owner&apos;s lowest price and your commission stay
                                hidden. To ask anything or book a viewing, the client replies to
                                you.
                            </p>
                        </div>
                    </div>
                    <div
                        className="lp-rv2 lp-mf"
                        style={{
                            flex: "0 0 calc((100% - 24px) / 2)",
                            minWidth: "0",
                            display: "flex",
                        }}
                    >
                        <div
                            className="lp-card lp-fc"
                            style={{
                                flex: "1",
                                minWidth: "0",
                                background: "#fff",
                                border: "1px solid #E4DED2",
                                borderRadius: "20px",
                                padding: "28px",
                                display: "flex",
                                flexDirection: "column",
                                gap: "12px",
                            }}
                        >
                            <p style={{ ...LABEL, color: "#52564B" }}>The problem</p>
                            <p style={{ margin: "0", fontSize: "16px", color: "var(--color-ink)" }}>
                                The owner calls again to ask if there is any update.
                            </p>
                            <div
                                style={{ height: "1px", background: "#E4DED2", margin: "4px 0" }}
                            />
                            <p style={{ ...LABEL, color: "#1B7A5A" }}>The fix</p>
                            <h3
                                style={{
                                    margin: "0",
                                    fontFamily: HEADING,
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    letterSpacing: "-.01em",
                                    lineHeight: "1.2",
                                    color: "var(--color-ink)",
                                }}
                            >
                                Each listing&apos;s progress in one place.
                            </h3>
                            <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                Open the listing to see the clients you attached to it, the site
                                visits done and the highest offer so far.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
