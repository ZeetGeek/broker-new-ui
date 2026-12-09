import type { CSSProperties } from "react";

import { WorkspaceSmall } from "./workspace-small";
/* eslint-disable @next/next/no-img-element */

export function LandingWorkspace() {
    return (
        <>
            <section
                className="lp-sec"
                id="workspace"
                style={{
                    position: "relative",
                    overflow: "clip",
                    background: "#0B1F17",
                    color: "#EFEAE0",
                    padding: "96px 0",
                }}
            >
                <div
                    className="lp-px"
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        left: "50%",
                        top: "260px",
                        width: "1000px",
                        height: "520px",
                        marginLeft: "-500px",
                        borderRadius: "50%",
                        background:
                            "radial-gradient(closest-side,rgba(201,242,77,.14),rgba(201,242,77,0))",
                    }}
                ></div>
                <div
                    className="lp-jrw lp-c lp-cg"
                    style={{
                        position: "relative",
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 32px",
                        boxSizing: "border-box",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "20px",
                    }}
                >
                    <WorkspaceSmall />
                    <input
                        type="radio"
                        name="jr"
                        id="jr0"
                        aria-label="Show all screens"
                        style={{
                            position: "fixed",
                            top: "0",
                            left: "0",
                            width: "1px",
                            height: "1px",
                            margin: "0",
                            opacity: "0",
                            pointerEvents: "none",
                        }}
                    />
                    <input
                        type="radio"
                        name="jr"
                        id="jr1"
                        aria-label="Show Listings screen"
                        style={{
                            position: "fixed",
                            top: "0",
                            left: "0",
                            width: "1px",
                            height: "1px",
                            margin: "0",
                            opacity: "0",
                            pointerEvents: "none",
                        }}
                    />
                    <input
                        type="radio"
                        name="jr"
                        id="jr2"
                        aria-label="Show Clients screen"
                        style={{
                            position: "fixed",
                            top: "0",
                            left: "0",
                            width: "1px",
                            height: "1px",
                            margin: "0",
                            opacity: "0",
                            pointerEvents: "none",
                        }}
                    />
                    <input
                        type="radio"
                        name="jr"
                        id="jr3"
                        aria-label="Show Pipeline screen"
                        style={{
                            position: "fixed",
                            top: "0",
                            left: "0",
                            width: "1px",
                            height: "1px",
                            margin: "0",
                            opacity: "0",
                            pointerEvents: "none",
                        }}
                    />
                    <input
                        type="radio"
                        name="jr"
                        id="jr4"
                        aria-label="Show Tasks screen"
                        style={{
                            position: "fixed",
                            top: "0",
                            left: "0",
                            width: "1px",
                            height: "1px",
                            margin: "0",
                            opacity: "0",
                            pointerEvents: "none",
                        }}
                    />
                    <input
                        type="radio"
                        name="jr"
                        id="jr5"
                        aria-label="Show Earnings screen"
                        style={{
                            position: "fixed",
                            top: "0",
                            left: "0",
                            width: "1px",
                            height: "1px",
                            margin: "0",
                            opacity: "0",
                            pointerEvents: "none",
                        }}
                    />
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
                                color: "#C9F24D",
                                lineHeight: "1.2",
                            }}
                        >
                            Your workspace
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
                            <span style={{ color: "#EFEAE0" }}>From first listing.</span>{" "}
                            <span style={{ color: "#C9F24D" }}>To closed deal.</span>
                        </h2>
                        <p
                            style={{
                                margin: "0",
                                maxWidth: "560px",
                                textAlign: "center",
                                fontSize: "16px",
                                color: "rgba(239,234,224,.85)",
                            }}
                        >
                            Five screens, one job each. Choose a screen or a step to see it up
                            close.
                        </p>
                    </div>
                    <div
                        className="lp-fan"
                        style={{ position: "relative", width: "100%", height: "520px" }}
                    >
                        <div
                            className="lp-fcd"
                            style={
                                {
                                    "--s": "22%",
                                    "--n": "-16",
                                    "--a": "-16deg",
                                    position: "absolute",
                                    left: "50%",
                                    marginLeft: "-240px",
                                    top: "110px",
                                    width: "480px",
                                    height: "288px",
                                    zIndex: "3",
                                    transformOrigin: "50% 1600px",
                                    transform: "rotate(-16deg)",
                                } as CSSProperties
                            }
                        >
                            <div
                                className="lp-fci"
                                style={{ position: "relative", width: "100%", height: "100%" }}
                            >
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: "0",
                                        borderRadius: "16px",
                                        overflow: "hidden",
                                        background: "#EFEAE0",
                                        border: "1px solid rgba(239,234,224,.25)",
                                        boxShadow: "0 30px 60px -20px rgba(0,0,0,.75)",
                                    }}
                                >
                                    <img
                                        src="/landing/screen-listings.webp"
                                        alt="Listings screen with property cards"
                                        style={{
                                            position: "absolute",
                                            left: "0",
                                            top: "0",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                            objectPosition: "center",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <span
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        top: "-12px",
                                        left: "-12px",
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "50%",
                                        background: "#C9F24D",
                                        color: "#1E3A05",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "16px",
                                        fontWeight: "700",
                                        boxShadow: "0 8px 16px -6px rgba(0,0,0,.6)",
                                    }}
                                >
                                    1
                                </span>
                            </div>
                        </div>
                        <div
                            className="lp-fcd"
                            style={
                                {
                                    "--s": "33%",
                                    "--n": "-8",
                                    "--a": "-8deg",
                                    position: "absolute",
                                    left: "50%",
                                    marginLeft: "-240px",
                                    top: "110px",
                                    width: "480px",
                                    height: "288px",
                                    zIndex: "4",
                                    transformOrigin: "50% 1600px",
                                    transform: "rotate(-8deg)",
                                } as CSSProperties
                            }
                        >
                            <div
                                className="lp-fci"
                                style={{ position: "relative", width: "100%", height: "100%" }}
                            >
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: "0",
                                        borderRadius: "16px",
                                        overflow: "hidden",
                                        background: "#EFEAE0",
                                        border: "1px solid rgba(239,234,224,.25)",
                                        boxShadow: "0 30px 60px -20px rgba(0,0,0,.75)",
                                    }}
                                >
                                    <img
                                        src="/landing/screen-clients.webp"
                                        alt="Clients screen with client cards"
                                        style={{
                                            position: "absolute",
                                            left: "0",
                                            top: "0",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                            objectPosition: "center",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <span
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        top: "-12px",
                                        left: "-12px",
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "50%",
                                        background: "#C9F24D",
                                        color: "#1E3A05",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "16px",
                                        fontWeight: "700",
                                        boxShadow: "0 8px 16px -6px rgba(0,0,0,.6)",
                                    }}
                                >
                                    2
                                </span>
                            </div>
                        </div>
                        <div
                            className="lp-fcd"
                            style={
                                {
                                    "--s": "44%",
                                    "--n": "0",
                                    "--a": "0deg",
                                    position: "absolute",
                                    left: "50%",
                                    marginLeft: "-240px",
                                    top: "110px",
                                    width: "480px",
                                    height: "288px",
                                    zIndex: "5",
                                    transformOrigin: "50% 1600px",
                                    transform: "rotate(0deg)",
                                } as CSSProperties
                            }
                        >
                            <div
                                className="lp-fci"
                                style={{ position: "relative", width: "100%", height: "100%" }}
                            >
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: "0",
                                        borderRadius: "16px",
                                        overflow: "hidden",
                                        background: "#EFEAE0",
                                        border: "1px solid rgba(239,234,224,.25)",
                                        boxShadow: "0 30px 60px -20px rgba(0,0,0,.75)",
                                    }}
                                >
                                    <img
                                        src="/landing/screen-dashboard.webp"
                                        alt="Dashboard with visits, tasks and a pipeline overview"
                                        style={{
                                            position: "absolute",
                                            left: "0",
                                            top: "0",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                            objectPosition: "center",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <span
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        top: "-12px",
                                        left: "-12px",
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "50%",
                                        background: "#C9F24D",
                                        color: "#1E3A05",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "16px",
                                        fontWeight: "700",
                                        boxShadow: "0 8px 16px -6px rgba(0,0,0,.6)",
                                    }}
                                >
                                    3
                                </span>
                            </div>
                        </div>
                        <div
                            className="lp-fcd"
                            style={
                                {
                                    "--s": "55%",
                                    "--n": "8",
                                    "--a": "8deg",
                                    position: "absolute",
                                    left: "50%",
                                    marginLeft: "-240px",
                                    top: "110px",
                                    width: "480px",
                                    height: "288px",
                                    zIndex: "4",
                                    transformOrigin: "50% 1600px",
                                    transform: "rotate(8deg)",
                                } as CSSProperties
                            }
                        >
                            <div
                                className="lp-fci"
                                style={{ position: "relative", width: "100%", height: "100%" }}
                            >
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: "0",
                                        borderRadius: "16px",
                                        overflow: "hidden",
                                        background: "#EFEAE0",
                                        border: "1px solid rgba(239,234,224,.25)",
                                        boxShadow: "0 30px 60px -20px rgba(0,0,0,.75)",
                                    }}
                                >
                                    <img
                                        src="/landing/screen-tasks.webp"
                                        alt="Tasks screen with a weekly calendar"
                                        style={{
                                            position: "absolute",
                                            left: "0",
                                            top: "0",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                            objectPosition: "center",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <span
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        top: "-12px",
                                        right: "-12px",
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "50%",
                                        background: "#C9F24D",
                                        color: "#1E3A05",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "16px",
                                        fontWeight: "700",
                                        boxShadow: "0 8px 16px -6px rgba(0,0,0,.6)",
                                    }}
                                >
                                    4
                                </span>
                            </div>
                        </div>
                        <div
                            className="lp-fcd"
                            style={
                                {
                                    "--s": "66%",
                                    "--n": "16",
                                    "--a": "16deg",
                                    position: "absolute",
                                    left: "50%",
                                    marginLeft: "-240px",
                                    top: "110px",
                                    width: "480px",
                                    height: "288px",
                                    zIndex: "3",
                                    transformOrigin: "50% 1600px",
                                    transform: "rotate(16deg)",
                                } as CSSProperties
                            }
                        >
                            <div
                                className="lp-fci"
                                style={{ position: "relative", width: "100%", height: "100%" }}
                            >
                                <div
                                    style={{
                                        position: "absolute",
                                        inset: "0",
                                        borderRadius: "16px",
                                        overflow: "hidden",
                                        background: "#EFEAE0",
                                        border: "1px solid rgba(239,234,224,.25)",
                                        boxShadow: "0 30px 60px -20px rgba(0,0,0,.75)",
                                    }}
                                >
                                    <img
                                        src="/landing/screen-earnings.webp"
                                        alt="Earnings screen with commission charts"
                                        style={{
                                            position: "absolute",
                                            left: "0",
                                            top: "0",
                                            width: "100%",
                                            height: "100%",
                                            objectFit: "contain",
                                            objectPosition: "center",
                                        }}
                                        loading="lazy"
                                        decoding="async"
                                    />
                                </div>
                                <span
                                    aria-hidden="true"
                                    style={{
                                        position: "absolute",
                                        top: "-12px",
                                        right: "-12px",
                                        width: "36px",
                                        height: "36px",
                                        borderRadius: "50%",
                                        background: "#C9F24D",
                                        color: "#1E3A05",
                                        display: "inline-flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                        fontFamily:
                                            "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                        fontSize: "16px",
                                        fontWeight: "700",
                                        boxShadow: "0 8px 16px -6px rgba(0,0,0,.6)",
                                    }}
                                >
                                    5
                                </span>
                            </div>
                        </div>
                    </div>
                    <div
                        className="lp-jrl"
                        style={{ position: "relative", width: "100%", height: "44px" }}
                    >
                        <span
                            aria-hidden="true"
                            style={{
                                position: "absolute",
                                left: "0",
                                right: "0",
                                top: "30px",
                                height: "2px",
                                background: "rgba(239,234,224,.2)",
                            }}
                        ></span>
                        <span
                            className="lp-lnf"
                            aria-hidden="true"
                            style={{
                                position: "absolute",
                                left: "0",
                                width: "8px",
                                top: "30px",
                                height: "2px",
                                background: "#C9F24D",
                            }}
                        ></span>
                        <label
                            className="lp-jrs"
                            htmlFor="jr1"
                            style={
                                {
                                    "--s": "22%",
                                    position: "absolute",
                                    left: "calc(0% + 8px)",
                                    top: "31px",
                                    width: "44px",
                                    height: "44px",
                                    margin: "-22px 0 0 -22px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    background: "rgba(239,234,224,.55)",
                                }}
                            ></span>
                        </label>
                        <label
                            className="lp-jrs"
                            htmlFor="jr2"
                            style={
                                {
                                    "--s": "33%",
                                    position: "absolute",
                                    left: "calc(20% + 8px)",
                                    top: "31px",
                                    width: "44px",
                                    height: "44px",
                                    margin: "-22px 0 0 -22px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    background: "rgba(239,234,224,.55)",
                                }}
                            ></span>
                        </label>
                        <label
                            className="lp-jrs"
                            htmlFor="jr3"
                            style={
                                {
                                    "--s": "44%",
                                    position: "absolute",
                                    left: "calc(40% + 8px)",
                                    top: "31px",
                                    width: "44px",
                                    height: "44px",
                                    margin: "-22px 0 0 -22px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    background: "rgba(239,234,224,.55)",
                                }}
                            ></span>
                        </label>
                        <label
                            className="lp-jrs"
                            htmlFor="jr4"
                            style={
                                {
                                    "--s": "55%",
                                    position: "absolute",
                                    left: "calc(60% + 8px)",
                                    top: "31px",
                                    width: "44px",
                                    height: "44px",
                                    margin: "-22px 0 0 -22px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    background: "rgba(239,234,224,.55)",
                                }}
                            ></span>
                        </label>
                        <label
                            className="lp-jrs"
                            htmlFor="jr5"
                            style={
                                {
                                    "--s": "66%",
                                    position: "absolute",
                                    left: "calc(80% + 8px)",
                                    top: "31px",
                                    width: "44px",
                                    height: "44px",
                                    margin: "-22px 0 0 -22px",
                                    cursor: "pointer",
                                    display: "flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    width: "10px",
                                    height: "10px",
                                    borderRadius: "50%",
                                    background: "rgba(239,234,224,.55)",
                                }}
                            ></span>
                        </label>
                        <span
                            className="lp-tkn"
                            aria-hidden="true"
                            style={{
                                position: "absolute",
                                left: "8px",
                                marginLeft: "-8px",
                                top: "23px",
                                width: "16px",
                                height: "16px",
                                borderRadius: "50%",
                                background: "#C9F24D",
                                boxShadow: "0 0 0 6px rgba(201,242,77,.25)",
                                pointerEvents: "none",
                            }}
                        ></span>
                        <label className="lp-jrz" htmlFor="jr0">
                            Show all screens
                        </label>
                        <span
                            className="lp-cl"
                            aria-hidden="true"
                            style={{
                                position: "absolute",
                                right: "0",
                                top: "-12px",
                                display: "inline-flex",
                                alignItems: "center",
                                minHeight: "28px",
                                padding: "0 12px",
                                borderRadius: "999px",
                                background: "#C9F24D",
                                color: "#1E3A05",
                                fontSize: "12px",
                                fontWeight: "700",
                            }}
                        >
                            Deal closed
                        </span>
                    </div>
                    <div className="lp-jrg" style={{ width: "100%", display: "flex", gap: "0" }}>
                        <label
                            className="lp-rv lp-jrc"
                            htmlFor="jr1"
                            style={
                                {
                                    "--s": "22%",
                                    flex: "1 1 0",
                                    minWidth: "0",
                                    paddingRight: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                    cursor: "pointer",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    letterSpacing: ".1em",
                                    color: "#C9F24D",
                                    fontVariantNumeric: "tabular-nums",
                                }}
                            >
                                01
                            </span>
                            <span
                                className="lp-jrt"
                                style={{
                                    fontFamily:
                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    lineHeight: "1.2",
                                    color: "#EFEAE0",
                                }}
                            >
                                Add a listing once.
                            </span>
                            <span style={{ fontSize: "16px", color: "rgba(239,234,224,.82)" }}>
                                Photos, price and details stay together.
                            </span>
                        </label>
                        <label
                            className="lp-rv lp-jrc"
                            htmlFor="jr2"
                            style={
                                {
                                    "--s": "33%",
                                    flex: "1 1 0",
                                    minWidth: "0",
                                    paddingRight: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                    cursor: "pointer",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    letterSpacing: ".1em",
                                    color: "#C9F24D",
                                    fontVariantNumeric: "tabular-nums",
                                }}
                            >
                                02
                            </span>
                            <span
                                className="lp-jrt"
                                style={{
                                    fontFamily:
                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    lineHeight: "1.2",
                                    color: "#EFEAE0",
                                }}
                            >
                                Keep every client in one place.
                            </span>
                            <span style={{ fontSize: "16px", color: "rgba(239,234,224,.82)" }}>
                                Areas, budget and contact in one card.
                            </span>
                        </label>
                        <label
                            className="lp-rv lp-jrc"
                            htmlFor="jr3"
                            style={
                                {
                                    "--s": "44%",
                                    flex: "1 1 0",
                                    minWidth: "0",
                                    paddingRight: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                    cursor: "pointer",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    letterSpacing: ".1em",
                                    color: "#C9F24D",
                                    fontVariantNumeric: "tabular-nums",
                                }}
                            >
                                03
                            </span>
                            <span
                                className="lp-jrt"
                                style={{
                                    fontFamily:
                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    lineHeight: "1.2",
                                    color: "#EFEAE0",
                                }}
                            >
                                See every deal at a glance.
                            </span>
                            <span style={{ fontSize: "16px", color: "rgba(239,234,224,.82)" }}>
                                Today&apos;s visits, tasks and deals on one screen.
                            </span>
                        </label>
                        <label
                            className="lp-rv lp-jrc"
                            htmlFor="jr4"
                            style={
                                {
                                    "--s": "55%",
                                    flex: "1 1 0",
                                    minWidth: "0",
                                    paddingRight: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                    cursor: "pointer",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    letterSpacing: ".1em",
                                    color: "#C9F24D",
                                    fontVariantNumeric: "tabular-nums",
                                }}
                            >
                                04
                            </span>
                            <span
                                className="lp-jrt"
                                style={{
                                    fontFamily:
                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    lineHeight: "1.2",
                                    color: "#EFEAE0",
                                }}
                            >
                                Plan your days.
                            </span>
                            <span style={{ fontSize: "16px", color: "rgba(239,234,224,.82)" }}>
                                Tasks and follow-ups by day or by week.
                            </span>
                        </label>
                        <label
                            className="lp-rv lp-jrc"
                            htmlFor="jr5"
                            style={
                                {
                                    "--s": "66%",
                                    flex: "1 1 0",
                                    minWidth: "0",
                                    paddingRight: "20px",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "4px",
                                    cursor: "pointer",
                                } as CSSProperties
                            }
                        >
                            <span
                                style={{
                                    fontSize: "12px",
                                    fontWeight: "700",
                                    letterSpacing: ".1em",
                                    color: "#C9F24D",
                                    fontVariantNumeric: "tabular-nums",
                                }}
                            >
                                05
                            </span>
                            <span
                                className="lp-jrt"
                                style={{
                                    fontFamily:
                                        "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                                    fontSize: "20px",
                                    fontWeight: "600",
                                    lineHeight: "1.2",
                                    color: "#EFEAE0",
                                }}
                            >
                                See what you earn.
                            </span>
                            <span style={{ fontSize: "16px", color: "rgba(239,234,224,.82)" }}>
                                Estimated commission by month and area.
                            </span>
                        </label>
                    </div>
                    <p
                        style={{
                            margin: "0",
                            textAlign: "center",
                            fontSize: "16px",
                            color: "rgba(239,234,224,.7)",
                        }}
                    >
                        Screens from the working product. Names and figures are sample data.
                    </p>
                </div>
            </section>
        </>
    );
}
