/* eslint-disable @next/next/no-img-element */

export function LandingFeatures() {
    return (
        <>
            <section
                className="lp-sec"
                id="features"
                style={{ padding: "96px 0", overflow: "clip" }}
            >
                <div
                    className="lp-rv lp-c lp-hg"
                    style={{
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 32px",
                        boxSizing: "border-box",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "12px",
                        marginBottom: "48px",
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
                            textAlign: "center",
                        }}
                    >
                        What you get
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
                            textAlign: "center",
                        }}
                    >
                        <span style={{ color: "var(--color-ink)" }}>
                            Listings, clients and visits.
                        </span>{" "}
                        <span style={{ color: "#1B7A5A" }}>All in one place.</span>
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
                        No more searching WhatsApp chats, a diary and a spreadsheet for one number.
                        Every listing, client and visit is in one account on your phone.
                    </p>
                </div>
                <div className="lp-rv2">
                    <div
                        className="lp-mq"
                        style={{
                            display: "flex",
                            width: "max-content",
                            animation: "lp-marq 48s linear infinite",
                        }}
                    >
                        <div
                            style={{
                                display: "flex",
                                gap: "16px",
                                paddingRight: "16px",
                                flex: "none",
                            }}
                        >
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/1.jpg"
                                        alt="Modern white villa with a swimming pool"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Villa with a pool
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹4.8 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/2.jpg"
                                        alt="Grey house with a stone chimney and palm trees"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Independent house
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹1.9 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/3.jpg"
                                        alt="Shingled house with a long white porch"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Farmhouse
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹2.6 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/4.jpg"
                                        alt="White brick house with brown shutters"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Row house
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹95 L
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/5.jpg"
                                        alt="Timber house lit up at dusk"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Hillside cottage
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹3.2 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/6.jpg"
                                        alt="Shingled house with a wraparound porch and lawn"
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Bungalow
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹2.4 Cr
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div
                            aria-hidden="true"
                            style={{
                                display: "flex",
                                gap: "16px",
                                paddingRight: "16px",
                                flex: "none",
                            }}
                        >
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/1.jpg"
                                        alt=""
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Villa with a pool
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹4.8 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/2.jpg"
                                        alt=""
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Independent house
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹1.9 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/3.jpg"
                                        alt=""
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Farmhouse
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹2.6 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/4.jpg"
                                        alt=""
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Row house
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹95 L
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/5.jpg"
                                        alt=""
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Hillside cottage
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹3.2 Cr
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-card"
                                style={{
                                    flex: "none",
                                    width: "280px",
                                    background: "#fff",
                                    border: "1px solid #E4DED2",
                                    borderRadius: "16px",
                                    overflow: "hidden",
                                }}
                            >
                                <div className="lp-zi" style={{ height: "180px" }}>
                                    <img
                                        src="/properties/6.jpg"
                                        alt=""
                                        style={{
                                            display: "block",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "cover",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <div
                                    style={{
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "space-between",
                                        gap: "8px",
                                        padding: "12px 14px",
                                    }}
                                >
                                    <span style={{ fontSize: "14px", fontWeight: "600" }}>
                                        Bungalow
                                    </span>
                                    <span
                                        style={{
                                            fontWeight: "700",
                                            color: "#1B7A5A",
                                            fontVariantNumeric: "tabular-nums",
                                        }}
                                    >
                                        ₹2.4 Cr
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
