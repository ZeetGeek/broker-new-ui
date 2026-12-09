import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

import { ArrowRight, Check, X } from "@/components/shared/icons";

import { APP_NAME } from "@/config/index";

import {
    ChatPileMock,
    ClashMock,
    ClientCardMock,
    LeakyShareMock,
    MissedCallsMock,
    ProgressMock,
    SafeShareMock,
    SlotsMock,
} from "./slips-mocks";

const HEADING = "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif";

const LABEL: CSSProperties = {
    margin: "0",
    fontSize: "12px",
    fontWeight: "600",
    letterSpacing: ".1em",
    textTransform: "uppercase",
    lineHeight: "1.2",
};

const PANELS = ["lp-sqp1", "lp-sqp2", "lp-sqp3", "lp-sqp4"];

const SLIPS = [
    {
        Bad: ChatPileMock,
        Good: ClientCardMock,
        problem: "A client's number is buried somewhere in your WhatsApp chats.",
        fix: "Every client on one card.",
        text: "Number, budget, preferred areas and the properties you showed them. Call or WhatsApp in one tap.",
    },
    {
        Bad: ClashMock,
        Good: SlotsMock,
        problem: "Two site visits end up booked for the same time.",
        fix: "Only free times to choose from.",
        text: "When you book a visit, you only see start times that are open. A visit cannot overlap another of yours, or another visit for the same client.",
    },
    {
        Bad: LeakyShareMock,
        Good: SafeShareMock,
        problem: "You share a listing and the client goes straight to the owner.",
        fix: "Share listings without the address.",
        text: "The link shows photos, details and the asking price. The exact address, the owner's lowest price and your commission stay hidden. To ask anything or book a viewing, the client replies to you.",
    },
    {
        Bad: MissedCallsMock,
        Good: ProgressMock,
        problem: "The owner calls again to ask if there is any update.",
        fix: "Each listing's progress in one place.",
        text: "Open the listing to see the clients you attached to it, the site visits done and the highest offer so far.",
    },
];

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
                <div className="lp-sq lp-rv2">
                    {SLIPS.map((_, i) => (
                        <input
                            key={i}
                            className="lp-sqr"
                            type="radio"
                            name="slip"
                            id={`sq${i + 1}`}
                            defaultChecked={i === 0}
                        />
                    ))}
                    <div className="lp-sqt" role="presentation">
                        <p className="lp-sqh">Pick a slip</p>
                        {SLIPS.map(({ problem }, i) => (
                            <label key={problem} className="lp-sqx" htmlFor={`sq${i + 1}`}>
                                <span className="lp-sqn">{String(i + 1).padStart(2, "0")}</span>
                                <span className="lp-sqtx">
                                    <span className="lp-sqk">The problem</span>
                                    {problem}
                                </span>
                            </label>
                        ))}
                    </div>
                    <div className="lp-sqs">
                        {SLIPS.map(({ Bad, Good, problem, fix, text }, i) => (
                            <div key={fix} className={cn("lp-sqp", PANELS[i])}>
                                <p className="lp-sqq" aria-hidden="true">
                                    <span className="lp-sqk">The problem</span>
                                    {problem}
                                </p>
                                <div className="lp-sqm" aria-hidden="true">
                                    <div className="lp-sqc">
                                        <span className="lp-sqb lp-sqb-bad">
                                            <X size={12} strokeWidth={3} /> Without
                                        </span>
                                        <div className="lp-sqbad">
                                            <Bad />
                                        </div>
                                    </div>
                                    <span className="lp-sqa">
                                        <ArrowRight size={20} strokeWidth={2.5} />
                                    </span>
                                    <div className="lp-sqc">
                                        <span className="lp-sqb lp-sqb-good">
                                            <Check size={12} strokeWidth={3} /> With {APP_NAME}
                                        </span>
                                        <div className="lp-sqgood">
                                            <Good />
                                        </div>
                                    </div>
                                </div>
                                <div className="lp-sqf">
                                    <p style={{ ...LABEL, color: "#1B7A5A" }}>The fix</p>
                                    <h3
                                        style={{
                                            margin: "0",
                                            fontFamily: HEADING,
                                            fontSize: "26px",
                                            fontWeight: "700",
                                            letterSpacing: "-.015em",
                                            lineHeight: "1.15",
                                            color: "var(--color-ink)",
                                        }}
                                    >
                                        {fix}
                                    </h3>
                                    <p style={{ margin: "0", fontSize: "16px", color: "#52564B" }}>
                                        {text}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
}
