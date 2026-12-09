/* eslint-disable @next/next/no-img-element */

export function LandingHow() {
    return (
        <>
            <section
                className="lp-sec"
                id="how"
                style={{
                    position: "relative",
                    overflow: "clip",
                    background: "#0F3D2E",
                    color: "#EFEAE0",
                    padding: "96px 0",
                }}
            >
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: "0",
                        backgroundImage:
                            "linear-gradient(rgba(239,234,224,.05) 1px,transparent 1px),linear-gradient(90deg,rgba(239,234,224,.05) 1px,transparent 1px)",
                        backgroundSize: "48px 48px",
                        WebkitMaskImage:
                            "radial-gradient(ellipse at 50% 40%,#000 25%,transparent 75%)",
                        maskImage: "radial-gradient(ellipse at 50% 40%,#000 25%,transparent 75%)",
                    }}
                ></div>
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: "-120px",
                        top: "60px",
                        width: "520px",
                        height: "520px",
                        borderRadius: "50%",
                        background:
                            "radial-gradient(closest-side,rgba(201,242,77,.22),rgba(201,242,77,0))",
                        animation: "lp-hwd 16s ease-in-out infinite alternate",
                    }}
                ></div>
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        right: "-140px",
                        bottom: "40px",
                        width: "560px",
                        height: "560px",
                        borderRadius: "50%",
                        background:
                            "radial-gradient(closest-side,rgba(27,122,90,.55),rgba(27,122,90,0))",
                        animation: "lp-hwd 19s ease-in-out -6s infinite alternate-reverse",
                    }}
                ></div>
                <div
                    className="lp-c"
                    style={{
                        position: "relative",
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
                                color: "rgba(239,234,224,.8)",
                                lineHeight: "1.2",
                            }}
                        >
                            How it starts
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
                            <span style={{ color: "#EFEAE0" }}>Three steps.</span>{" "}
                            <span style={{ color: "#C9F24D" }}>Start with one listing.</span>
                        </h2>
                        <p
                            style={{
                                margin: "0",
                                maxWidth: "520px",
                                textAlign: "center",
                                fontSize: "16px",
                                color: "rgba(239,234,224,.85)",
                            }}
                        >
                            Sign up, add one property and one client, then book a visit between
                            them. That is the whole setup.
                        </p>
                    </div>
                    <div
                        style={{
                            width: "100%",
                            display: "flex",
                            flexDirection: "column",
                            gap: "24px",
                        }}
                    >
                        <div className="lp-hrow" style={{ display: "flex", gap: "24px" }}>
                            <div
                                className="lp-hwa lp-tile"
                                style={{ flex: "4 1 0", minWidth: "0", display: "flex" }}
                            >
                                <div
                                    className="lp-ti"
                                    style={{
                                        position: "relative",
                                        overflow: "hidden",
                                        borderRadius: "28px",
                                        height: "380px",
                                        boxSizing: "border-box",
                                        border: "1px solid rgba(239,234,224,.16)",
                                        color: "#EFEAE0",
                                        background: "#0B1F17",
                                        flex: "1",
                                        minWidth: "0",
                                    }}
                                >
                                    <img
                                        className="lp-hwp"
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
                                                "linear-gradient(180deg,rgba(11,31,23,.94) 0%,rgba(11,31,23,.72) 48%,rgba(11,31,23,.3) 100%)",
                                        }}
                                    ></div>
                                    <div
                                        className="lp-tx"
                                        style={{
                                            position: "absolute",
                                            left: "28px",
                                            right: "28px",
                                            top: "28px",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                alignSelf: "flex-start",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                minHeight: "26px",
                                                padding: "0 12px",
                                                borderRadius: "999px",
                                                background: "#C9F24D",
                                                color: "#1E3A05",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".04em",
                                            }}
                                        >
                                            Step 1
                                        </span>
                                        <h3
                                            className="lp-h3"
                                            style={{
                                                margin: "0",
                                                fontFamily:
                                                    "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                fontSize: "30px",
                                                fontWeight: "700",
                                                letterSpacing: "-.02em",
                                                lineHeight: "1.08",
                                                color: "#EFEAE0",
                                            }}
                                        >
                                            Create your account.
                                        </h3>
                                        <p
                                            style={{
                                                margin: "0",
                                                fontSize: "15px",
                                                color: "rgba(239,234,224,.85)",
                                            }}
                                        >
                                            Sign up as a broker with your name, phone number and
                                            city.
                                        </p>
                                    </div>
                                    <div
                                        className="lp-sh"
                                        style={{
                                            position: "absolute",
                                            left: "28px",
                                            right: "28px",
                                            bottom: "-44px",
                                            height: "176px",
                                            borderRadius: "16px",
                                            overflow: "hidden",
                                            background: "#EFEAE0",
                                            boxShadow: "0 24px 48px -16px rgba(0,0,0,.6)",
                                            animation: "lp-hwf 6s ease-in-out infinite",
                                        }}
                                    >
                                        <img
                                            src="/landing/step-sign-up.webp"
                                            alt="Sign-up screen: choose the country where you work, then continue"
                                            style={{
                                                position: "absolute",
                                                inset: "0",
                                                width: "100%",
                                                height: "100%",
                                                objectFit: "cover",
                                                objectPosition: "center 38%",
                                            }}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <span
                                        className="lp-chip"
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            right: "40px",
                                            top: "218px",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            minHeight: "36px",
                                            padding: "0 14px",
                                            borderRadius: "999px",
                                            background: "#fff",
                                            color: "var(--color-ink)",
                                            fontSize: "13px",
                                            fontWeight: "600",
                                            boxShadow: "0 12px 24px -8px rgba(0,0,0,.5)",
                                            opacity: "0",
                                            animation: "lp-hwt 8s var(--ease) 0s infinite",
                                        }}
                                    >
                                        <span
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                width: "20px",
                                                height: "20px",
                                                borderRadius: "50%",
                                                background: "#C9F24D",
                                                color: "#1E3A05",
                                            }}
                                        >
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M5 12l5 5l10-10" />
                                            </svg>
                                        </span>
                                        Account created
                                    </span>
                                </div>
                            </div>
                            <div
                                className="lp-hwb lp-tile"
                                style={{ flex: "8 1 0", minWidth: "0", display: "flex" }}
                            >
                                <div
                                    className="lp-ti"
                                    style={{
                                        position: "relative",
                                        overflow: "hidden",
                                        borderRadius: "28px",
                                        height: "380px",
                                        boxSizing: "border-box",
                                        border: "1px solid rgba(239,234,224,.16)",
                                        color: "#EFEAE0",
                                        background: "#0B1F17",
                                        flex: "1",
                                        minWidth: "0",
                                    }}
                                >
                                    <img
                                        className="lp-hwp"
                                        src="/properties/2.jpg"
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
                                                "linear-gradient(90deg,rgba(11,31,23,.96) 0%,rgba(11,31,23,.88) 38%,rgba(11,31,23,.3) 75%,rgba(11,31,23,.2) 100%)",
                                        }}
                                    ></div>
                                    <div
                                        className="lp-tx"
                                        style={{
                                            position: "absolute",
                                            left: "32px",
                                            top: "32px",
                                            width: "290px",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                alignSelf: "flex-start",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                minHeight: "26px",
                                                padding: "0 12px",
                                                borderRadius: "999px",
                                                background: "#C9F24D",
                                                color: "#1E3A05",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".04em",
                                            }}
                                        >
                                            Step 2
                                        </span>
                                        <h3
                                            className="lp-h3"
                                            style={{
                                                margin: "0",
                                                fontFamily:
                                                    "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                fontSize: "30px",
                                                fontWeight: "700",
                                                letterSpacing: "-.02em",
                                                lineHeight: "1.08",
                                                color: "#EFEAE0",
                                            }}
                                        >
                                            Add listings and clients.
                                        </h3>
                                        <p
                                            style={{
                                                margin: "0",
                                                fontSize: "15px",
                                                color: "rgba(239,234,224,.85)",
                                            }}
                                        >
                                            Enter each property and each client once. Both stay
                                            ready to use.
                                        </p>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "6px",
                                                flexWrap: "wrap",
                                                marginTop: "4px",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    borderRadius: "999px",
                                                    padding: "3px 10px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    background: "rgba(239,234,224,.12)",
                                                    border: "1px solid rgba(239,234,224,.2)",
                                                    color: "#EFEAE0",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Property
                                            </span>
                                            <span
                                                style={{
                                                    borderRadius: "999px",
                                                    padding: "3px 10px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    background: "rgba(239,234,224,.12)",
                                                    border: "1px solid rgba(239,234,224,.2)",
                                                    color: "#EFEAE0",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Client
                                            </span>
                                        </div>
                                    </div>
                                    <div
                                        className="lp-sh"
                                        style={{
                                            position: "absolute",
                                            left: "372px",
                                            top: "36px",
                                            width: "380px",
                                            height: "250px",
                                            borderRadius: "14px",
                                            overflow: "hidden",
                                            background: "#EFEAE0",
                                            boxShadow: "0 24px 48px -16px rgba(0,0,0,.6)",
                                            animation: "lp-hwf 7s ease-in-out infinite",
                                        }}
                                    >
                                        <img
                                            src="/landing/step-add-property.webp"
                                            alt="Add property form: listing type and where the property is"
                                            style={{
                                                position: "absolute",
                                                left: "0",
                                                top: "0",
                                                width: "760px",
                                                maxWidth: "none",
                                            }}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <div
                                        className="lp-sh"
                                        style={{
                                            position: "absolute",
                                            right: "28px",
                                            top: "118px",
                                            width: "190px",
                                            height: "290px",
                                            borderRadius: "14px",
                                            overflow: "hidden",
                                            background: "#fff",
                                            boxShadow: "0 24px 48px -16px rgba(0,0,0,.6)",
                                            animation: "lp-hwf 6s ease-in-out -2s infinite reverse",
                                        }}
                                    >
                                        <img
                                            src="/landing/step-add-client.webp"
                                            alt="Add client drawer: name, mobile number and what they are looking for"
                                            style={{
                                                position: "absolute",
                                                left: "0",
                                                top: "0",
                                                width: "190px",
                                                maxWidth: "none",
                                            }}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <span
                                        className="lp-chip"
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            left: "372px",
                                            bottom: "28px",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            minHeight: "36px",
                                            padding: "0 14px",
                                            borderRadius: "999px",
                                            background: "#fff",
                                            color: "var(--color-ink)",
                                            fontSize: "13px",
                                            fontWeight: "600",
                                            boxShadow: "0 12px 24px -8px rgba(0,0,0,.5)",
                                            opacity: "0",
                                            animation: "lp-hwt 8s var(--ease) 2.5s infinite",
                                        }}
                                    >
                                        <span
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                width: "20px",
                                                height: "20px",
                                                borderRadius: "50%",
                                                background: "#C9F24D",
                                                color: "#1E3A05",
                                            }}
                                        >
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M5 12l5 5l10-10" />
                                            </svg>
                                        </span>
                                        Client saved
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div className="lp-hrow" style={{ display: "flex", gap: "24px" }}>
                            <div
                                className="lp-hwa lp-tile"
                                style={{ flex: "8 1 0", minWidth: "0", display: "flex" }}
                            >
                                <div
                                    className="lp-ti"
                                    style={{
                                        position: "relative",
                                        overflow: "hidden",
                                        borderRadius: "28px",
                                        height: "380px",
                                        boxSizing: "border-box",
                                        border: "1px solid rgba(239,234,224,.16)",
                                        color: "#EFEAE0",
                                        background: "#0B1F17",
                                        flex: "1",
                                        minWidth: "0",
                                    }}
                                >
                                    <img
                                        className="lp-hwp"
                                        src="/properties/3.jpg"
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
                                                "linear-gradient(270deg,rgba(11,31,23,.96) 0%,rgba(11,31,23,.88) 40%,rgba(11,31,23,.3) 78%,rgba(11,31,23,.2) 100%)",
                                        }}
                                    ></div>
                                    <div
                                        className="lp-sh"
                                        style={{
                                            position: "absolute",
                                            left: "40px",
                                            top: "28px",
                                            width: "230px",
                                            height: "360px",
                                            borderRadius: "14px",
                                            overflow: "hidden",
                                            background: "#fff",
                                            boxShadow: "0 24px 48px -16px rgba(0,0,0,.6)",
                                            animation: "lp-hwf 6.5s ease-in-out infinite",
                                        }}
                                    >
                                        <img
                                            src="/landing/step-schedule-visit.webp"
                                            alt="Schedule a visit drawer: choose a client, a property, the visit length and the date"
                                            style={{
                                                position: "absolute",
                                                left: "0",
                                                top: "0",
                                                width: "230px",
                                                maxWidth: "none",
                                            }}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </div>
                                    <span
                                        className="lp-chip"
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            left: "300px",
                                            bottom: "44px",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            gap: "8px",
                                            minHeight: "36px",
                                            padding: "0 14px",
                                            borderRadius: "999px",
                                            background: "#fff",
                                            color: "var(--color-ink)",
                                            fontSize: "13px",
                                            fontWeight: "600",
                                            boxShadow: "0 12px 24px -8px rgba(0,0,0,.5)",
                                            opacity: "0",
                                            animation: "lp-hwt 8s var(--ease) 5s infinite",
                                        }}
                                    >
                                        <span
                                            style={{
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                width: "20px",
                                                height: "20px",
                                                borderRadius: "50%",
                                                background: "#C9F24D",
                                                color: "#1E3A05",
                                            }}
                                        >
                                            <svg
                                                width="14"
                                                height="14"
                                                viewBox="0 0 24 24"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="3.5"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                <path d="M5 12l5 5l10-10" />
                                            </svg>
                                        </span>
                                        Visit scheduled
                                    </span>
                                    <div
                                        className="lp-tx"
                                        style={{
                                            position: "absolute",
                                            right: "32px",
                                            top: "32px",
                                            width: "330px",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                alignSelf: "flex-start",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                minHeight: "26px",
                                                padding: "0 12px",
                                                borderRadius: "999px",
                                                background: "#C9F24D",
                                                color: "#1E3A05",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".04em",
                                            }}
                                        >
                                            Step 3
                                        </span>
                                        <h3
                                            className="lp-h3"
                                            style={{
                                                margin: "0",
                                                fontFamily:
                                                    "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                fontSize: "30px",
                                                fontWeight: "700",
                                                letterSpacing: "-.02em",
                                                lineHeight: "1.08",
                                                color: "#EFEAE0",
                                            }}
                                        >
                                            Book visits, track deals.
                                        </h3>
                                        <p
                                            style={{
                                                margin: "0",
                                                fontSize: "15px",
                                                color: "rgba(239,234,224,.85)",
                                            }}
                                        >
                                            Schedule site visits and move each client toward a
                                            closed deal.
                                        </p>
                                        <div
                                            style={{
                                                display: "flex",
                                                gap: "6px",
                                                flexWrap: "wrap",
                                                marginTop: "4px",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    borderRadius: "999px",
                                                    padding: "3px 10px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    background: "rgba(239,234,224,.12)",
                                                    border: "1px solid rgba(239,234,224,.2)",
                                                    color: "#EFEAE0",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Site visit
                                            </span>
                                            <span
                                                style={{
                                                    borderRadius: "999px",
                                                    padding: "3px 10px",
                                                    fontSize: "12px",
                                                    fontWeight: "600",
                                                    background: "rgba(239,234,224,.12)",
                                                    border: "1px solid rgba(239,234,224,.2)",
                                                    color: "#EFEAE0",
                                                    whiteSpace: "nowrap",
                                                }}
                                            >
                                                Deal
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div
                                className="lp-hwc lp-tile"
                                style={{ flex: "4 1 0", minWidth: "0", display: "flex" }}
                            >
                                <div
                                    className="lp-ti"
                                    style={{
                                        position: "relative",
                                        overflow: "hidden",
                                        borderRadius: "28px",
                                        height: "380px",
                                        boxSizing: "border-box",
                                        border: "1px solid rgba(239,234,224,.16)",
                                        flex: "1",
                                        minWidth: "0",
                                        background: "#C9F24D",
                                        color: "#1E3A05",
                                        borderColor: "#C9F24D",
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            right: "-70px",
                                            bottom: "-70px",
                                            width: "260px",
                                            height: "260px",
                                            borderRadius: "50%",
                                            border: "2px solid #1E3A05",
                                            opacity: "0",
                                            animation: "lp-hwg 3.6s ease-out 0s infinite",
                                        }}
                                    ></span>
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            right: "-70px",
                                            bottom: "-70px",
                                            width: "260px",
                                            height: "260px",
                                            borderRadius: "50%",
                                            border: "2px solid #1E3A05",
                                            opacity: "0",
                                            animation: "lp-hwg 3.6s ease-out 1.2s infinite",
                                        }}
                                    ></span>
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            right: "-70px",
                                            bottom: "-70px",
                                            width: "260px",
                                            height: "260px",
                                            borderRadius: "50%",
                                            border: "2px solid #1E3A05",
                                            opacity: "0",
                                            animation: "lp-hwg 3.6s ease-out 2.4s infinite",
                                        }}
                                    ></span>
                                    <div
                                        className="lp-tx"
                                        style={{
                                            position: "absolute",
                                            left: "28px",
                                            right: "28px",
                                            top: "28px",
                                            bottom: "28px",
                                            display: "flex",
                                            flexDirection: "column",
                                            gap: "12px",
                                        }}
                                    >
                                        <p
                                            style={{
                                                margin: "0",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".1em",
                                                textTransform: "uppercase",
                                            }}
                                        >
                                            Ready when you are
                                        </p>
                                        <h3
                                            className="lp-h3"
                                            style={{
                                                margin: "0",
                                                fontFamily:
                                                    "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                fontSize: "30px",
                                                fontWeight: "700",
                                                letterSpacing: "-.02em",
                                                lineHeight: "1.05",
                                            }}
                                        >
                                            Start with one listing.
                                        </h3>
                                        <p
                                            style={{
                                                margin: "0",
                                                fontSize: "15px",
                                                color: "#1E3A05",
                                            }}
                                        >
                                            Create your broker account, add a property and book your
                                            first visit.
                                        </p>
                                        <span
                                            style={{
                                                marginTop: "auto",
                                                position: "relative",
                                                display: "inline-flex",
                                                alignSelf: "flex-start",
                                            }}
                                        >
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
                                                    background: "#0B1F17",
                                                    color: "#C9F24D",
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
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
