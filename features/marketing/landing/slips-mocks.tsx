/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";

import {
    CallIcon,
    Check,
    EyeOff,
    Lock,
    Search,
    TrendingUp,
    WhatsAppIcon,
} from "@/components/shared/icons";

/*
 * Small illustrations for the "Where deals slip" section. Each pair shows the slip (the "bad"
 * half) and what the app shows instead (the "good" half). They are decorative (aria-hidden by
 * the parent); the real copy lives in slips.tsx. Names and figures are sample data.
 */

const HEADING = "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif";
const WARN = "#B8452B";

const CARD: CSSProperties = {
    background: "#fff",
    border: "1px solid #E4DED2",
    borderRadius: "16px",
    padding: "16px",
    boxShadow: "0 18px 34px -22px rgba(11,31,23,.45)",
    fontSize: "14px",
    lineHeight: 1.35,
    color: "var(--color-ink)",
};

const ROW: CSSProperties = { display: "flex", alignItems: "center", gap: "10px" };
const MUTED: CSSProperties = { color: "#61645A" };

function Pill({ children, style }: { children: ReactNode; style?: CSSProperties }) {
    return (
        <span
            style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "4px",
                borderRadius: "999px",
                padding: "2px 10px",
                fontSize: "12px",
                fontWeight: 600,
                whiteSpace: "nowrap",
                ...style,
            }}
        >
            {children}
        </span>
    );
}

/* 1. Client numbers --------------------------------------------------------------------- */

const CHATS = [
    ["Broker group", "Anyone has a 3 BHK in Baner?"],
    ["Owner Sharma", "Photos sent"],
    ["Rahul S.", "Call me after 5"],
    ["Plot 14 owner", "Is it still available?"],
    ["Priya K.", "Thanks, will revert"],
];

export function ChatPileMock() {
    return (
        <div style={CARD}>
            <div
                style={{
                    ...ROW,
                    background: "#EFECE4",
                    borderRadius: "999px",
                    padding: "6px 12px",
                    marginBottom: "10px",
                }}
            >
                <Search size={14} aria-hidden="true" />
                <span style={{ flex: 1, ...MUTED }}>Rahul number…</span>
                <Pill style={{ background: "#fff", color: WARN }}>98 chats</Pill>
            </div>
            {CHATS.map(([name, text], i) => (
                <div
                    key={name}
                    style={{
                        ...ROW,
                        padding: "6px 0",
                        opacity: 1 - i * 0.14,
                        borderTop: i ? "1px solid #EFECE4" : "none",
                    }}
                >
                    <span
                        style={{
                            flex: "none",
                            width: "28px",
                            height: "28px",
                            borderRadius: "999px",
                            background: "#E4DED2",
                        }}
                    />
                    <div style={{ minWidth: 0 }}>
                        <div style={{ fontWeight: 600 }}>{name}</div>
                        <div
                            style={{
                                ...MUTED,
                                fontSize: "12px",
                                whiteSpace: "nowrap",
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                            }}
                        >
                            {text}
                        </div>
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ClientCardMock() {
    return (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={ROW}>
                <span
                    style={{
                        flex: "none",
                        display: "grid",
                        placeItems: "center",
                        width: "44px",
                        height: "44px",
                        borderRadius: "999px",
                        background: "#E3F2EA",
                        color: "#1B7A5A",
                        fontWeight: 700,
                    }}
                >
                    RS
                </span>
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: HEADING, fontWeight: 600, fontSize: "16px" }}>
                        Rahul S.
                    </div>
                    <div style={MUTED}>₹4 Cr to ₹5 Cr</div>
                </div>
                <Pill style={{ background: "#E3F2EA", color: "#0F3D2E" }}>Buyer</Pill>
            </div>
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {["Baner", "Wakad", "Hinjewadi"].map((a) => (
                    <Pill key={a} style={{ background: "#EFECE4", color: "#52564B" }}>
                        {a}
                    </Pill>
                ))}
            </div>
            <div style={{ display: "flex", gap: "8px" }}>
                <span
                    style={{
                        ...ROW,
                        flex: 1,
                        justifyContent: "center",
                        borderRadius: "12px",
                        padding: "10px",
                        background: "#1B7A5A",
                        color: "#fff",
                        fontWeight: 600,
                    }}
                >
                    <WhatsAppIcon size={16} aria-hidden="true" /> WhatsApp
                </span>
                <span
                    style={{
                        ...ROW,
                        flex: 1,
                        justifyContent: "center",
                        borderRadius: "12px",
                        padding: "10px",
                        background: "var(--color-ink)",
                        color: "#EFEAE0",
                        fontWeight: 600,
                    }}
                >
                    <CallIcon size={16} aria-hidden="true" /> Call
                </span>
            </div>
        </div>
    );
}

/* 2. Double-booked visits --------------------------------------------------------------- */

export function ClashMock() {
    const hours = ["4 PM", "5 PM", "6 PM"];
    return (
        <div style={{ ...CARD, position: "relative", height: "216px", padding: "14px 16px" }}>
            {hours.map((h, i) => (
                <div
                    key={h}
                    style={{
                        position: "absolute",
                        left: "16px",
                        right: "16px",
                        top: `${18 + i * 64}px`,
                        borderTop: "1px dashed #E4DED2",
                        fontSize: "12px",
                        ...MUTED,
                    }}
                >
                    <span style={{ position: "absolute", top: "-9px", background: "#fff" }}>
                        {h}
                    </span>
                </div>
            ))}
            <div
                style={{
                    position: "absolute",
                    left: "64px",
                    top: "84px",
                    width: "58%",
                    height: "70px",
                    borderRadius: "12px",
                    background: "#E3F2EA",
                    border: "1px solid #1B7A5A",
                    padding: "8px 10px",
                    fontWeight: 600,
                }}
            >
                Villa with a pool
                <div style={{ ...MUTED, fontWeight: 400, fontSize: "12px" }}>
                    5:00 PM · Rahul S.
                </div>
            </div>
            <div
                style={{
                    position: "absolute",
                    left: "104px",
                    top: "114px",
                    width: "58%",
                    height: "70px",
                    borderRadius: "12px",
                    background: "#FBE6DF",
                    border: `1px solid ${WARN}`,
                    padding: "8px 10px",
                    fontWeight: 600,
                    transform: "rotate(2deg)",
                }}
            >
                Bungalow
                <div style={{ ...MUTED, fontWeight: 400, fontSize: "12px" }}>
                    5:00 PM · Priya K.
                </div>
            </div>
            <Pill
                style={{
                    position: "absolute",
                    right: "12px",
                    top: "8px",
                    background: WARN,
                    color: "#fff",
                }}
            >
                Clash
            </Pill>
        </div>
    );
}

export function SlotsMock() {
    const slots = ["4:30 PM", "5:30 PM", "6:00 PM", "6:30 PM"];
    return (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ ...ROW, justifyContent: "space-between" }}>
                <span style={{ fontFamily: HEADING, fontWeight: 600, fontSize: "16px" }}>
                    Pick a time
                </span>
                <Pill style={{ background: "#EFECE4", color: "#52564B" }}>30 min</Pill>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "8px" }}>
                {slots.map((s) => {
                    const on = s === "5:30 PM";
                    return (
                        <span
                            key={s}
                            style={{
                                ...ROW,
                                justifyContent: "center",
                                borderRadius: "12px",
                                padding: "10px",
                                fontWeight: 600,
                                background: on ? "#C9F24D" : "#fff",
                                color: on ? "#0B1F17" : "var(--color-ink)",
                                border: `1px solid ${on ? "#C9F24D" : "#E4DED2"}`,
                            }}
                        >
                            {on && <Check size={14} aria-hidden="true" />}
                            {s}
                        </span>
                    );
                })}
            </div>
            <div style={{ ...MUTED, fontSize: "12px" }}>Times you have booked are not shown.</div>
        </div>
    );
}

/* 3. Shared listing --------------------------------------------------------------------- */

function ListingHead() {
    return (
        <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <img
                src="/properties/1.jpg"
                alt=""
                width={320}
                height={96}
                style={{
                    width: "100%",
                    height: "96px",
                    borderRadius: "12px",
                    objectFit: "cover",
                }}
            />
            <div>
                <div style={{ fontFamily: HEADING, fontWeight: 600, fontSize: "16px" }}>
                    Villa with a pool
                </div>
                <div style={MUTED}>4 BHK · 3,200 sq ft · For sale</div>
            </div>
        </div>
    );
}

export function LeakyShareMock() {
    const rows = [
        ["Address", "Plot 14, Sector 21, Pune"],
        ["Owner", "Mr. Sharma · 98•••• 21045"],
        ["Lowest price", "₹4.2 Cr"],
        ["Your commission", "2%"],
    ];
    return (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", gap: "10px" }}>
            <ListingHead />
            {rows.map(([k, v]) => (
                <div key={k} style={{ ...ROW, justifyContent: "space-between", gap: "8px" }}>
                    <span style={MUTED}>{k}</span>
                    <span style={{ fontWeight: 600, color: WARN, textAlign: "right" }}>{v}</span>
                </div>
            ))}
        </div>
    );
}

export function SafeShareMock() {
    const hidden = ["Address", "Lowest price", "Commission"];
    return (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", gap: "10px" }}>
            <ListingHead />
            <div style={{ ...ROW, justifyContent: "space-between" }}>
                <span style={MUTED}>Asking price</span>
                <span style={{ fontFamily: HEADING, fontWeight: 700, fontSize: "18px" }}>
                    ₹4.8 Cr
                </span>
            </div>
            {hidden.map((k) => (
                <div key={k} style={{ ...ROW, justifyContent: "space-between" }}>
                    <span style={MUTED}>{k}</span>
                    <span style={{ ...ROW, gap: "6px", color: "#1B7A5A", fontWeight: 600 }}>
                        <span
                            style={{
                                width: "72px",
                                height: "10px",
                                borderRadius: "999px",
                                background: "#E4DED2",
                            }}
                        />
                        <Lock size={14} aria-hidden="true" />
                    </span>
                </div>
            ))}
            <span
                style={{
                    ...ROW,
                    justifyContent: "center",
                    borderRadius: "12px",
                    padding: "10px",
                    background: "var(--color-ink)",
                    color: "#EFEAE0",
                    fontWeight: 600,
                }}
            >
                <EyeOff size={16} aria-hidden="true" /> Reply to your broker
            </span>
        </div>
    );
}

/* 4. Owner updates ---------------------------------------------------------------------- */

export function MissedCallsMock() {
    const bubbles = ["Any update on my flat?", "Hello?", "Please call me back"];
    return (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", gap: "8px" }}>
            <div style={{ ...ROW, justifyContent: "space-between" }}>
                <span style={{ fontWeight: 600 }}>Owner Sharma</span>
                <Pill style={{ background: WARN, color: "#fff" }}>3 missed calls</Pill>
            </div>
            {bubbles.map((b, i) => (
                <span
                    key={b}
                    style={{
                        alignSelf: i % 2 ? "flex-end" : "flex-start",
                        background: i % 2 ? "#FBE6DF" : "#EFECE4",
                        borderRadius: "14px",
                        padding: "8px 12px",
                    }}
                >
                    {b}
                </span>
            ))}
        </div>
    );
}

export function ProgressMock() {
    const stats: [string, string, number][] = [
        ["Clients attached", "4", 40],
        ["Site visits done", "6", 60],
        ["Highest offer", "₹4.6 Cr", 96],
    ];
    return (
        <div style={{ ...CARD, display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ ...ROW, justifyContent: "space-between" }}>
                <span style={{ fontFamily: HEADING, fontWeight: 600, fontSize: "16px" }}>
                    Villa with a pool
                </span>
                <TrendingUp size={18} color="#1B7A5A" aria-hidden="true" />
            </div>
            {stats.map(([k, v, w]) => (
                <div key={k}>
                    <div style={{ ...ROW, justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={MUTED}>{k}</span>
                        <span style={{ fontWeight: 700 }}>{v}</span>
                    </div>
                    <div style={{ height: "6px", borderRadius: "999px", background: "#EFECE4" }}>
                        <div
                            style={{
                                width: `${w}%`,
                                height: "100%",
                                borderRadius: "999px",
                                background: "#1B7A5A",
                            }}
                        />
                    </div>
                </div>
            ))}
        </div>
    );
}
