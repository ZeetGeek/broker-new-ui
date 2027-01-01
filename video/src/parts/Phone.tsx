import type { CSSProperties, ReactNode } from "react";

import { C, FONT } from "../theme";

export const PHONE_W = 430;
export const PHONE_H = 930;

/** A generic phone: dark bezel, rounded screen, small camera island. No real device or OS branding. */
export const Phone = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
    <div
        style={{
            position: "relative",
            width: PHONE_W,
            height: PHONE_H,
            borderRadius: 68,
            background: "#0a0d0b",
            padding: 14,
            boxShadow: "0 50px 120px -30px rgba(0,0,0,0.7), inset 0 0 0 2px rgba(255,255,255,0.08)",
            ...style,
        }}
    >
        <div
            style={{
                position: "relative",
                width: "100%",
                height: "100%",
                borderRadius: 56,
                overflow: "hidden",
                background: C.brandInk,
            }}
        >
            {children}
            <div
                style={{
                    position: "absolute",
                    top: 16,
                    left: "50%",
                    width: 120,
                    height: 34,
                    marginLeft: -60,
                    borderRadius: 20,
                    background: "#050605",
                }}
            />
        </div>
    </div>
);

/** Chat bubble app glyph for notifications. */
const AppGlyph = () => (
    <div
        style={{
            width: 44,
            height: 44,
            borderRadius: 12,
            background: C.brand,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            flexShrink: 0,
        }}
    >
        <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
            <path
                d="M4 5.5C4 4.67 4.67 4 5.5 4h13c.83 0 1.5.67 1.5 1.5v9c0 .83-.67 1.5-1.5 1.5H10l-4.2 3.4c-.33.26-.8.03-.8-.39V16h-.5C3.67 16 3 15.33 3 14.5"
                stroke={C.canvas}
                strokeWidth={2}
                strokeLinecap="round"
                strokeLinejoin="round"
            />
        </svg>
    </div>
);

export const Notification = ({
    title,
    body,
    time,
    light,
}: {
    title: string;
    body: string;
    time: string;
    light?: boolean;
}) => (
    <div
        style={{
            display: "flex",
            gap: 14,
            padding: "16px 18px",
            borderRadius: 24,
            background: light ? "rgba(255,255,255,0.97)" : "rgba(250,248,243,0.9)",
            boxShadow: light
                ? "0 24px 60px -12px rgba(11,31,23,0.35)"
                : "0 10px 30px rgba(0,0,0,0.25)",
            border: light ? `1px solid ${C.borderWarm}` : "none",
            fontFamily: FONT.sans,
            color: C.ink,
        }}
    >
        <AppGlyph />
        <div style={{ flex: 1, minWidth: 0 }}>
            <div
                style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}
            >
                <span style={{ fontWeight: 700, fontSize: 21 }}>{title}</span>
                <span style={{ fontSize: 17, color: C.inkMuted }}>{time}</span>
            </div>
            <div style={{ fontSize: 20, lineHeight: 1.35, marginTop: 3, color: C.ink }}>{body}</div>
        </div>
    </div>
);

/** Lock screen: big clock, date, then notifications stacked under it. */
export const LockScreen = ({
    time,
    meridiem,
    date,
    dawn = 0,
    children,
}: {
    time: string;
    meridiem: string;
    date: string;
    /** 0 = night wallpaper, 1 = morning wallpaper. */
    dawn?: number;
    children?: ReactNode;
}) => (
    <div style={{ position: "absolute", inset: 0 }}>
        <div
            style={{
                position: "absolute",
                inset: 0,
                background: `radial-gradient(120% 80% at 30% 10%, ${C.brandDeep} 0%, ${C.brandInk} 60%, #050a07 100%)`,
            }}
        />
        <div
            style={{
                position: "absolute",
                inset: 0,
                opacity: dawn,
                background: `radial-gradient(120% 70% at 70% 100%, ${C.highlight} 0%, ${C.brand} 35%, ${C.brandDeep} 75%)`,
            }}
        />
        <div
            style={{
                position: "absolute",
                top: 110,
                left: 0,
                right: 0,
                textAlign: "center",
                color: C.canvas,
                fontFamily: FONT.sans,
            }}
        >
            <div style={{ fontSize: 22, fontWeight: 500, opacity: 0.85 }}>{date}</div>
            <div
                style={{
                    fontFamily: FONT.heading,
                    fontWeight: 600,
                    fontSize: 104,
                    lineHeight: 1,
                    marginTop: 8,
                    letterSpacing: -2,
                    fontVariantNumeric: "tabular-nums",
                }}
            >
                {time}
                <span style={{ fontSize: 34, marginLeft: 8, letterSpacing: 0 }}>{meridiem}</span>
            </div>
        </div>
        <div
            style={{
                position: "absolute",
                top: 330,
                left: 18,
                right: 18,
                display: "grid",
                gap: 12,
            }}
        >
            {children}
        </div>
    </div>
);
