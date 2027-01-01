import type { ReactNode } from "react";
import { AbsoluteFill } from "remotion";

import { useCopy } from "../copy";
import { useVertical } from "../layout";
import { C, FONT } from "../theme";

export type FragmentKind = "texts" | "inbox" | "notebook";

/** Out-of-focus flashes of where the deal's details are scattered. Generic mock-ups, no real apps. */
export const Fragment = ({ kind, age }: { kind: FragmentKind; age: number }) => {
    const drift = 1.06 + age * 0.05;
    const tilt = kind === "notebook" ? -4 : kind === "texts" ? 2 : -1.5;
    const content = kind === "texts" ? <Texts /> : kind === "inbox" ? <Inbox /> : <Notebook />;
    return (
        <AbsoluteFill style={{ background: "#050806", overflow: "hidden" }}>
            <AbsoluteFill
                style={{
                    transform: `scale(${drift}) rotate(${tilt}deg)`,
                    filter: `blur(${kind === "notebook" ? 2.5 : 4}px)`,
                }}
            >
                {content}
            </AbsoluteFill>
            <AbsoluteFill
                style={{
                    background:
                        "radial-gradient(70% 70% at 50% 50%, rgba(0,0,0,0) 30%, rgba(0,0,0,0.75) 100%)",
                }}
            />
        </AbsoluteFill>
    );
};

const Bubble = ({ mine, children }: { mine?: boolean; children: ReactNode }) => (
    <div
        style={{
            alignSelf: mine ? "flex-end" : "flex-start",
            maxWidth: 760,
            padding: "22px 30px",
            borderRadius: 30,
            background: mine ? C.brand : "#2a2f2b",
            color: C.canvas,
            fontFamily: FONT.sans,
            fontSize: 44,
            lineHeight: 1.3,
        }}
    >
        {children}
    </div>
);

const Texts = () => {
    const { bubbles } = useCopy().fragments;
    const v = useVertical();
    return (
        <AbsoluteFill
            style={{
                background: "#121513",
                padding: v ? "300px 130px" : "80px 360px",
                display: "flex",
                flexDirection: "column",
                gap: 26,
            }}
        >
            {bubbles.map((b, i) => (
                <Bubble key={i} mine={b.mine}>
                    {b.text}
                </Bubble>
            ))}
        </AbsoluteFill>
    );
};

const Inbox = () => {
    const { inbox } = useCopy().fragments;
    const v = useVertical();
    return (
        <AbsoluteFill style={{ background: C.surface, padding: v ? "300px 110px" : "70px 220px" }}>
            <div
                style={{
                    fontFamily: FONT.heading,
                    fontWeight: 700,
                    fontSize: 64,
                    color: C.ink,
                    marginBottom: 30,
                }}
            >
                Inbox <span style={{ color: C.inkMuted, fontWeight: 600 }}>(1,284)</span>
            </div>
            {inbox.map(([from, subject, date], i) => (
                <div
                    key={i}
                    style={{
                        display: "flex",
                        gap: 40,
                        padding: "26px 0",
                        borderBottom: `2px solid ${C.borderWarm}`,
                        fontFamily: FONT.sans,
                        fontSize: v ? 36 : 40,
                        color: C.ink,
                    }}
                >
                    <span style={{ width: v ? 250 : 340, fontWeight: 700 }}>{from}</span>
                    <span style={{ flex: 1 }}>{subject}</span>
                    {v ? null : <span style={{ color: C.inkMuted }}>{date}</span>}
                </div>
            ))}
        </AbsoluteFill>
    );
};

const Struck = ({ children }: { children: ReactNode }) => (
    <span style={{ position: "relative", display: "inline-block" }}>
        {children}
        <span
            style={{
                position: "absolute",
                left: -8,
                right: -8,
                top: "52%",
                height: 6,
                background: C.ink,
                transform: "rotate(-3deg)",
                borderRadius: 3,
            }}
        />
    </span>
);

const Notebook = () => {
    const { notebook } = useCopy().fragments;
    const v = useVertical();
    return (
        <AbsoluteFill
            style={{
                background: `repeating-linear-gradient(180deg, ${C.canvas} 0px, ${C.canvas} 86px, ${C.borderWarm} 86px, ${C.borderWarm} 90px)`,
                padding: v ? "330px 140px" : "120px 300px",
                fontFamily: FONT.heading,
                fontWeight: 600,
                fontSize: v ? 56 : 66,
                lineHeight: "90px",
                color: C.ink,
                whiteSpace: "pre",
            }}
        >
            {notebook.map((line, i) => (
                <div key={i}>
                    {line.map((ink, j) =>
                        ink.struck ? (
                            <Struck key={j}>{ink.text}</Struck>
                        ) : (
                            <span key={j}>{ink.text}</span>
                        ),
                    )}
                </div>
            ))}
        </AbsoluteFill>
    );
};
