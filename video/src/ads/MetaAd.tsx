import { AbsoluteFill, Img } from "remotion";

import { Wordmark } from "../parts/Wordmark";
import { C, FONT } from "../theme";
import { BgLayer, Person, Prop, Wash, bgSrc, type Place } from "./art";
import {
    AdPhone,
    END_HOLD,
    EndCard,
    Fill,
    Icon,
    KineticCaption,
    Sfx,
    Soundtrack,
    fall,
    land,
    rise,
    useT,
    type Cue,
    type Fmt,
    type Shot,
    type Tap,
    type Zoom,
} from "./parts";
import { wordAt, type AdVoice } from "./voice";

/**
 * Meta ad (Reels / Stories 9:16, Feed 4:5). Late at night, Arjun is buried in chats, a diary and
 * sticky notes: "Still running your deals from WhatsApp, a diary… and memory?" Morning light and
 * the logo sweep it away; relaxed now, he watches the real app do the work on a phone. Ends on a
 * lime "Start free" button he points at, with arrows down to Meta's own button.
 */
export type MetaAdProps = { fmt: Fmt; voice?: AdVoice };

type Layout = {
    capTop: number;
    capSize: number;
    phoneW: number;
    phoneLeft: number;
    phoneTop: number;
    cards: { left: number; top: number; scale: number };
    stressed: Place;
    relaxed: Place;
    end?: Place;
};

const LAYOUT: Record<Fmt, Layout> = {
    "9x16": {
        capTop: 300,
        capSize: 88,
        phoneW: 600,
        phoneLeft: 410,
        phoneTop: 640,
        cards: { left: 36, top: 560, scale: 0.85 },
        stressed: { left: 400, top: 700, height: 1320 },
        relaxed: { left: -170, top: 1020, height: 1080, mirror: true },
        end: { right: -40, top: 1230, height: 1020, mirror: true },
    },
    "4x5": {
        capTop: 80,
        capSize: 72,
        phoneW: 520,
        phoneLeft: 480,
        phoneTop: 330,
        cards: { left: 30, top: 250, scale: 0.72 },
        stressed: { left: 460, top: 360, height: 1080 },
        relaxed: { left: -150, top: 560, height: 880, mirror: true },
    },
    "16x9": {
        capTop: 90,
        capSize: 70,
        phoneW: 440,
        phoneLeft: 1200,
        phoneTop: 160,
        cards: { left: 120, top: 250, scale: 0.8 },
        stressed: { left: 1100, top: 160, height: 1000 },
        relaxed: { left: 760, top: 300, height: 880, mirror: true },
    },
};

/* -------------------------------------------------- hook: where the business lives today */

const Card = ({
    children,
    style,
    k,
    out,
    rot,
    dx,
}: {
    children: React.ReactNode;
    style: React.CSSProperties;
    k: number;
    out: number;
    rot: number;
    dx: number;
}) => {
    if (k <= 0) return null;
    const kk = Math.min(1, k);
    return (
        <div
            style={{
                position: "absolute",
                width: 620,
                padding: "30px 34px",
                borderRadius: 28,
                background: C.surface,
                boxShadow: "0 34px 80px -20px rgba(0,0,0,0.55)",
                fontFamily: FONT.sans,
                color: C.ink,
                opacity: kk * (1 - out),
                transform: `translate(${dx * out * 900}px, ${(1 - kk) * 160 - out * 120}px) rotate(${rot + (1 - kk) * rot * 2 + out * rot * 3}deg) scale(${(0.6 + 0.4 * k) * (1 - out * 0.3)})`,
                ...style,
            }}
        >
            {children}
        </div>
    );
};

const CardHead = ({
    icon,
    label,
    time,
}: {
    icon: "message" | "brain";
    label: string;
    time?: string;
}) => (
    <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 20 }}>
        <div
            style={{
                width: 56,
                height: 56,
                borderRadius: 14,
                background: C.brandSoft,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            <Icon name={icon} size={34} color={C.brand} />
        </div>
        <span style={{ fontWeight: 700, fontSize: 34, flex: 1 }}>{label}</span>
        {time ? <span style={{ fontSize: 28, color: C.inkMuted }}>{time}</span> : null}
    </div>
);

const Bubble = ({ children }: { children: React.ReactNode }) => (
    <div
        style={{
            alignSelf: "flex-start",
            padding: "16px 22px",
            borderRadius: "22px 22px 22px 6px",
            background: C.surfaceMuted,
            fontSize: 32,
            lineHeight: 1.3,
            marginTop: 10,
        }}
    >
        {children}
    </div>
);

/** Object that drops in like the cards (the real diary and sticky notes). */
const Drop = ({
    k,
    out,
    rot,
    dx,
    children,
    style,
}: {
    k: number;
    out: number;
    rot: number;
    dx: number;
    children: React.ReactNode;
    style: React.CSSProperties;
}) => {
    if (k <= 0) return null;
    const kk = Math.min(1, k);
    return (
        <div
            style={{
                position: "absolute",
                opacity: kk * (1 - out),
                transform: `translate(${dx * out * 900}px, ${(1 - kk) * -200 - out * 100}px) rotate(${rot * (1 + (1 - kk) * 2 + out * 2)}deg) scale(${(0.7 + 0.3 * k) * (1 - out * 0.3)})`,
                ...style,
            }}
        >
            {children}
        </div>
    );
};

const Hook = ({ voice, fmt }: { voice: AdVoice; fmt: Fmt }) => {
    const t = useT();
    const L = LAYOUT[fmt];
    const meet = voice.cues.meet;
    const b = wordAt(voice, "diary");
    const c = wordAt(voice, "memory");
    const out = rise(t, meet - 0.05, meet + 0.35);
    if (t > meet + 0.5) return null;
    // A small jolt each time something lands.
    const jolt = [0.05, b, b + 0.55, c].reduce(
        (s, at) => s + Math.max(0, 1 - Math.abs(t - at - 0.25) / 0.12) * 6,
        0,
    );
    return (
        <div
            style={{
                position: "absolute",
                left: L.cards.left,
                top: L.cards.top,
                width: 700,
                height: 900,
                transform: `scale(${L.cards.scale}) translateY(${jolt}px)`,
                transformOrigin: "top left",
            }}
        >
            <Card k={land(t, 0.05)} out={out} rot={-5} dx={-1} style={{ left: 0, top: 0 }}>
                <CardHead icon="message" label="Chats" time="9:12 PM" />
                <div style={{ display: "flex", flexDirection: "column" }}>
                    <Bubble>Is the villa still available?</Bubble>
                    <Bubble>Can I see it on Sunday?</Bubble>
                </div>
            </Card>
            <Drop
                k={land(t, b - 0.1, 0.5)}
                out={out}
                rot={7}
                dx={-1}
                style={{ left: 10, top: 300 }}
            >
                <Prop name="diary" width={640} style={{ position: "relative" }} />
            </Drop>
            <Drop
                k={land(t, b + 0.45, 0.45)}
                out={out}
                rot={-9}
                dx={-1}
                style={{ left: 330, top: 540 }}
            >
                <Prop name="notes" width={330} style={{ position: "relative" }} />
            </Drop>
            <Card
                k={land(t, c - 0.08)}
                out={out}
                rot={-3}
                dx={-1}
                style={{ left: 0, top: 730, background: C.highlight }}
            >
                <CardHead icon="brain" label="Memory" />
                <div
                    style={{
                        fontFamily: FONT.heading,
                        fontWeight: 800,
                        fontSize: 52,
                        lineHeight: 1.05,
                        letterSpacing: -1.5,
                        color: C.brandInk,
                    }}
                >
                    Who was the owner again…?
                </div>
            </Card>
        </div>
    );
};

/* -------------------------------------------------- "Meet Ogently" */

const Reveal = ({ voice, fmt }: { voice: AdVoice; fmt: Fmt }) => {
    const t = useT();
    const { meet, every } = voice.cues;
    if (t < meet - 0.05 || t > every + 0.3) return null;
    const k = land(t, meet + 0.05, 0.5);
    const out = rise(t, every - 0.3, every + 0.2);
    const size = fmt === "4x5" ? 120 : 136;
    return (
        <Fill
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                paddingBottom: fmt === "9x16" ? 200 : 0,
            }}
        >
            <div
                style={{
                    padding: "44px 64px",
                    borderRadius: 40,
                    background: "rgba(250,248,243,0.82)",
                    boxShadow: "0 40px 90px -30px rgba(11,31,23,0.35)",
                    opacity: Math.min(1, k) * (1 - out),
                    transform: `scale(${(0.5 + 0.5 * k) * (1 - out * 0.4)}) translateY(${-out * 300}px)`,
                }}
            >
                <Wordmark size={size} />
            </div>
        </Fill>
    );
};

/* -------------------------------------------------- the ad */

export const MetaAd = ({ fmt, voice }: MetaAdProps) => {
    const t = useT();
    if (!voice) return <AbsoluteFill style={{ background: C.canvas }} />;
    const L = LAYOUT[fmt];
    const { meet, every, call, see, earn } = voice.cues;
    const endAt = voice.cues.try;
    const listing = wordAt(voice, "listing", every);
    const followUp = wordAt(voice, "follow-up", every);
    const waWord = wordAt(voice, "WhatsApp", call);
    const waTap = waWord + 0.3;
    const total = voice.end + END_HOLD;
    const night = t < meet;

    const shots: Shot[] = [
        {
            name: "contacts",
            from: every - 0.4,
            scroll: [
                [every, 0],
                [listing, 140],
            ],
        },
        {
            name: "my-listings",
            from: listing,
            scroll: [
                [listing, 0],
                [followUp + 0.2, 220],
            ],
        },
        { name: "tasks", from: followUp },
        // Targets scroll up near the top of the screen before the camera pushes in, so the
        // growing phone never climbs over the captions.
        {
            name: "contacts",
            from: call - 0.15,
            scroll: [
                [call - 0.1, 0],
                [call + 0.35, 330],
            ],
        },
        {
            name: "pipeline",
            from: see,
            scroll: [
                [see, 0],
                [earn, 90],
            ],
        },
        {
            name: "earnings",
            from: earn,
            scroll: [
                [earn, 0],
                [earn + 0.4, 250],
            ],
        },
    ];
    const taps: Tap[] = [{ at: waTap, x: 112, y: 600 }];
    const zooms: Zoom[] = [
        { from: call + 0.35, to: see - 0.15, k: 1.2, x: 195, y: 270 },
        { from: earn + 0.4, to: endAt + 0.3, k: 1.2, x: 195, y: 255 },
    ];

    const phoneIn = rise(t, every - 0.45, every + 0.1);
    const sfx: Cue[] = [
        { at: 0.03, src: "pop", volume: 0.45 },
        { at: wordAt(voice, "diary") - 0.1, src: "whoosh", volume: 0.3 },
        { at: wordAt(voice, "diary") + 0.15, src: "pop", volume: 0.35 },
        { at: wordAt(voice, "diary") + 0.6, src: "pop", volume: 0.3 },
        { at: wordAt(voice, "memory") - 0.05, src: "pop", volume: 0.5 },
        { at: meet - 0.12, src: "whoosh", volume: 0.6 },
        { at: meet + 0.02, src: "impact", volume: 0.45 },
        { at: every - 0.45, src: "whoosh", volume: 0.45 },
        { at: listing, src: "pop", volume: 0.2 },
        { at: followUp, src: "pop", volume: 0.2 },
        { at: waTap, src: "tap", volume: 0.7 },
        { at: waTap + 0.05, src: "pop", volume: 0.3 },
        { at: see, src: "pop", volume: 0.2 },
        { at: earn + 0.2, src: "ding", volume: 0.35 },
        { at: endAt - 0.15, src: "whoosh", volume: 0.5 },
        { at: endAt + 0.05, src: "impact", volume: 0.4 },
        { at: endAt + 2.1, src: "tap", volume: 0.7 },
        { at: endAt + 2.12, src: "ding", volume: 0.3 },
    ];

    return (
        <AbsoluteFill style={{ background: C.brandInk, overflow: "hidden" }}>
            {/* Night: the mess. Day: the app. */}
            <BgLayer name="night" fmt={fmt} from={0} to={meet - 0.1} />
            <Wash
                from={0}
                to={meet - 0.1}
                background="linear-gradient(180deg, rgba(5,12,8,0.82) 0%, rgba(5,12,8,0.35) 38%, rgba(5,12,8,0.2) 70%, rgba(5,12,8,0.5) 100%)"
            />
            <BgLayer name="day" fmt={fmt} from={meet - 0.1} to={endAt + 0.2} />
            <Wash
                from={meet - 0.1}
                to={endAt + 0.2}
                background="linear-gradient(180deg, rgba(250,248,243,0.94) 0%, rgba(250,248,243,0.7) 30%, rgba(250,248,243,0.35) 65%, rgba(227,242,234,0.55) 100%)"
            />

            <Person pose="stressed" from={0} to={meet - 0.15} place={L.stressed} />
            <Hook voice={voice} fmt={fmt} />

            {/* Voice as headline + captions: white on the night, ink on the day. */}
            <div style={{ position: "absolute", top: L.capTop, left: 60, right: 60 }}>
                {night ? (
                    <KineticCaption
                        words={voice.words}
                        lineStarts={voice.lineStarts}
                        from={0}
                        to={meet - 0.05}
                        fontSize={L.capSize}
                        color={C.canvas}
                        accentColor={C.highlight}
                        accent={["WhatsApp,", "diary…", "memory?"]}
                        style={{ textShadow: "0 4px 24px rgba(0,0,0,0.45)" }}
                    />
                ) : null}
                <KineticCaption
                    words={voice.words}
                    lineStarts={voice.lineStarts}
                    from={every - 0.05}
                    to={endAt - 0.05}
                    fontSize={L.capSize}
                    accent={["one", "tap.", "earn.", "phone."]}
                />
            </div>

            <Reveal voice={voice} fmt={fmt} />

            <Person pose="phone" from={every - 0.2} to={endAt - 0.1} place={L.relaxed} />

            {t > every - 0.5 && t < endAt + 0.5 ? (
                <div
                    style={{
                        position: "absolute",
                        left: L.phoneLeft,
                        top: L.phoneTop,
                        transform: `translateY(${(1 - phoneIn) * 900}px) rotate(${(1 - phoneIn) * 6}deg)`,
                        opacity: fall(t, endAt + 0.2, endAt + 0.45),
                    }}
                >
                    <AdPhone width={L.phoneW} shots={shots} taps={taps} zooms={zooms} />
                </div>
            ) : null}

            <EndCard
                from={endAt}
                fmt={fmt}
                copy={{
                    head: "Try it free\nfor 60 days",
                    hot: "free\nfor 60 days",
                    button: "Start free",
                    pointDown: true,
                }}
                bg={
                    <Img
                        src={bgSrc("end", fmt)}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                }
                person={
                    L.end ? (
                        <Person pose="pointing" from={endAt + 0.5} to={total + 1} place={L.end} />
                    ) : undefined
                }
            />

            <Soundtrack
                voice={voice.src}
                trim={voice.trim}
                total={total}
                endCardAt={endAt}
                voiceEnd={voice.end}
            />
            <Sfx cues={sfx} />
        </AbsoluteFill>
    );
};
