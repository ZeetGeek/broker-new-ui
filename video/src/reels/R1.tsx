import {
    AbsoluteFill,
    Audio,
    Easing,
    Img,
    Sequence,
    interpolate,
    staticFile,
    useCurrentFrame,
} from "remotion";

import { COPY, CopyContext } from "../copy";
import { cue, voiceToScene, type Lang, type SceneData } from "../data";
import { LayoutContext } from "../layout";
import { Phone } from "../parts/Phone";
import { Wordmark } from "../parts/Wordmark";
import { ColdOpen } from "../scenes/ColdOpen";
import { Turn } from "../scenes/Turn";
import { C, CROSSFADE, FONT, FPS } from "../theme";

/** Placeholder until the real social handle is decided. */
export const HANDLE = "@ogently";

/** Reel 1 text that the walkthrough doesn't have. */
const R1_COPY: Record<Lang, { hook: string; onePlace: string; endLine: string; chip: string }> = {
    en: {
        hook: "9:41 PM. A buyer texts.",
        onePlace: "One place. On your phone.",
        endLine: "Try Ogently free for 60 days",
        chip: "No credit card needed",
    },
    hi: {
        hook: "रात 9:45. क्लाइंट का मैसेज.",
        onePlace: "सब कुछ एक जगह। फ़ोन पे।",
        endLine: "ओजेंटली 60 दिन फ़्री आज़माइए",
        chip: "कोई क्रेडिट कार्ड नहीं",
    },
};

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Outro timing (seconds): phone with the dashboard, then the end card with the last voice line. */
const PHONE_FOR = 3.2;
const VOICE_AT = PHONE_FOR + 0.35;
const END_HOLD = 1.6;

export type R1Props = {
    lang: Lang;
    scenes: SceneData[];
    narration?: string;
    /** Frames of scenes 1–2 (the story). */
    storyFrames?: number;
    storyVoiceEnd?: number;
    /** Where "Try Ogently free for sixty days" sits in the narration (frames), and how long it runs. */
    tryFrom?: number;
    tryFrames?: number;
};

/** Frame counts the reel needs, worked out from the walkthrough timeline. */
export const r1Timing = (scenes: SceneData[], tryCue: string) => {
    const [s1, s2] = scenes;
    const s10 = scenes.find((s) => s.kind === "next");
    if (!s1 || !s2 || !s10) throw new Error("Reel 1 needs scenes 1, 2 and 10");
    const storyFrames = s2.start + s2.durationInFrames;
    const v = s10.voice;
    const tryAt = cue(v, tryCue);
    const lastWord = v.words[v.words.length - 1];
    const tryEnd = voiceToScene(v.anchors, lastWord.end);
    // The narration runs straight into scene 3's first line; stop just before it.
    const s3 = scenes[2];
    return {
        storyFrames,
        storyVoiceEnd: Math.min(storyFrames, s3 ? s3.start + 6 : storyFrames),
        tryFrom: s10.start + Math.round(tryAt * FPS) - 3,
        tryFrames: Math.round((tryEnd - tryAt) * FPS) + 8,
    };
};

export const r1Frames = (p: { storyFrames: number; tryFrames: number }) =>
    p.storyFrames + Math.round(VOICE_AT * FPS) + p.tryFrames + Math.round(END_HOLD * FPS);

const Hook = ({ text }: { text: string }) => {
    const t = useCurrentFrame() / FPS;
    const k = interpolate(t, [0.15, 0.6], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
    });
    const out = interpolate(t, [3.0, 3.5], [1, 0], clampOpts);
    if (out <= 0) return null;
    return (
        <div
            style={{
                position: "absolute",
                top: 250,
                left: 60,
                right: 160,
                display: "flex",
                justifyContent: "center",
                opacity: k * out,
                transform: `translateY(${(1 - k) * -20}px)`,
            }}
        >
            <div
                style={{
                    padding: "20px 34px",
                    borderRadius: 20,
                    background: C.highlight,
                    color: C.brandInk,
                    fontFamily: FONT.heading,
                    fontWeight: 800,
                    fontSize: 60,
                    letterSpacing: -1.5,
                    lineHeight: 1.1,
                    textAlign: "center",
                }}
            >
                {text}
            </div>
        </div>
    );
};

const Outro = ({ lang }: { lang: Lang }) => {
    const t = useCurrentFrame() / FPS;
    const copy = R1_COPY[lang];
    const still = COPY[lang].next.mobileStill.replace("pipeline-mobile", "dashboard-mobile");
    const phoneIn = interpolate(t, [0, 0.7], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
    });
    const push = interpolate(t, [0.6, PHONE_FOR], [1, 1.06], clampOpts);
    const phoneOut = interpolate(t, [PHONE_FOR - 0.35, PHONE_FOR], [1, 0], clampOpts);
    const end = interpolate(t, [PHONE_FOR - 0.2, PHONE_FOR + 0.4], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
    });
    const line = interpolate(t, [VOICE_AT - 0.1, VOICE_AT + 0.35], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
    });
    return (
        <AbsoluteFill style={{ background: C.canvas }}>
            {phoneOut > 0 ? (
                <AbsoluteFill style={{ alignItems: "center", opacity: phoneOut }}>
                    <div
                        style={{
                            position: "absolute",
                            top: 280,
                            fontFamily: FONT.heading,
                            fontWeight: 700,
                            fontSize: 72,
                            letterSpacing: -2,
                            color: C.ink,
                            textAlign: "center",
                            opacity: interpolate(t, [0.3, 0.8], [0, 1], clampOpts),
                        }}
                    >
                        {copy.onePlace}
                    </div>
                    <div
                        style={{
                            position: "absolute",
                            top: 460,
                            transform: `translateY(${(1 - phoneIn) * 120}px) scale(1.2)`,
                            transformOrigin: "top center",
                            opacity: phoneIn,
                        }}
                    >
                        <Phone>
                            <div style={{ background: C.canvas, width: "100%", height: "100%" }}>
                                <Img
                                    src={staticFile(still)}
                                    style={{
                                        width: "100%",
                                        height: "100%",
                                        objectFit: "cover",
                                        objectPosition: "top",
                                        transform: `scale(${push})`,
                                        transformOrigin: "top center",
                                    }}
                                />
                            </div>
                        </Phone>
                    </div>
                </AbsoluteFill>
            ) : null}
            {end > 0 ? (
                <AbsoluteFill
                    style={{
                        alignItems: "center",
                        justifyContent: "center",
                        gap: 56,
                        opacity: end,
                        paddingBottom: 160,
                    }}
                >
                    <div style={{ transform: `scale(${0.9 + 0.1 * end})` }}>
                        <Wordmark size={120} />
                    </div>
                    <div
                        style={{
                            maxWidth: 940,
                            fontFamily: FONT.heading,
                            fontWeight: 700,
                            fontSize: 64,
                            lineHeight: 1.12,
                            letterSpacing: -2,
                            color: C.ink,
                            textAlign: "center",
                            opacity: line,
                            transform: `translateY(${(1 - line) * 18}px)`,
                        }}
                    >
                        {copy.endLine}
                    </div>
                    <div
                        style={{
                            padding: "18px 34px",
                            borderRadius: 16,
                            background: C.brandSoft,
                            color: C.brandDeep,
                            fontFamily: FONT.sans,
                            fontWeight: 600,
                            fontSize: 42,
                        }}
                    >
                        {copy.chip}
                    </div>
                    <div
                        style={{
                            fontFamily: FONT.sans,
                            fontWeight: 600,
                            fontSize: 44,
                            color: C.inkMuted,
                        }}
                    >
                        {HANDLE}
                    </div>
                </AbsoluteFill>
            ) : null}
        </AbsoluteFill>
    );
};

const FadeIn = ({ children }: { children: React.ReactNode }) => {
    const frame = useCurrentFrame();
    const opacity = interpolate(frame, [0, CROSSFADE], [0, 1], { extrapolateRight: "clamp" });
    return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

export const R1 = ({
    lang,
    scenes,
    narration,
    storyFrames,
    storyVoiceEnd,
    tryFrom,
    tryFrames,
}: R1Props) => {
    const copy = COPY[lang];
    const [s1, s2] = scenes;
    if (!s1 || !s2 || !storyFrames || tryFrom === undefined || !tryFrames || !narration)
        return <AbsoluteFill style={{ background: C.ink }} />;
    const outroFrames = Math.round(VOICE_AT * FPS) + tryFrames + Math.round(END_HOLD * FPS);
    return (
        <LayoutContext.Provider value={{ vertical: true }}>
            <CopyContext.Provider value={copy}>
                <AbsoluteFill style={{ background: C.ink }}>
                    <Sequence from={s1.start} durationInFrames={s1.durationInFrames} name="1. cold">
                        <ColdOpen scene={s1} />
                        <Hook text={R1_COPY[lang].hook} />
                    </Sequence>
                    <Sequence from={s2.start} durationInFrames={s2.durationInFrames} name="2. turn">
                        <FadeIn>
                            <Turn scene={s2} />
                        </FadeIn>
                    </Sequence>
                    <Sequence from={storyFrames} durationInFrames={outroFrames} name="outro">
                        <FadeIn>
                            <Outro lang={lang} />
                        </FadeIn>
                    </Sequence>
                    <Sequence from={0} durationInFrames={storyFrames} name="voice: story">
                        <Audio src={staticFile(narration)} endAt={storyVoiceEnd ?? storyFrames} />
                    </Sequence>
                    <Sequence
                        from={storyFrames + Math.round(VOICE_AT * FPS)}
                        durationInFrames={tryFrames}
                        name="voice: try"
                    >
                        <Audio
                            src={staticFile(narration)}
                            startFrom={tryFrom}
                            endAt={tryFrom + tryFrames}
                        />
                    </Sequence>
                </AbsoluteFill>
            </CopyContext.Provider>
        </LayoutContext.Provider>
    );
};
