import { AbsoluteFill, Img } from "remotion";

import { Wordmark } from "../parts/Wordmark";
import { C, FONT } from "../theme";
import { BgLayer, Person, Wash, bgSrc, type Place } from "./art";
import {
    AdPhone,
    END_HOLD,
    EndCard,
    Fill,
    Icon,
    KineticCaption,
    LogoBug,
    Sfx,
    Soundtrack,
    fall,
    land,
    phoneHeight,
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
 * Google / YouTube ad (in-stream 16:9, Shorts 9:16). "Quick test, broker": three questions every
 * broker should answer in a second, a timer draining under each. "Had to think?" Then the real app
 * answers them on a phone, each question ticking off. Logo on screen from frame one (YouTube
 * viewers can skip at 5 s), lime "Start free" button at the end.
 */
export type GoogleAdProps = { fmt: Fmt; voice?: AdVoice };

const QUESTIONS = [
    { ask: "Where's the owner's number for that villa?", short: "Owner's number" },
    { ask: "Who needs a follow-up today?", short: "Follow-ups" },
    { ask: "And what have you earned so far?", short: "Earnings" },
];

/** Where Arjun stands: thinking through the quiz, with his phone during the answers, pointing at the CTA. */
const PLACES: Record<"wide" | "tall", { thinking: Place; phone: Place; end: Place }> = {
    wide: {
        thinking: { right: 40, top: 130, height: 1050 },
        phone: { left: 690, top: 330, height: 840, mirror: true },
        end: { left: 30, top: 190, height: 980 },
    },
    tall: {
        thinking: { left: 190, top: 1070, height: 1060 },
        phone: { left: -170, top: 1060, height: 1040, mirror: true },
        end: { right: -40, top: 1230, height: 1020, mirror: true },
    },
};

/* -------------------------------------------------- intro + quiz */

const Intro = ({ voice, wide }: { voice: AdVoice; wide: boolean }) => {
    const t = useT();
    const q1 = voice.cues.owner;
    if (t > q1 + 0.2) return null;
    const out = rise(t, q1 - 0.15, q1 + 0.15);
    const chip = land(t, 0.05);
    return (
        <Fill
            style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 40,
                padding: wide ? "0 760px 0 120px" : "0 80px",
                opacity: 1 - out,
                transform: `translateY(${-out * 80}px)`,
                paddingBottom: wide ? 0 : 260,
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 14,
                    padding: "14px 26px",
                    borderRadius: 14,
                    background: C.highlight,
                    color: C.brandInk,
                    fontFamily: FONT.sans,
                    fontWeight: 700,
                    fontSize: 38,
                    opacity: Math.min(1, chip),
                    transform: `scale(${chip}) rotate(-2deg)`,
                }}
            >
                <Icon name="clock" size={40} color={C.brandInk} stroke={2.4} />3 questions
            </div>
            <KineticCaption
                words={voice.words}
                lineStarts={voice.lineStarts}
                from={0}
                to={q1}
                fontSize={wide ? 150 : 128}
            />
        </Fill>
    );
};

/** The three questions: the current one big with a timer draining under it, earlier ones above. */
const Quiz = ({ voice, wide }: { voice: AdVoice; wide: boolean }) => {
    const t = useT();
    const { owner, followUp, earned, think } = voice.cues;
    const starts = [owner, followUp, earned];
    const withAt = voice.cues.with;
    if (t < owner - 0.2 || t > withAt + 0.3) return null;
    const cur = starts.reduce((n, s, i) => (t >= s - 0.1 ? i : n), 0);
    const thinking = rise(t, think - 0.1, think + 0.25);
    const gone = rise(t, withAt - 0.2, withAt + 0.2);
    const big = wide ? 96 : 86;
    const small = wide ? 40 : 38;
    return (
        <Fill
            style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                padding: wide ? "0 780px 0 150px" : "0 70px",
                paddingBottom: wide ? 0 : 280,
                opacity: 1 - gone,
            }}
        >
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    gap: 30,
                    width: "100%",
                    filter: `blur(${thinking * 8}px)`,
                    opacity: 1 - thinking * 0.82,
                    transform: `scale(${1 - thinking * 0.06})`,
                }}
            >
                {QUESTIONS.map((q, i) => {
                    const at = starts[i];
                    if (t < at - 0.12) return null;
                    const k = land(t, at - 0.12, 0.45);
                    const next = starts[i + 1];
                    const shrink = next !== undefined ? rise(t, next - 0.15, next + 0.2) : 0;
                    const fs = big - (big - small) * shrink;
                    const end = next ?? think;
                    const timer = 1 - rise(t, at, end - 0.05, (x) => x);
                    return (
                        <div
                            key={q.ask}
                            style={{
                                opacity: Math.min(1, k) * (1 - shrink * 0.55),
                                transform: `translateY(${(1 - Math.min(1, k)) * 60}px)`,
                            }}
                        >
                            <div
                                style={{
                                    display: "flex",
                                    alignItems: "baseline",
                                    gap: fs * 0.35,
                                    fontFamily: FONT.heading,
                                    fontWeight: 800,
                                    fontSize: fs,
                                    lineHeight: 1.06,
                                    letterSpacing: -fs * 0.028,
                                    color: C.ink,
                                }}
                            >
                                <span
                                    style={{
                                        flexShrink: 0,
                                        fontSize: fs * 0.5,
                                        color: C.brand,
                                        fontFamily: FONT.sans,
                                        fontWeight: 700,
                                        letterSpacing: 0,
                                        transform: `translateY(-${fs * 0.08}px)`,
                                    }}
                                >
                                    {i + 1}/3
                                </span>
                                <span>{q.ask}</span>
                            </div>
                            {i === cur && shrink === 0 ? (
                                <div
                                    style={{
                                        marginTop: 26,
                                        height: 12,
                                        borderRadius: 6,
                                        background: C.surfaceMuted,
                                        overflow: "hidden",
                                    }}
                                >
                                    <div
                                        style={{
                                            width: `${timer * 100}%`,
                                            height: "100%",
                                            borderRadius: 6,
                                            background: C.brand,
                                        }}
                                    />
                                </div>
                            ) : null}
                        </div>
                    );
                })}
            </div>
            {thinking > 0 ? (
                <Fill
                    style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        paddingBottom: wide ? 0 : 280,
                        paddingRight: wide ? 640 : 0,
                    }}
                >
                    <div
                        style={{
                            fontFamily: FONT.heading,
                            fontWeight: 800,
                            fontSize: wide ? 170 : 150,
                            letterSpacing: -5,
                            color: C.ink,
                            opacity: thinking,
                            transform: `scale(${0.8 + 0.2 * land(t, think - 0.1)}) rotate(${Math.sin(t * 20) * (1 - thinking) * 4 - 2}deg)`,
                            textAlign: "center",
                            lineHeight: 1,
                        }}
                    >
                        Had to{" "}
                        <span
                            style={{
                                background: C.highlight,
                                padding: "0 22px",
                                borderRadius: 20,
                                color: C.brandInk,
                            }}
                        >
                            think?
                        </span>
                    </div>
                </Fill>
            ) : null}
        </Fill>
    );
};

/* -------------------------------------------------- answers */

const Check = ({ on, size }: { on: number; size: number }) => (
    <div
        style={{
            width: size,
            height: size,
            borderRadius: "50%",
            flexShrink: 0,
            border: `${size * 0.08}px solid ${on > 0 ? C.brand : C.borderWarm}`,
            background: on > 0 ? C.brand : C.surface,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transform: `scale(${on > 0 ? 0.8 + 0.2 * on : 1})`,
        }}
    >
        {on > 0 ? <Icon name="check" size={size * 0.62} color={C.surface} stroke={3} /> : null}
    </div>
);

const Checklist = ({ ticks, from, wide }: { ticks: number[]; from: number; wide: boolean }) => {
    const t = useT();
    return (
        <div
            style={{
                display: "flex",
                flexDirection: wide ? "column" : "row",
                flexWrap: "wrap",
                justifyContent: "center",
                gap: wide ? 22 : 14,
            }}
        >
            {QUESTIONS.map((q, i) => {
                const k = land(t, from + 0.15 * i + 0.3);
                const on = ticks[i] !== undefined && t >= ticks[i] ? land(t, ticks[i], 0.35) : 0;
                return (
                    <div
                        key={q.short}
                        style={{
                            display: "flex",
                            alignItems: "center",
                            gap: wide ? 20 : 12,
                            padding: wide ? "18px 26px" : "12px 18px",
                            borderRadius: wide ? 18 : 14,
                            background: on > 0 ? C.brandSoft : C.surface,
                            border: `2px solid ${on > 0 ? "transparent" : C.borderWarm}`,
                            fontFamily: FONT.sans,
                            fontWeight: 600,
                            fontSize: wide ? 42 : 34,
                            color: on > 0 ? C.brandDeep : C.inkMuted,
                            opacity: Math.min(1, k),
                            transform: `translateX(${(1 - Math.min(1, k)) * -40}px)`,
                            minWidth: wide ? 560 : undefined,
                        }}
                    >
                        <Check on={on} size={wide ? 44 : 34} />
                        {q.short}
                    </div>
                );
            })}
        </div>
    );
};

/* -------------------------------------------------- the ad */

export const GoogleAd = ({ fmt, voice }: GoogleAdProps) => {
    const t = useT();
    if (!voice) return <AbsoluteFill style={{ background: C.canvas }} />;
    const wide = fmt === "16x9";
    const c = voice.cues;
    const withAt = c.with;
    const endAt = c.start;
    const total = voice.end + END_HOLD;
    const tapWord = wordAt(voice, "tap", withAt);
    const clients = wordAt(voice, "clients", c.your);
    const followUps = wordAt(voice, "follow-ups", c.your);
    const earnings = wordAt(voice, "earnings", c.your);
    const inApp = wordAt(voice, "in", earnings);

    const callTap = tapWord + 0.05;
    const taskTap = followUps + 0.35;
    const ticks = [callTap + 0.1, taskTap + 0.1, earnings + 0.4];

    const shots: Shot[] = [
        {
            name: "my-listings",
            from: withAt,
            scroll: [
                [withAt + 0.2, 1000],
                [tapWord - 0.9, 1330],
                ...(wide ? [] : [[tapWord - 0.35, 1520] as [number, number]]),
            ],
        },
        {
            name: "contacts",
            from: clients,
            scroll: [
                [clients, 0],
                [followUps, 100],
            ],
        },
        {
            name: "tasks",
            from: followUps,
            scroll: [
                [followUps, 0],
                [followUps + 0.3, 220],
            ],
        },
        {
            name: "earnings",
            from: earnings,
            scroll: [
                [earnings, 0],
                [earnings + 0.35, 270],
            ],
        },
    ];
    const taps: Tap[] = [
        { at: callTap, x: 269, y: 1933 },
        { at: taskTap, x: 46, y: 452 },
    ];
    // Targets sit near the top of the screen when the camera pushes in (vertical: the caption
    // and checklist are above the phone, so it may only grow a little upwards).
    const k = wide ? 1.2 : 1.2;
    const zooms: Zoom[] = [
        { from: tapWord - 0.3, to: c.your + 0.2, k: wide ? k : 1, x: 200, y: wide ? 603 : 413 },
        { from: followUps + 0.3, to: earnings - 0.1, k, x: 150, y: 232 },
        { from: earnings + 0.35, to: inApp + 0.5, k, x: 195, y: 235 },
    ];

    const phoneW = wide ? 450 : 600;
    const phoneIn = rise(t, withAt - 0.1, withAt + 0.5);
    const split = t >= withAt - 0.1 && t < endAt + 0.5;
    const splitIn = rise(t, withAt, withAt + 0.45);

    const ticksSfx: Cue[] = [];
    for (const [a, b] of [
        [c.owner, c.followUp],
        [c.followUp, c.earned],
        [c.earned, c.think],
    ] as const)
        for (let x = a + 0.5; x < b - 0.2; x += 0.5)
            ticksSfx.push({ at: x, src: "tap", volume: 0.12 });

    const sfx: Cue[] = [
        { at: 0.05, src: "pop", volume: 0.45 },
        { at: c.owner - 0.1, src: "pop", volume: 0.4 },
        { at: c.followUp - 0.1, src: "pop", volume: 0.4 },
        { at: c.earned - 0.1, src: "pop", volume: 0.4 },
        ...ticksSfx,
        { at: c.think - 0.12, src: "whoosh", volume: 0.5 },
        { at: withAt - 0.1, src: "whoosh", volume: 0.5 },
        { at: withAt + 0.05, src: "impact", volume: 0.4 },
        { at: callTap, src: "tap", volume: 0.7 },
        ...ticks.map((at) => ({ at, src: "ding", volume: 0.28 })),
        { at: taskTap, src: "tap", volume: 0.6 },
        { at: clients, src: "pop", volume: 0.18 },
        { at: endAt - 0.15, src: "whoosh", volume: 0.5 },
        { at: endAt + 0.05, src: "impact", volume: 0.4 },
        { at: endAt + 2.1, src: "tap", volume: 0.7 },
        { at: endAt + 2.12, src: "ding", volume: 0.3 },
    ];

    const capSize = wide ? 84 : 76;
    return (
        <AbsoluteFill style={{ background: C.canvas, overflow: "hidden" }}>
            <BgLayer name="day" fmt={fmt} from={0} to={endAt + 0.2} push={0.08} />
            <Wash
                from={0}
                to={endAt + 0.2}
                background={
                    wide
                        ? "linear-gradient(90deg, rgba(250,248,243,0.95) 0%, rgba(250,248,243,0.85) 45%, rgba(250,248,243,0.3) 75%, rgba(250,248,243,0.2) 100%)"
                        : "linear-gradient(180deg, rgba(250,248,243,0.95) 0%, rgba(250,248,243,0.85) 45%, rgba(250,248,243,0.35) 75%, rgba(227,242,234,0.5) 100%)"
                }
            />
            <Person
                pose="thinking"
                from={0}
                to={withAt - 0.15}
                place={PLACES[wide ? "wide" : "tall"].thinking}
            />
            <Person
                pose="phone"
                from={withAt}
                to={endAt - 0.1}
                place={PLACES[wide ? "wide" : "tall"].phone}
            />

            {/* Brand from the first frame: YouTube lets viewers skip at 5 s. */}
            <div style={{ opacity: fall(t, withAt - 0.3, withAt) }}>
                <LogoBug
                    size={wide ? 46 : 46}
                    style={
                        wide
                            ? { top: 56, left: 80 }
                            : {
                                  top: 280,
                                  left: 0,
                                  right: 0,
                                  display: "flex",
                                  justifyContent: "center",
                              }
                    }
                />
            </div>

            <Intro voice={voice} wide={wide} />
            <Quiz voice={voice} wide={wide} />

            {split ? (
                <>
                    <div
                        style={
                            wide
                                ? {
                                      position: "absolute",
                                      left: 120,
                                      top: 150,
                                      width: 700,
                                      opacity: splitIn,
                                  }
                                : {
                                      position: "absolute",
                                      left: 60,
                                      right: 60,
                                      top: 270,
                                      opacity: splitIn,
                                  }
                        }
                    >
                        <div
                            style={{
                                display: "flex",
                                justifyContent: wide ? "flex-start" : "center",
                                transform: `scale(${land(t, withAt + 0.05)})`,
                                transformOrigin: wide ? "left center" : "center",
                            }}
                        >
                            <Wordmark size={wide ? 60 : 56} />
                        </div>
                        <div style={{ height: wide ? 200 : 180, marginTop: wide ? 44 : 30 }}>
                            <KineticCaption
                                words={voice.words}
                                lineStarts={voice.lineStarts}
                                from={withAt - 0.05}
                                to={endAt - 0.05}
                                fontSize={capSize}
                                align={wide ? "left" : "center"}
                                accent={["Ogently,", "one", "tap", "away.", "phone."]}
                            />
                        </div>
                        <div style={{ marginTop: wide ? 50 : 26 }}>
                            <Checklist ticks={ticks} from={withAt} wide={wide} />
                        </div>
                    </div>
                    <div
                        style={{
                            position: "absolute",
                            left: wide ? 1290 : 420,
                            top: wide ? (1080 - phoneHeight(phoneW)) / 2 : 730,
                            transform: `translateY(${(1 - phoneIn) * 1000}px) rotate(${(1 - phoneIn) * 8}deg)`,
                            opacity: fall(t, endAt + 0.2, endAt + 0.45),
                        }}
                    >
                        <AdPhone width={phoneW} shots={shots} taps={taps} zooms={zooms} />
                    </div>
                </>
            ) : null}

            <EndCard
                from={endAt}
                fmt={fmt}
                copy={{
                    head: "Start your\n60-day free trial",
                    hot: "60-day free trial",
                    button: "Start free",
                }}
                bg={
                    <Img
                        src={bgSrc("end", fmt)}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                    />
                }
                person={
                    <Person
                        pose="pointing"
                        from={endAt + 0.5}
                        to={total + 1}
                        place={PLACES[wide ? "wide" : "tall"].end}
                    />
                }
                shiftX={wide ? 520 : 0}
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
