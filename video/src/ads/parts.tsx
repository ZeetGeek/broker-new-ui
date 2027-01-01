import type { CSSProperties, ReactNode } from "react";
import { Audio, Easing, Img, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

import { Wordmark } from "../parts/Wordmark";
import { C, FONT, FPS } from "../theme";
import type { Word } from "../timeline";

/* ------------------------------------------------------------------ formats */

export type Fmt = "9x16" | "4x5" | "16x9";

export const SIZE: Record<Fmt, { w: number; h: number }> = {
    "9x16": { w: 1080, h: 1920 },
    "4x5": { w: 1080, h: 1350 },
    "16x9": { w: 1920, h: 1080 },
};

/** Seconds the end card holds after the last word, so the CTA gets a clean read. */
export const END_HOLD = 2.6;

/* ------------------------------------------------------------------ timing helpers */

const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

export const useT = () => useCurrentFrame() / FPS;

/** 0 → 1 between a and b, eased out. */
export const rise = (t: number, a: number, b: number, easing = Easing.out(Easing.cubic)) =>
    interpolate(t, [a, b], [0, 1], { ...clamp, easing });

/** 1 → 0 between a and b. */
export const fall = (t: number, a: number, b: number) =>
    interpolate(t, [a, b], [1, 0], { ...clamp, easing: Easing.in(Easing.cubic) });

/** Overshooting 0 → 1 for things that land (cards, chips, buttons). */
export const land = (t: number, a: number, dur = 0.42) =>
    interpolate(t, [a, a + dur], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.7)) });

/** Keyframed value: [[time, value], …], eased in-out between neighbours. */
export const keyed = (t: number, keys: [number, number][]) => {
    if (keys.length === 1) return keys[0][1];
    return interpolate(
        t,
        keys.map((k) => k[0]),
        keys.map((k) => k[1]),
        { ...clamp, easing: Easing.inOut(Easing.cubic) },
    );
};

/* ------------------------------------------------------------------ icons (Tabler paths) */

const ICON: Record<string, string[]> = {
    check: ["M5 12l5 5l10 -10"],
    arrowRight: ["M5 12l14 0", "M13 18l6 -6", "M13 6l6 6"],
    chevronDown: ["M6 9l6 6l6 -6"],
    message: [
        "M8 9h8",
        "M8 13h6",
        "M18 4a3 3 0 0 1 3 3v8a3 3 0 0 1 -3 3h-5l-5 3v-3h-2a3 3 0 0 1 -3 -3v-8a3 3 0 0 1 3 -3h12z",
    ],
    notebook: [
        "M6 4h11a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-11a1 1 0 0 1 -1 -1v-14a1 1 0 0 1 1 -1m3 0v18",
        "M13 8l2 0",
        "M13 12l2 0",
    ],
    brain: [
        "M15.5 13a3.5 3.5 0 0 0 -3.5 3.5v1a3.5 3.5 0 0 0 7 0v-1.8",
        "M8.5 13a3.5 3.5 0 0 1 3.5 3.5v1a3.5 3.5 0 0 1 -7 0v-1.8",
        "M17.5 16a3.5 3.5 0 0 0 0 -7h-.5",
        "M19 9.3v-2.8a3.5 3.5 0 0 0 -7 0",
        "M6.5 16a3.5 3.5 0 0 1 0 -7h.5",
        "M5 9.3v-2.8a3.5 3.5 0 0 1 7 0v10",
    ],
    clock: ["M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0", "M12 7v5l3 3"],
};

export const Icon = ({
    name,
    size,
    color,
    stroke = 2,
}: {
    name: keyof typeof ICON;
    size: number;
    color: string;
    stroke?: number;
}) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={color}
        strokeWidth={stroke}
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
    >
        {ICON[name].map((d) => (
            <path key={d} d={d} />
        ))}
    </svg>
);

/* ------------------------------------------------------------------ sound */

export type Cue = { at: number; src: string; volume?: number };

export const Sfx = ({ cues }: { cues: Cue[] }) => (
    <>
        {cues.map((c, i) => (
            <Sequence key={i} from={Math.max(0, Math.round(c.at * FPS))} name={`sfx ${c.src}`}>
                <Audio src={staticFile(`sfx/${c.src}.mp3`)} volume={c.volume ?? 0.5} />
            </Sequence>
        ))}
    </>
);

/** Voice + soft music bed. The bed sits low under the voice and lifts on the end card. */
export const Soundtrack = ({
    voice,
    trim,
    total,
    endCardAt,
    voiceEnd,
}: {
    voice: string;
    trim: number;
    total: number;
    endCardAt: number;
    voiceEnd: number;
}) => {
    const bed = (f: number) => {
        const t = f / FPS;
        const lift = rise(t, voiceEnd, voiceEnd + 0.4);
        const base = interpolate(t, [0, 0.4], [0, 0.11], clamp);
        const out = fall(t, total - 0.9, total);
        return (base + lift * 0.1 + rise(t, endCardAt, endCardAt + 0.3) * 0.02) * out;
    };
    return (
        <>
            <Audio src={staticFile(voice)} startFrom={Math.round(trim * FPS)} volume={1} />
            <Audio src={staticFile("sfx/bed-loop.mp3")} volume={bed} />
        </>
    );
};

/* ------------------------------------------------------------------ phone with real app screens */

/** Screens captured by capture/dev/ad-stills.ts (390 pt wide at 3x). */
export type ScreenName = "contacts" | "my-listings" | "tasks" | "earnings" | "pipeline";

export type Shot = {
    name: ScreenName;
    from: number;
    /** Scroll keyframes in page points: [[time, y], …]. */
    scroll?: [number, number][];
};

/** A tap on the page at page point (x, y), shown as a ring. */
export type Tap = { at: number; x: number; y: number };

/** Zoom into a page point of the visible screen (x, y in screen points, 0–390 × 0–844). */
export type Zoom = { from: number; to: number; k: number; x: number; y: number };

/**
 * Phone mockup (public/mockup/iphone.png, from the designer's iphone.svg): frame with a transparent
 * screen. Pixel box of that screen in the 1736 × 3528 image, and its corner radius.
 */
const MOCK = { w: 1736, h: 3528, x: 90, y: 77, sw: 1557, sh: 3375, r: 230 } as const;
/** Status bar above the app, level with the Dynamic Island. */
const STATUS_PT = 54;
const HEADER_PT = 72;

const scrollAt = (shot: Shot, t: number) => (shot.scroll ? keyed(t, shot.scroll) : 0);

const shotAt = (shots: Shot[], t: number) => {
    let i = 0;
    shots.forEach((s, j) => {
        if (s.from <= t) i = j;
    });
    return i;
};

const StatusBar = ({ s }: { s: number }) => (
    <div
        style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: STATUS_PT * s,
            background: C.surfaceMuted,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: `${4 * s}px ${34 * s}px 0 ${44 * s}px`,
            fontFamily: FONT.sans,
            fontWeight: 700,
            fontSize: 17 * s,
            color: C.ink,
            zIndex: 3,
        }}
    >
        <span>9:41</span>
        <span style={{ display: "flex", gap: 6 * s, alignItems: "center" }}>
            <span style={{ display: "flex", gap: 1.6 * s, alignItems: "flex-end", height: 11 * s }}>
                {[4, 6, 8.5, 11].map((h) => (
                    <span
                        key={h}
                        style={{
                            width: 3 * s,
                            height: h * s,
                            borderRadius: 1 * s,
                            background: C.ink,
                        }}
                    />
                ))}
            </span>
            <span
                style={{
                    width: 25 * s,
                    height: 12 * s,
                    borderRadius: 3.5 * s,
                    border: `${1.2 * s}px solid rgba(17,17,17,0.45)`,
                    padding: 1.6 * s,
                    display: "flex",
                }}
            >
                <span style={{ width: "80%", borderRadius: 1.5 * s, background: C.ink }} />
            </span>
        </span>
    </div>
);

const Page = ({ shot, t, s }: { shot: Shot; t: number; s: number }) => {
    const y = scrollAt(shot, t);
    const dir = `stills/en/ads/${shot.name}`;
    return (
        <div style={{ position: "absolute", inset: 0, background: C.surfaceMuted }}>
            <Img
                src={staticFile(`${dir}-full.png`)}
                style={{
                    position: "absolute",
                    top: STATUS_PT * s,
                    left: 0,
                    width: "100%",
                    transform: `translateY(${-y * s}px)`,
                }}
            />
            <div
                style={{
                    position: "absolute",
                    top: STATUS_PT * s,
                    left: 0,
                    right: 0,
                    height: HEADER_PT * s,
                    overflow: "hidden",
                    zIndex: 2,
                }}
            >
                <Img src={staticFile(`${dir}-header.png`)} style={{ width: "100%" }} />
            </div>
            <Img
                src={staticFile(`${dir}-nav.png`)}
                style={{ position: "absolute", bottom: 0, left: 0, width: "100%", zIndex: 2 }}
            />
        </div>
    );
};

const TapRing = ({ tap, t, s, scroll }: { tap: Tap; t: number; s: number; scroll: number }) => {
    const k = t - tap.at;
    if (k < -0.2 || k > 0.7) return null;
    const press = k < 0 ? rise(t, tap.at - 0.2, tap.at) : fall(t, tap.at + 0.15, tap.at + 0.45);
    const ring = rise(t, tap.at, tap.at + 0.55);
    const x = tap.x * s;
    const y = (STATUS_PT + tap.y - scroll) * s;
    return (
        <div style={{ position: "absolute", left: x, top: y, zIndex: 4 }}>
            <div
                style={{
                    position: "absolute",
                    width: 44 * s,
                    height: 44 * s,
                    left: -22 * s,
                    top: -22 * s,
                    borderRadius: "50%",
                    background: "rgba(11,31,23,0.28)",
                    border: `${2 * s}px solid ${C.surface}`,
                    opacity: press,
                    transform: `scale(${0.7 + 0.3 * press})`,
                }}
            />
            <div
                style={{
                    position: "absolute",
                    width: 44 * s,
                    height: 44 * s,
                    left: -22 * s,
                    top: -22 * s,
                    borderRadius: "50%",
                    border: `${3 * s}px solid ${C.highlight}`,
                    opacity: k > 0 ? 1 - ring : 0,
                    transform: `scale(${1 + ring * 1.6})`,
                }}
            />
        </div>
    );
};

/**
 * The phone mockup showing real Ogently screens. `width` is the mockup's outer width in video px;
 * everything inside scales from it.
 */
export const AdPhone = ({
    width,
    shots,
    taps = [],
    zooms = [],
    style,
}: {
    width: number;
    shots: Shot[];
    taps?: Tap[];
    zooms?: Zoom[];
    style?: CSSProperties;
}) => {
    const t = useT();
    const k = width / MOCK.w;
    const screenW = MOCK.sw * k;
    const s = screenW / 390;
    const height = phoneHeight(width);
    const i = shotAt(shots, t);
    const cur = shots[i];
    const prev = i > 0 ? shots[i - 1] : null;
    const mix = prev ? rise(t, cur.from, cur.from + 0.22) : 1;
    const zoom = zooms.find((z) => t >= z.from - 0.5 && t <= z.to + 0.5);
    const zk = zoom
        ? 1 +
          (zoom.k - 1) *
              rise(t, zoom.from - 0.1, zoom.from + 0.45) *
              fall(t, zoom.to - 0.1, zoom.to + 0.35)
        : 1;
    return (
        <div
            style={{
                position: "relative",
                width,
                height,
                filter: `drop-shadow(0 ${width * 0.08}px ${width * 0.09}px rgba(11,31,23,0.35))`,
                // Camera push on the whole phone, so the screen never crops mid-word.
                transform: `scale(${zk})`,
                transformOrigin: zoom
                    ? `${MOCK.x * k + zoom.x * s}px ${MOCK.y * k + (STATUS_PT + zoom.y) * s}px`
                    : "center",
                ...style,
            }}
        >
            <div
                style={{
                    position: "absolute",
                    left: MOCK.x * k,
                    top: MOCK.y * k,
                    width: screenW,
                    height: MOCK.sh * k,
                    borderRadius: MOCK.r * k,
                    overflow: "hidden",
                    background: C.surfaceMuted,
                }}
            >
                {prev && mix < 1 ? <Page shot={prev} t={t} s={s} /> : null}
                <div
                    style={{
                        position: "absolute",
                        inset: 0,
                        opacity: mix,
                        transform: `translateY(${(1 - mix) * 40 * s}px)`,
                    }}
                >
                    <Page shot={cur} t={t} s={s} />
                </div>
                {taps.map((tap, j) => (
                    <TapRing key={j} tap={tap} t={t} s={s} scroll={scrollAt(cur, t)} />
                ))}
                <StatusBar s={s} />
            </div>
            <Img
                src={staticFile("mockup/iphone.png")}
                style={{ position: "absolute", inset: 0, width: "100%", height: "100%" }}
            />
        </div>
    );
};

/** Outer height of an AdPhone of a given width. */
export const phoneHeight = (width: number) => width * (MOCK.h / MOCK.w);

/* ------------------------------------------------------------------ kinetic captions */

type Line = { words: Word[]; from: number; to: number };

/** Words cut into the hand-written caption lines (index of each line's first word). */
const toLines = (words: Word[], starts: number[]): Line[] =>
    starts.map((a, i) => {
        const w = words.slice(a, starts[i + 1] ?? words.length);
        return { words: w, from: w[0].start, to: w[w.length - 1].end };
    });

const norm = (w: string) => w.toLowerCase().replace(/[^a-z0-9'-]/g, "");

/**
 * The voice as big type: each phrase shows while it is spoken, words landing as they are said.
 * It is the ad's headline and its captions at once, so muted viewers get every word.
 */
export const KineticCaption = ({
    words,
    lineStarts,
    from,
    to,
    fontSize,
    accent = [],
    color = C.ink,
    accentColor = C.brand,
    align = "center",
    style,
}: {
    words: Word[];
    lineStarts: number[];
    from: number;
    to: number;
    fontSize: number;
    accent?: string[];
    color?: string;
    accentColor?: string;
    align?: "center" | "left";
    style?: CSSProperties;
}) => {
    const t = useT();
    const lines = toLines(words, lineStarts).filter((l) => l.from >= from - 0.01 && l.from < to);
    const idx = lines.findIndex((l, i) => {
        const next = lines[i + 1];
        return t >= l.from - 0.08 && t < (next ? next.from - 0.08 : to);
    });
    if (idx < 0) return null;
    const line = lines[idx];
    const accents = new Set(accent.map(norm));
    const lineOut = idx === lines.length - 1 ? fall(t, to - 0.15, to) : 1;
    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: align === "center" ? "center" : "flex-start",
                columnGap: fontSize * 0.26,
                rowGap: fontSize * 0.05,
                fontFamily: FONT.heading,
                fontWeight: 800,
                fontSize,
                lineHeight: 1.08,
                letterSpacing: -fontSize * 0.028,
                color,
                textAlign: align,
                opacity: lineOut,
                ...style,
            }}
        >
            {line.words.map((w, i) => {
                // Upcoming words wait faintly in place, so the whole phrase reads ahead.
                const k = rise(t, w.start - 0.06, w.start + 0.1);
                const shown = 0.16 + 0.84 * k;
                const hot = accents.has(norm(w.text));
                return (
                    <span
                        key={i}
                        style={{
                            display: "inline-block",
                            opacity: shown,
                            transform: `translateY(${(1 - k) * fontSize * 0.12}px)`,
                            color: hot ? accentColor : color,
                        }}
                    >
                        {w.text}
                    </span>
                );
            })}
        </div>
    );
};

/* ------------------------------------------------------------------ CTA end card */

export type EndCardCopy = {
    /** Headline, with the part in `hot` shown in the highlight colour. */
    head: string;
    hot: string;
    button: string;
    /** Meta: arrows pointing at the platform's button under the video. */
    pointDown?: boolean;
};

/** Deep-green end card: logo, offer, a big lime button that gets tapped, the address. */
export const EndCard = ({
    from,
    fmt,
    copy,
    bg,
    person,
    shiftX = 0,
}: {
    from: number;
    fmt: Fmt;
    copy: EndCardCopy;
    /** Background art (fills the card, under a soft vignette). */
    bg?: ReactNode;
    /** The presenter, drawn behind the copy. */
    person?: ReactNode;
    /** Moves the copy right (px) to make room for the presenter in 16:9. */
    shiftX?: number;
}) => {
    const t = useT();
    if (t < from - 0.05) return null;
    const wide = fmt === "16x9";
    const u = wide ? 1 : fmt === "4x5" ? 0.92 : 1.05;
    const reveal = rise(t, from, from + 0.35);
    const logo = land(t, from + 0.1);
    const head = rise(t, from + 0.25, from + 0.6);
    const chip = land(t, from + 0.75);
    const btn = land(t, from + 1.0, 0.5);
    const tapAt = from + 2.1;
    const press = t > tapAt - 0.15 && t < tapAt + 0.3 ? 1 - Math.abs(t - tapAt) / 0.3 : 0;
    const pulse = t > tapAt + 0.4 ? 1 + 0.025 * Math.sin((t - tapAt) * 6) : 1;
    const ring = t > tapAt ? rise(t, tapAt, tapAt + 0.7) : 0;
    const url = rise(t, from + 1.35, from + 1.7);
    const [pre, post] = copy.head.split(copy.hot);
    const lines = (text: string) =>
        text.split("\n").map((part, i) => (
            <span key={i}>
                {i > 0 ? <br /> : null}
                {part}
            </span>
        ));
    return (
        <div
            style={{
                position: "absolute",
                inset: 0,
                clipPath: `circle(${reveal * 150}% at 50% 60%)`,
                background: bg
                    ? C.brandDeep
                    : `radial-gradient(90% 60% at 50% 38%, ${C.brand} 0%, ${C.brandDeep} 62%, ${C.brandInk} 100%)`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 38 * u,
                // 9:16: centred in the Reels/Shorts safe area (about 280–1250 px).
                paddingBottom: fmt === "9x16" ? 392 : wide ? 0 : 20,
                paddingLeft: shiftX,
            }}
        >
            {/* z -1 inside the card's own stacking context (clipPath): under the copy, over the fill. */}
            {bg ? (
                <div style={{ position: "absolute", inset: 0, zIndex: -1 }}>
                    {bg}
                    <div
                        style={{
                            position: "absolute",
                            inset: 0,
                            background: `radial-gradient(75% 55% at ${50 + (shiftX / SIZE[fmt].w) * 50}% 45%, rgba(11,31,23,0.15) 0%, rgba(11,31,23,0.55) 100%)`,
                        }}
                    />
                </div>
            ) : null}
            {person ? (
                <div style={{ position: "absolute", inset: 0, zIndex: -1 }}>{person}</div>
            ) : null}
            <div style={{ transform: `scale(${logo})`, opacity: Math.min(1, logo) }}>
                <Wordmark size={64 * u} inverse />
            </div>
            <div
                style={{
                    maxWidth: wide ? 1500 : 940,
                    fontFamily: FONT.heading,
                    fontWeight: 800,
                    fontSize: (wide ? 104 : 100) * u,
                    lineHeight: 1.02,
                    letterSpacing: -3.5 * u,
                    color: C.canvas,
                    textAlign: "center",
                    opacity: head,
                    transform: `translateY(${(1 - head) * 30}px)`,
                }}
            >
                {lines(pre)}
                <span style={{ color: C.highlight }}>{lines(copy.hot)}</span>
                {lines(post ?? "")}
            </div>
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14 * u,
                    padding: `${14 * u}px ${28 * u}px`,
                    borderRadius: 14 * u,
                    background: "rgba(250,248,243,0.12)",
                    border: "1px solid rgba(250,248,243,0.22)",
                    color: C.canvas,
                    fontFamily: FONT.sans,
                    fontWeight: 600,
                    fontSize: 38 * u,
                    opacity: Math.min(1, chip),
                    transform: `scale(${chip})`,
                }}
            >
                <Icon name="check" size={38 * u} color={C.highlight} stroke={2.6} />
                No card needed
            </div>
            <div style={{ position: "relative", marginTop: 10 * u }}>
                <div
                    style={{
                        position: "absolute",
                        inset: -6,
                        borderRadius: 30 * u,
                        border: `${4 * u}px solid ${C.highlight}`,
                        opacity: ring > 0 ? 1 - ring : 0,
                        transform: `scale(${1 + ring * 0.35})`,
                    }}
                />
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 20 * u,
                        padding: `${34 * u}px ${72 * u}px`,
                        borderRadius: 24 * u,
                        background: C.highlight,
                        color: C.brandInk,
                        fontFamily: FONT.heading,
                        fontWeight: 800,
                        fontSize: 68 * u,
                        letterSpacing: -1.5 * u,
                        boxShadow: `0 ${24 * u}px ${70 * u}px -${14 * u}px rgba(201,242,77,0.55)`,
                        opacity: Math.min(1, btn),
                        transform: `scale(${btn * pulse * (1 - press * 0.06)})`,
                    }}
                >
                    {copy.button}
                    <Icon name="arrowRight" size={66 * u} color={C.brandInk} stroke={2.8} />
                </div>
            </div>
            <div
                style={{
                    fontFamily: FONT.sans,
                    fontWeight: 600,
                    fontSize: 40 * u,
                    color: C.canvas,
                    opacity: url * 0.9,
                    letterSpacing: 0.5,
                }}
            >
                ogently.com
            </div>
            {copy.pointDown ? (
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        marginTop: -10 * u,
                        opacity: url,
                        transform: `translateY(${Math.sin(t * 7) * 10 * u}px)`,
                    }}
                >
                    <Icon name="chevronDown" size={64 * u} color={C.highlight} stroke={2.6} />
                    <div style={{ marginTop: -36 * u, opacity: 0.55 }}>
                        <Icon name="chevronDown" size={64 * u} color={C.highlight} stroke={2.6} />
                    </div>
                </div>
            ) : null}
            <div
                style={{
                    marginTop: copy.pointDown ? -12 * u : 0,
                    fontFamily: FONT.sans,
                    fontSize: 22 * u,
                    color: C.canvas,
                    opacity: url * 0.5,
                }}
            >
                App screens show a sample account.
            </div>
        </div>
    );
};

/* ------------------------------------------------------------------ misc */

export const Fill = ({ children, style }: { children?: ReactNode; style?: CSSProperties }) => (
    <div style={{ position: "absolute", inset: 0, ...style }}>{children}</div>
);

/** Small logo bug for the top corner (YouTube: brand on screen from the first frame). */
export const LogoBug = ({ size, style }: { size: number; style?: CSSProperties }) => (
    <div style={{ position: "absolute", ...style }}>
        <Wordmark size={size} />
    </div>
);
