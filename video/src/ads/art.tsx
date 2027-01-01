import type { CSSProperties, ReactNode } from "react";
import { Img, staticFile } from "remotion";

import { fall, rise, useT, type Fmt } from "./parts";

/**
 * AI-generated ad art in public/ads-art/ (prompts: script/ad-art-prompts.md): backgrounds per
 * aspect, the broker character "Arjun" in four poses (transparent PNG), and two props.
 */

export type BgName = "night" | "day" | "end";
export type Pose = "phone" | "pointing" | "stressed" | "thinking";

/** 16:9 uses the landscape plate; 9:16 and 4:5 use the portrait one (4:5 is a centre crop). */
export const bgSrc = (name: BgName, fmt: Fmt) =>
    staticFile(`ads-art/bg-${name}-${fmt === "16x9" ? "16x9" : "9x16"}.jpg`);

/** Full-bleed background that fades in and out over its span, with a slow push-in. */
export const BgLayer = ({
    name,
    fmt,
    from,
    to,
    fade = 0.4,
    push = 0.06,
}: {
    name: BgName;
    fmt: Fmt;
    from: number;
    to: number;
    fade?: number;
    push?: number;
}) => {
    const t = useT();
    if (t < from - 0.01 || t > to + fade) return null;
    const o = from <= 0 ? 1 : rise(t, from, from + fade);
    const out = fall(t, to, to + fade);
    const k = (t - from) / Math.max(0.1, to - from);
    return (
        <Img
            src={bgSrc(name, fmt)}
            style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: o * out,
                transform: `scale(${1.02 + push * Math.min(1, Math.max(0, k))})`,
            }}
        />
    );
};

/** A colour wash over the background (legibility), faded over a span. */
export const Wash = ({
    background,
    from,
    to,
    fade = 0.4,
}: {
    background: string;
    from: number;
    to: number;
    fade?: number;
}) => {
    const t = useT();
    if (t < from - 0.01 || t > to + fade) return null;
    const o = (from <= 0 ? 1 : rise(t, from, from + fade)) * fall(t, to, to + fade);
    return <div style={{ position: "absolute", inset: 0, background, opacity: o }} />;
};

export type Place = {
    /** Box in video px; the image keeps its aspect (2:3), so give a height and left or right. */
    left?: number;
    right?: number;
    top: number;
    height: number;
    /** Flip so he faces the other way (towards the phone or the button). */
    mirror?: boolean;
};

/** Arjun in one pose: rises in from below, breathes slightly, drops out. */
export const Person = ({
    pose,
    from,
    to,
    place,
    style,
}: {
    pose: Pose;
    from: number;
    to: number;
    place: Place;
    style?: CSSProperties;
}) => {
    const t = useT();
    if (t < from - 0.01 || t > to + 0.4) return null;
    const k = from <= 0 ? 1 : rise(t, from, from + 0.5);
    const out = rise(t, to, to + 0.35);
    const width = place.height * (1366 / 2049);
    const breathe = 1 + 0.012 * Math.sin((t - from) * 1.6);
    return (
        <div
            style={{
                position: "absolute",
                top: place.top,
                left: place.left,
                right: place.right,
                width,
                height: place.height,
                opacity: k * (1 - out),
                transform: `translateY(${(1 - k) * 160 + out * 220}px) scale(${breathe})`,
                transformOrigin: "bottom center",
                filter: "drop-shadow(0 30px 40px rgba(11,31,23,0.28))",
                ...style,
            }}
        >
            <Img
                src={staticFile(`ads-art/char-${pose}.png`)}
                style={{
                    width: "100%",
                    height: "100%",
                    transform: place.mirror ? "scaleX(-1)" : undefined,
                }}
            />
        </div>
    );
};

/** A prop image (diary, sticky notes) that lands like the cards. */
export const Prop = ({
    name,
    width,
    style,
}: {
    name: "diary" | "notes";
    width: number;
    style?: CSSProperties;
}) => (
    <Img
        src={staticFile(`ads-art/prop-${name}.png`)}
        style={{
            position: "absolute",
            width,
            filter: "drop-shadow(0 24px 30px rgba(0,0,0,0.35))",
            ...style,
        }}
    />
);

export const Layer = ({ children, style }: { children: ReactNode; style?: CSSProperties }) => (
    <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);
