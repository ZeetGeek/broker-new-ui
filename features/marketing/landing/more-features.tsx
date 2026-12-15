export function LandingMoreFeatures() {
    return (
        <>
            <section className="lp-sec" id="more-features" style={{ padding: "96px 0" }}>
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
                        <p
                            style={{
                                margin: "0",
                                fontSize: "12px",
                                fontWeight: "600",
                                letterSpacing: ".1em",
                                textTransform: "uppercase",
                                color: "#52564B",
                                lineHeight: "1.2",
                            }}
                        >
                            Features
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
                                Built for a broker&apos;s day.
                            </span>{" "}
                            <span style={{ color: "#1B7A5A" }}>Nothing you do not need.</span>
                        </h2>
                        <p
                            style={{
                                margin: "0",
                                maxWidth: "560px",
                                textAlign: "center",
                                fontSize: "16px",
                                color: "#52564B",
                            }}
                        >
                            Small details that save time on every listing, client and visit.
                        </p>
                    </div>
                    <div
                        className="lp-mfw"
                        style={{ width: "100%", display: "flex", flexWrap: "wrap", gap: "24px" }}
                    >
                        <div
                            className="lp-rv lp-mf"
                            style={{
                                flex: "0 0 calc((100% - 48px) / 3)",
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
                                <span
                                    className="lp-ft"
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "48px",
                                        height: "48px",
                                        borderRadius: "12px",
                                        background: "#E3F2EA",
                                        color: "#1B7A5A",
                                    }}
                                >
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M3 21h18" />
                                        <path d="M5 21V7l8-4v18" />
                                        <path d="M19 21V11l-6-4" />
                                        <path d="M9 9v.01M9 12v.01M9 15v.01M9 18v.01" />
                                    </svg>
                                </span>
                                <h3
                                    style={{
                                        margin: "8px 0 0",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        letterSpacing: "-.01em",
                                        lineHeight: "1.2",
                                        color: "var(--color-ink)",
                                    }}
                                >
                                    One form for every property.
                                </h3>
                                <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                    Add photos, price and amenities once. Use Quick add to get a
                                    listing up fast, or Save draft to finish it later.
                                </p>
                            </div>
                        </div>
                        <div
                            className="lp-rv2 lp-mf"
                            style={{
                                flex: "0 0 calc((100% - 48px) / 3)",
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
                                <span
                                    className="lp-ft"
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "48px",
                                        height: "48px",
                                        borderRadius: "12px",
                                        background: "#E3F2EA",
                                        color: "#1B7A5A",
                                    }}
                                >
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0" />
                                        <path d="M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                        <path d="M21 21v-2a4 4 0 0 0 -3 -3.85" />
                                    </svg>
                                </span>
                                <h3
                                    style={{
                                        margin: "8px 0 0",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        letterSpacing: "-.01em",
                                        lineHeight: "1.2",
                                        color: "var(--color-ink)",
                                    }}
                                >
                                    Clients with what they want.
                                </h3>
                                <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                    Note whether a client wants to buy or rent, the areas they like
                                    and their budget. Then attach properties to them.
                                </p>
                            </div>
                        </div>
                        <div
                            className="lp-rv3 lp-mf"
                            style={{
                                flex: "0 0 calc((100% - 48px) / 3)",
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
                                <span
                                    className="lp-ft"
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "48px",
                                        height: "48px",
                                        borderRadius: "12px",
                                        background: "#E3F2EA",
                                        color: "#1B7A5A",
                                    }}
                                >
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M18 5h-11h3a4 4 0 0 1 0 8h-3l6 6" />
                                        <path d="M7 9h11" />
                                    </svg>
                                </span>
                                <h3
                                    style={{
                                        margin: "8px 0 0",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        letterSpacing: "-.01em",
                                        lineHeight: "1.2",
                                        color: "var(--color-ink)",
                                    }}
                                >
                                    Prices the way you say them.
                                </h3>
                                <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                    Amounts show in lakh and crore, such as ₹35 L or ₹4.8 Cr, so
                                    nobody has to count zeros.
                                </p>
                            </div>
                        </div>
                        <div
                            className="lp-rv lp-mf"
                            style={{
                                flex: "0 0 calc((100% - 48px) / 3)",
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
                                <span
                                    className="lp-ft"
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "48px",
                                        height: "48px",
                                        borderRadius: "12px",
                                        background: "#E3F2EA",
                                        color: "#1B7A5A",
                                    }}
                                >
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M4 7a2 2 0 0 1 2 -2h12a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-12a2 2 0 0 1 -2 -2v-12z" />
                                        <path d="M16 3v4" />
                                        <path d="M8 3v4" />
                                        <path d="M4 11h16" />
                                    </svg>
                                </span>
                                <h3
                                    style={{
                                        margin: "8px 0 0",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        letterSpacing: "-.01em",
                                        lineHeight: "1.2",
                                        color: "var(--color-ink)",
                                    }}
                                >
                                    Visits of the right length.
                                </h3>
                                <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                    Pick a client and a property, choose 30 minutes, 45 minutes or
                                    an hour, and set a reminder.
                                </p>
                            </div>
                        </div>
                        <div
                            className="lp-rv2 lp-mf"
                            style={{
                                flex: "0 0 calc((100% - 48px) / 3)",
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
                                <span
                                    className="lp-ft"
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "48px",
                                        height: "48px",
                                        borderRadius: "12px",
                                        background: "#E3F2EA",
                                        color: "#1B7A5A",
                                    }}
                                >
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M4 4h16v16h-16z" />
                                        <path d="M8 12l3 3l5 -6" />
                                    </svg>
                                </span>
                                <h3
                                    style={{
                                        margin: "8px 0 0",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        letterSpacing: "-.01em",
                                        lineHeight: "1.2",
                                        color: "var(--color-ink)",
                                    }}
                                >
                                    Follow-ups that do not slip.
                                </h3>
                                <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                    Type a task the way you say it, like &quot;Call Rahul tomorrow
                                    5pm&quot;, and the day and time fill in. View 1, 3, 5 or 7 days
                                    at a time.
                                </p>
                            </div>
                        </div>
                        <div
                            className="lp-rv3 lp-mf"
                            style={{
                                flex: "0 0 calc((100% - 48px) / 3)",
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
                                <span
                                    className="lp-ft"
                                    style={{
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        width: "48px",
                                        height: "48px",
                                        borderRadius: "12px",
                                        background: "#E3F2EA",
                                        color: "#1B7A5A",
                                    }}
                                >
                                    <svg
                                        width="24"
                                        height="24"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        aria-hidden="true"
                                    >
                                        <path d="M3 17l6 -6l4 4l8 -8" />
                                        <path d="M14 7h7v7" />
                                    </svg>
                                </span>
                                <h3
                                    style={{
                                        margin: "8px 0 0",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "20px",
                                        fontWeight: "600",
                                        letterSpacing: "-.01em",
                                        lineHeight: "1.2",
                                        color: "var(--color-ink)",
                                    }}
                                >
                                    Know what you earn.
                                </h3>
                                <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                    See your estimated commission by month and by area, based on the
                                    commission set on each listing.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
