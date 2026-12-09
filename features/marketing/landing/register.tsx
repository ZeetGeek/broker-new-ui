/* eslint-disable @next/next/no-img-element */

export function LandingRegister() {
    return (
        <>
            <section
                className="lp-sec"
                id="register"
                style={{
                    position: "relative",
                    overflow: "clip",
                    background: "#0B1F17",
                    color: "#EFEAE0",
                    padding: "128px 0",
                }}
            >
                <img
                    src="/properties/1.jpg"
                    alt=""
                    style={{
                        position: "absolute",
                        inset: "0",
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                    }}
                    loading="lazy"
                    decoding="async"
                />
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: "0",
                        background:
                            "linear-gradient(to bottom,rgba(11,31,23,.62),rgba(11,31,23,.82))",
                    }}
                ></div>
                <div
                    className="lp-rv lp-c"
                    style={{
                        position: "relative",
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 32px",
                        boxSizing: "border-box",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "24px",
                        textAlign: "center",
                    }}
                >
                    <h2
                        className="lp-h2"
                        style={{
                            margin: "0",
                            maxWidth: "820px",
                            fontFamily:
                                "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                            fontSize: "44px",
                            lineHeight: "1.08",
                            letterSpacing: "-.02em",
                            fontWeight: "700",
                            textShadow: "0 2px 24px #0B1F17",
                        }}
                    >
                        <span style={{ color: "#EFEAE0" }}>Your listings, clients and visits.</span>{" "}
                        <span style={{ color: "#C9F24D" }}>One account.</span>
                    </h2>
                    <p
                        style={{
                            margin: "0",
                            maxWidth: "480px",
                            fontSize: "16px",
                            color: "rgba(239,234,224,.92)",
                        }}
                    >
                        Create your broker account and add your first listing.
                    </p>
                    <span style={{ position: "relative", display: "inline-flex" }}>
                        <a
                            className="lp-btn"
                            href="/register?portal=broker"
                            style={{
                                position: "relative",
                                display: "inline-flex",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: "10px",
                                minHeight: "52px",
                                padding: "0 24px",
                                borderRadius: "12px",
                                background: "#C9F24D",
                                color: "#1E3A05",
                                fontWeight: "600",
                                fontSize: "16px",
                                textDecoration: "none",
                            }}
                        >
                            <svg
                                width="20"
                                height="20"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                aria-hidden="true"
                            >
                                <path d="M8 7a4 4 0 1 0 8 0a4 4 0 0 0 -8 0" />
                                <path d="M16 19h6" />
                                <path d="M19 16v6" />
                                <path d="M6 21v-2a4 4 0 0 1 4 -4h4" />
                            </svg>
                            Create broker account
                        </a>
                    </span>
                </div>
            </section>
        </>
    );
}
