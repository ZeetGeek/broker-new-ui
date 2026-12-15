import { SceneSmall } from "./scene-small";

/* eslint-disable @next/next/no-img-element */

export function LandingScene() {
    return (
        <>
            <SceneSmall />
            <section className="lp-lt lp-sec" style={{ padding: "0 0 96px" }}>
                <div
                    className="lp-c"
                    style={{
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 32px",
                        boxSizing: "border-box",
                    }}
                >
                    <div
                        className="lp-ds"
                        style={{
                            position: "relative",
                            overflow: "clip",
                            display: "flex",
                            minHeight: "660px",
                            borderRadius: "28px",
                            color: "#EFEAE0",
                            background:
                                "radial-gradient(600px 360px at 88% 0%,rgba(201,242,77,.14),transparent 70%),linear-gradient(135deg,#0F3D2E,#0B1F17)",
                        }}
                    >
                        <div
                            className="lp-rail"
                            style={{
                                flex: "0 0 380px",
                                boxSizing: "border-box",
                                padding: "40px 24px 40px 56px",
                                display: "flex",
                                flexDirection: "column",
                                position: "relative",
                                zIndex: "4",
                            }}
                        >
                            <p
                                className="lp-dseye lp-rv"
                                style={{
                                    margin: "0",
                                    fontSize: "12px",
                                    fontWeight: "600",
                                    letterSpacing: ".1em",
                                    textTransform: "uppercase",
                                    color: "#C9F24D",
                                }}
                            >
                                One property, start to finish
                            </p>
                            <h2
                                className="lp-h2 lp-rv"
                                style={{
                                    margin: "12px 0 0",
                                    fontFamily:
                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                    fontSize: "44px",
                                    lineHeight: "1.08",
                                    letterSpacing: "-.02em",
                                    fontWeight: "700",
                                    textWrap: "balance",
                                }}
                            >
                                <span style={{ color: "#EFEAE0" }}>Add it once.</span>{" "}
                                <span style={{ color: "#C9F24D" }}>Follow it all the way.</span>
                            </h2>
                            <p
                                className="lp-rv2"
                                style={{
                                    margin: "16px 0 28px",
                                    fontSize: "16px",
                                    color: "rgba(239,234,224,.85)",
                                }}
                            >
                                The same property carries from its listing to a client, a site visit
                                and a deal.
                            </p>
                            <div className="lp-dsnav lp-rv2" style={{ marginTop: "auto" }}>
                                <div className="lp-dsscroll">
                                    <a
                                        href="#scene-card-1"
                                        className="lp-dsr lp-dsr1"
                                        style={{
                                            display: "flex",
                                            gap: "16px",
                                            alignItems: "flex-start",
                                            padding: "16px 14px",
                                            margin: "0 -14px",
                                            borderTop: "1px solid rgba(239,234,224,.14)",
                                            borderRadius: "12px",
                                            textDecoration: "none",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 24px",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".08em",
                                                color: "#C9F24D",
                                                paddingTop: "5px",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            01
                                        </span>
                                        <div>
                                            <div
                                                className="lp-dst"
                                                style={{
                                                    fontFamily:
                                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                    fontSize: "20px",
                                                    fontWeight: "600",
                                                    lineHeight: "1.2",
                                                    color: "#EFEAE0",
                                                }}
                                            >
                                                Property listings
                                            </div>
                                            <p
                                                style={{
                                                    margin: "4px 0 0",
                                                    fontSize: "16px",
                                                    color: "rgba(239,234,224,.8)",
                                                }}
                                            >
                                                Photos, details and price in one record.
                                            </p>
                                        </div>
                                    </a>
                                    <a
                                        href="#scene-card-2"
                                        className="lp-dsr lp-dsr2"
                                        style={{
                                            display: "flex",
                                            gap: "16px",
                                            alignItems: "flex-start",
                                            padding: "16px 14px",
                                            margin: "0 -14px",
                                            borderTop: "1px solid rgba(239,234,224,.14)",
                                            borderRadius: "12px",
                                            textDecoration: "none",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 24px",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".08em",
                                                color: "#C9F24D",
                                                paddingTop: "5px",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            02
                                        </span>
                                        <div>
                                            <div
                                                className="lp-dst"
                                                style={{
                                                    fontFamily:
                                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                    fontSize: "20px",
                                                    fontWeight: "600",
                                                    lineHeight: "1.2",
                                                    color: "#EFEAE0",
                                                }}
                                            >
                                                Client records
                                            </div>
                                            <p
                                                style={{
                                                    margin: "4px 0 0",
                                                    fontSize: "16px",
                                                    color: "rgba(239,234,224,.8)",
                                                }}
                                            >
                                                Buyers and tenants, each with a budget.
                                            </p>
                                        </div>
                                    </a>
                                    <a
                                        href="#scene-card-3"
                                        className="lp-dsr lp-dsr3"
                                        style={{
                                            display: "flex",
                                            gap: "16px",
                                            alignItems: "flex-start",
                                            padding: "16px 14px",
                                            margin: "0 -14px",
                                            borderTop: "1px solid rgba(239,234,224,.14)",
                                            borderRadius: "12px",
                                            textDecoration: "none",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 24px",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".08em",
                                                color: "#C9F24D",
                                                paddingTop: "5px",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            03
                                        </span>
                                        <div>
                                            <div
                                                className="lp-dst"
                                                style={{
                                                    fontFamily:
                                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                    fontSize: "20px",
                                                    fontWeight: "600",
                                                    lineHeight: "1.2",
                                                    color: "#EFEAE0",
                                                }}
                                            >
                                                Site visits
                                            </div>
                                            <p
                                                style={{
                                                    margin: "4px 0 0",
                                                    fontSize: "16px",
                                                    color: "rgba(239,234,224,.8)",
                                                }}
                                            >
                                                See your whole day in order.
                                            </p>
                                        </div>
                                    </a>
                                    <a
                                        href="#scene-card-4"
                                        className="lp-dsr lp-dsr4"
                                        style={{
                                            display: "flex",
                                            gap: "16px",
                                            alignItems: "flex-start",
                                            padding: "16px 14px",
                                            margin: "0 -14px",
                                            borderTop: "1px solid rgba(239,234,224,.14)",
                                            borderRadius: "12px",
                                            textDecoration: "none",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 24px",
                                                fontSize: "12px",
                                                fontWeight: "700",
                                                letterSpacing: ".08em",
                                                color: "#C9F24D",
                                                paddingTop: "5px",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            04
                                        </span>
                                        <div>
                                            <div
                                                className="lp-dst"
                                                style={{
                                                    fontFamily:
                                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                                    fontSize: "20px",
                                                    fontWeight: "600",
                                                    lineHeight: "1.2",
                                                    color: "#EFEAE0",
                                                }}
                                            >
                                                Deals
                                            </div>
                                            <p
                                                style={{
                                                    margin: "4px 0 0",
                                                    fontSize: "16px",
                                                    color: "rgba(239,234,224,.8)",
                                                }}
                                            >
                                                Follow each client from first call to a closed deal.
                                            </p>
                                        </div>
                                    </a>
                                </div>
                            </div>
                        </div>
                        <div
                            className="lp-stage"
                            style={{
                                position: "relative",
                                flex: "1",
                                minWidth: "0",
                                backgroundImage:
                                    "radial-gradient(rgba(239,234,224,.1) 1px,transparent 1px)",
                                backgroundSize: "22px 22px",
                            }}
                        >
                            <svg
                                aria-hidden="true"
                                viewBox="0 0 836 640"
                                preserveAspectRatio="xMinYMin meet"
                                style={{
                                    position: "absolute",
                                    inset: "0",
                                    width: "100%",
                                    height: "100%",
                                    pointerEvents: "none",
                                    overflow: "visible",
                                }}
                            >
                                <g
                                    fill="none"
                                    stroke="#C9F24D"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    opacity=".7"
                                >
                                    <path
                                        className="lp-dsl"
                                        pathLength="100"
                                        d="M368 160 C396 160 392 104 420 104"
                                    />
                                    <path
                                        className="lp-dsl"
                                        pathLength="100"
                                        d="M585 151 C585 200 618 210 618 258"
                                    />
                                    <path
                                        className="lp-dsl"
                                        pathLength="100"
                                        d="M618 391 C618 450 450 448 450 500"
                                    />
                                </g>
                            </svg>
                            <div
                                id="scene-card-1"
                                className="lp-dc lp-dc1"
                                style={{
                                    position: "absolute",
                                    left: "28px",
                                    top: "64px",
                                    width: "340px",
                                    height: "400px",
                                    zIndex: "1",
                                }}
                            >
                                <div
                                    className="lp-dci"
                                    style={{
                                        position: "relative",
                                        width: "100%",
                                        height: "100%",
                                        transform: "rotate(-3deg)",
                                        borderRadius: "18px", // the highlight ring follows this
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            left: "-12px",
                                            top: "-12px",
                                            zIndex: "3",
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            background: "#C9F24D",
                                            color: "#1E3A05",
                                            fontSize: "12px",
                                            fontWeight: "700",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            boxShadow: "0 4px 12px rgba(0,0,0,.3)",
                                        }}
                                    >
                                        01
                                    </span>
                                    <div
                                        style={{
                                            position: "relative",
                                            width: "100%",
                                            height: "100%",
                                            borderRadius: "18px",
                                            overflow: "hidden",
                                            boxShadow: "0 24px 48px -16px rgba(0,0,0,.55)",
                                        }}
                                    >
                                        <div
                                            role="img"
                                            aria-label="Sample listing photos that change in turn, each with its price and details"
                                            style={{
                                                position: "absolute",
                                                inset: "0",
                                                overflow: "hidden",
                                            }}
                                        >
                                            <img
                                                src="/properties/1.jpg"
                                                alt="Modern white villa with a swimming pool"
                                                style={{
                                                    position: "absolute",
                                                    inset: "0",
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                    opacity: "1",
                                                    animation:
                                                        "lp-slide 15s ease-in-out 0s infinite",
                                                }}
                                                loading="lazy"
                                                decoding="async"
                                            />
                                            <img
                                                src="/properties/2.jpg"
                                                alt=""
                                                style={{
                                                    position: "absolute",
                                                    inset: "0",
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                    opacity: "0",
                                                    animation:
                                                        "lp-slide 15s ease-in-out 5s infinite",
                                                }}
                                                loading="lazy"
                                                decoding="async"
                                            />
                                            <img
                                                src="/properties/3.jpg"
                                                alt=""
                                                style={{
                                                    position: "absolute",
                                                    inset: "0",
                                                    width: "100%",
                                                    height: "100%",
                                                    objectFit: "cover",
                                                    opacity: "0",
                                                    animation:
                                                        "lp-slide 15s ease-in-out 10s infinite",
                                                }}
                                                loading="lazy"
                                                decoding="async"
                                            />
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    left: "14px",
                                                    right: "14px",
                                                    bottom: "36px",
                                                    background: "#fff",
                                                    color: "var(--color-ink)",
                                                    borderRadius: "14px",
                                                    padding: "14px 16px",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: "8px",
                                                    opacity: "1",
                                                    animation: "lp-inf 15s var(--ease) 0s infinite",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "baseline",
                                                        justifyContent: "space-between",
                                                        gap: "12px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            fontSize: "16px",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        Villa with a pool
                                                    </span>
                                                    <span
                                                        style={{
                                                            fontSize: "20px",
                                                            fontWeight: "700",
                                                            color: "#1B7A5A",
                                                            fontVariantNumeric: "tabular-nums",
                                                        }}
                                                    >
                                                        ₹4.8 Cr
                                                    </span>
                                                </div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "6px",
                                                        flexWrap: "wrap",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        4 BHK
                                                    </span>
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        3,200 sq ft
                                                    </span>
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        For sale
                                                    </span>
                                                </div>
                                            </div>
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    left: "14px",
                                                    right: "14px",
                                                    bottom: "36px",
                                                    background: "#fff",
                                                    color: "var(--color-ink)",
                                                    borderRadius: "14px",
                                                    padding: "14px 16px",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: "8px",
                                                    opacity: "0",
                                                    animation: "lp-inf 15s var(--ease) 5s infinite",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "baseline",
                                                        justifyContent: "space-between",
                                                        gap: "12px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            fontSize: "16px",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        Independent house
                                                    </span>
                                                    <span
                                                        style={{
                                                            fontSize: "20px",
                                                            fontWeight: "700",
                                                            color: "#1B7A5A",
                                                            fontVariantNumeric: "tabular-nums",
                                                        }}
                                                    >
                                                        ₹1.9 Cr
                                                    </span>
                                                </div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "6px",
                                                        flexWrap: "wrap",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        3 BHK
                                                    </span>
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        1,800 sq ft
                                                    </span>
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        For sale
                                                    </span>
                                                </div>
                                            </div>
                                            <div
                                                style={{
                                                    position: "absolute",
                                                    left: "14px",
                                                    right: "14px",
                                                    bottom: "36px",
                                                    background: "#fff",
                                                    color: "var(--color-ink)",
                                                    borderRadius: "14px",
                                                    padding: "14px 16px",
                                                    display: "flex",
                                                    flexDirection: "column",
                                                    gap: "8px",
                                                    opacity: "0",
                                                    animation:
                                                        "lp-inf 15s var(--ease) 10s infinite",
                                                }}
                                            >
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        alignItems: "baseline",
                                                        justifyContent: "space-between",
                                                        gap: "12px",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            fontSize: "16px",
                                                            fontWeight: "600",
                                                        }}
                                                    >
                                                        Farmhouse
                                                    </span>
                                                    <span
                                                        style={{
                                                            fontSize: "20px",
                                                            fontWeight: "700",
                                                            color: "#1B7A5A",
                                                            fontVariantNumeric: "tabular-nums",
                                                        }}
                                                    >
                                                        ₹2.6 Cr
                                                    </span>
                                                </div>
                                                <div
                                                    style={{
                                                        display: "flex",
                                                        gap: "6px",
                                                        flexWrap: "wrap",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        5 BHK
                                                    </span>
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        2 acres
                                                    </span>
                                                    <span
                                                        style={{
                                                            borderRadius: "999px",
                                                            padding: "2px 10px",
                                                            fontSize: "12px",
                                                            fontWeight: "600",
                                                            background: "#E3F2EA",
                                                            color: "var(--color-brand-deep)",
                                                            whiteSpace: "nowrap",
                                                        }}
                                                    >
                                                        For sale
                                                    </span>
                                                </div>
                                            </div>
                                            <div
                                                aria-hidden="true"
                                                style={{
                                                    position: "absolute",
                                                    left: "16px",
                                                    bottom: "16px",
                                                    display: "flex",
                                                    gap: "6px",
                                                }}
                                            >
                                                <span
                                                    style={{
                                                        position: "relative",
                                                        width: "28px",
                                                        height: "4px",
                                                        borderRadius: "2px",
                                                        background: "rgba(239,234,224,.4)",
                                                        overflow: "hidden",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            position: "absolute",
                                                            inset: "0",
                                                            background: "#C9F24D",
                                                            opacity: "1",
                                                            animation:
                                                                "lp-dt 15s linear 0s infinite",
                                                        }}
                                                    ></span>
                                                </span>
                                                <span
                                                    style={{
                                                        position: "relative",
                                                        width: "28px",
                                                        height: "4px",
                                                        borderRadius: "2px",
                                                        background: "rgba(239,234,224,.4)",
                                                        overflow: "hidden",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            position: "absolute",
                                                            inset: "0",
                                                            background: "#C9F24D",
                                                            opacity: "0",
                                                            animation:
                                                                "lp-dt 15s linear 5s infinite",
                                                        }}
                                                    ></span>
                                                </span>
                                                <span
                                                    style={{
                                                        position: "relative",
                                                        width: "28px",
                                                        height: "4px",
                                                        borderRadius: "2px",
                                                        background: "rgba(239,234,224,.4)",
                                                        overflow: "hidden",
                                                    }}
                                                >
                                                    <span
                                                        style={{
                                                            position: "absolute",
                                                            inset: "0",
                                                            background: "#C9F24D",
                                                            opacity: "0",
                                                            animation:
                                                                "lp-dt 15s linear 10s infinite",
                                                        }}
                                                    ></span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <p className="lp-dcap">
                                <strong>Property listings.</strong> Photos, details and price in one
                                record.
                            </p>

                            <div
                                id="scene-card-2"
                                className="lp-dc lp-dc2"
                                style={{
                                    position: "absolute",
                                    left: "420px",
                                    top: "36px",
                                    width: "330px",
                                    height: "115px",
                                    zIndex: "2",
                                }}
                            >
                                <div
                                    className="lp-dci"
                                    style={{
                                        position: "relative",
                                        width: "100%",
                                        height: "100%",
                                        boxSizing: "border-box",
                                        padding: "16px",
                                        transform: "rotate(2.5deg)",
                                        background: "#fff",
                                        color: "var(--color-ink)",
                                        borderRadius: "18px",
                                        boxShadow: "0 24px 48px -16px rgba(0,0,0,.5)",
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            left: "-12px",
                                            top: "-12px",
                                            zIndex: "3",
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            background: "#C9F24D",
                                            color: "#1E3A05",
                                            fontSize: "12px",
                                            fontWeight: "700",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            boxShadow: "0 4px 12px rgba(0,0,0,.3)",
                                        }}
                                    >
                                        02
                                    </span>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 44px",
                                                height: "44px",
                                                borderRadius: "50%",
                                                background: "#E3F2EA",
                                                color: "var(--color-brand-deep)",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                                fontSize: "14px",
                                                fontWeight: "700",
                                            }}
                                        >
                                            RS
                                        </span>
                                        <span
                                            style={{
                                                fontSize: "16px",
                                                fontWeight: "600",
                                                lineHeight: "1.3",
                                            }}
                                        >
                                            Rahul S.
                                            <br />
                                            <span
                                                style={{
                                                    fontWeight: "400",
                                                    color: "#61645A",
                                                    fontSize: "13px",
                                                }}
                                            >
                                                Buyer · ₹4 Cr to ₹5 Cr
                                            </span>
                                        </span>
                                    </div>
                                    <div style={{ display: "flex", gap: "8px", marginTop: "14px" }}>
                                        <span
                                            style={{
                                                borderRadius: "999px",
                                                padding: "2px 10px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                whiteSpace: "nowrap",
                                                background: "#E3F2EA",
                                                color: "var(--color-brand-deep)",
                                            }}
                                        >
                                            WhatsApp
                                        </span>
                                        <span
                                            style={{
                                                borderRadius: "999px",
                                                padding: "2px 10px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                whiteSpace: "nowrap",
                                                background: "#0F3D2E",
                                                color: "#EFEAE0",
                                            }}
                                        >
                                            Call
                                        </span>
                                        <span
                                            style={{
                                                borderRadius: "999px",
                                                padding: "2px 10px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                whiteSpace: "nowrap",
                                                background: "var(--color-surface-muted)",
                                                color: "#61645A",
                                                border: "1px solid #E4DED2",
                                            }}
                                        >
                                            Buyer
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <p className="lp-dcap">
                                <strong>Client records.</strong> Buyers and tenants, each with a
                                budget.
                            </p>

                            <div
                                id="scene-card-3"
                                className="lp-dc lp-dc3"
                                style={{
                                    position: "absolute",
                                    left: "448px",
                                    top: "258px",
                                    width: "340px",
                                    height: "133px",
                                    zIndex: "2",
                                }}
                            >
                                <div
                                    className="lp-dci"
                                    style={{
                                        position: "relative",
                                        width: "100%",
                                        height: "100%",
                                        boxSizing: "border-box",
                                        padding: "16px",
                                        transform: "rotate(-1.5deg)",
                                        display: "flex",
                                        flexDirection: "column",
                                        gap: "12px",
                                        background: "#fff",
                                        color: "var(--color-ink)",
                                        borderRadius: "18px",
                                        boxShadow: "0 24px 48px -16px rgba(0,0,0,.5)",
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            left: "-12px",
                                            top: "-12px",
                                            zIndex: "3",
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            background: "#C9F24D",
                                            color: "#1E3A05",
                                            fontSize: "12px",
                                            fontWeight: "700",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            boxShadow: "0 4px 12px rgba(0,0,0,.3)",
                                        }}
                                    >
                                        03
                                    </span>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 72px",
                                                fontWeight: "700",
                                                fontSize: "14px",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            11:30 AM
                                        </span>
                                        <span style={{ flex: "1", fontSize: "14px" }}>
                                            Villa with a pool
                                        </span>
                                        <span
                                            style={{
                                                borderRadius: "999px",
                                                padding: "2px 10px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                whiteSpace: "nowrap",
                                                background: "#E3F2EA",
                                                color: "var(--color-brand-deep)",
                                            }}
                                        >
                                            Completed
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "12px",
                                        }}
                                    >
                                        <span
                                            style={{
                                                flex: "0 0 72px",
                                                fontWeight: "700",
                                                fontSize: "14px",
                                                fontVariantNumeric: "tabular-nums",
                                            }}
                                        >
                                            5:30 PM
                                        </span>
                                        <span style={{ flex: "1", fontSize: "14px" }}>
                                            Bungalow
                                        </span>
                                        <span
                                            style={{
                                                borderRadius: "999px",
                                                padding: "2px 10px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                whiteSpace: "nowrap",
                                                background: "#E3F2EA",
                                                color: "var(--color-brand-deep)",
                                            }}
                                        >
                                            Upcoming
                                        </span>
                                    </div>
                                    <div style={{ marginTop: "auto" }}>
                                        <div
                                            style={{
                                                position: "relative",
                                                height: "6px",
                                                borderRadius: "3px",
                                                background: "#E4DED2",
                                                overflow: "hidden",
                                            }}
                                        >
                                            <span
                                                style={{
                                                    position: "absolute",
                                                    inset: "0",
                                                    background: "#1B7A5A",
                                                    transformOrigin: "left",
                                                    animation:
                                                        "lp-sweep 4s ease-in-out infinite alternate",
                                                }}
                                            ></span>
                                        </div>
                                        <span
                                            style={{
                                                display: "block",
                                                marginTop: "6px",
                                                fontSize: "12px",
                                                color: "#61645A",
                                            }}
                                        >
                                            Your day, so far
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <p className="lp-dcap">
                                <strong>Site visits.</strong> See your whole day in order.
                            </p>

                            <div
                                id="scene-card-4"
                                className="lp-dc lp-dc4"
                                style={{
                                    position: "absolute",
                                    left: "150px",
                                    top: "500px",
                                    width: "600px",
                                    height: "130px",
                                    zIndex: "3",
                                }}
                            >
                                <div
                                    className="lp-dci"
                                    style={{
                                        position: "relative",
                                        width: "100%",
                                        height: "100%",
                                        boxSizing: "border-box",
                                        padding: "16px",
                                        transform: "rotate(1deg)",
                                        background: "#fff",
                                        color: "var(--color-ink)",
                                        borderRadius: "18px",
                                        boxShadow: "0 24px 48px -16px rgba(0,0,0,.5)",
                                    }}
                                >
                                    <span
                                        aria-hidden="true"
                                        style={{
                                            position: "absolute",
                                            left: "-12px",
                                            top: "-12px",
                                            zIndex: "3",
                                            width: "32px",
                                            height: "32px",
                                            borderRadius: "50%",
                                            background: "#C9F24D",
                                            color: "#1E3A05",
                                            fontSize: "12px",
                                            fontWeight: "700",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            boxShadow: "0 4px 12px rgba(0,0,0,.3)",
                                        }}
                                    >
                                        04
                                    </span>
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            gap: "14px",
                                        }}
                                    >
                                        <div
                                            style={{
                                                flex: "0 0 48px",
                                                height: "48px",
                                                borderRadius: "10px",
                                                overflow: "hidden",
                                            }}
                                        >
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
                                        <span
                                            style={{
                                                flex: "1",
                                                minWidth: "0",
                                                fontSize: "15px",
                                                fontWeight: "600",
                                                lineHeight: "1.3",
                                            }}
                                        >
                                            Villa with a pool · Rahul S.
                                            <br />
                                            <span
                                                style={{
                                                    fontWeight: "400",
                                                    color: "#61645A",
                                                    fontSize: "13px",
                                                }}
                                            >
                                                Offer ₹4.6 Cr
                                            </span>
                                        </span>
                                        <span
                                            style={{
                                                borderRadius: "999px",
                                                padding: "2px 10px",
                                                fontSize: "12px",
                                                fontWeight: "600",
                                                whiteSpace: "nowrap",
                                                background: "#E3F2EA",
                                                color: "var(--color-brand-deep)",
                                            }}
                                        >
                                            Negotiation
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            position: "relative",
                                            height: "14px",
                                            margin: "16px 7px 0",
                                        }}
                                    >
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "0",
                                                right: "0",
                                                top: "50%",
                                                height: "4px",
                                                marginTop: "-2px",
                                                borderRadius: "2px",
                                                background: "#E4DED2",
                                            }}
                                        ></span>
                                        <span
                                            className="lp-dsf"
                                            style={{
                                                position: "absolute",
                                                left: "0",
                                                right: "0",
                                                top: "50%",
                                                height: "4px",
                                                marginTop: "-2px",
                                                borderRadius: "2px",
                                                background: "#1B7A5A",
                                                transformOrigin: "left",
                                                transform: "scaleX(.667)",
                                            }}
                                        ></span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "0%",
                                                top: "50%",
                                                width: "14px",
                                                height: "14px",
                                                margin: "-7px 0 0 -7px",
                                                borderRadius: "50%",
                                                boxSizing: "border-box",
                                                background: "#1B7A5A",
                                            }}
                                        ></span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "33.3%",
                                                top: "50%",
                                                width: "14px",
                                                height: "14px",
                                                margin: "-7px 0 0 -7px",
                                                borderRadius: "50%",
                                                boxSizing: "border-box",
                                                background: "#1B7A5A",
                                            }}
                                        ></span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "66.7%",
                                                top: "50%",
                                                width: "14px",
                                                height: "14px",
                                                margin: "-7px 0 0 -7px",
                                                borderRadius: "50%",
                                                boxSizing: "border-box",
                                                background: "#1B7A5A",
                                            }}
                                        ></span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "100%",
                                                top: "50%",
                                                width: "14px",
                                                height: "14px",
                                                margin: "-7px 0 0 -7px",
                                                borderRadius: "50%",
                                                boxSizing: "border-box",
                                                background: "#fff",
                                                border: "2px solid var(--color-border-warm)",
                                            }}
                                        ></span>
                                    </div>
                                    <div
                                        style={{
                                            position: "relative",
                                            height: "16px",
                                            margin: "6px 7px 0",
                                        }}
                                    >
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "0%",
                                                transform: "translateX(0)",
                                                fontSize: "12px",
                                                color: "#52564B",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            New
                                        </span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "33.3%",
                                                transform: "translateX(-50%)",
                                                fontSize: "12px",
                                                color: "#52564B",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Site visit
                                        </span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "66.7%",
                                                transform: "translateX(-50%)",
                                                fontSize: "12px",
                                                color: "#52564B",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Negotiation
                                        </span>
                                        <span
                                            style={{
                                                position: "absolute",
                                                left: "100%",
                                                transform: "translateX(-100%)",
                                                fontSize: "12px",
                                                color: "#52564B",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            Closed
                                        </span>
                                    </div>
                                </div>
                            </div>
                            <p className="lp-dcap">
                                <strong>Deals.</strong> Follow each client from first call to a
                                closed deal.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </>
    );
}
