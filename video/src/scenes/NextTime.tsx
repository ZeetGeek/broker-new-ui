import { AbsoluteFill, Easing, Img, interpolate, staticFile, useCurrentFrame } from "remotion";

import { useCopy } from "../copy";
import { cue, type SceneData } from "../data";
import { Captions } from "../parts/Captions";
import { LockScreen, Notification, Phone } from "../parts/Phone";
import { Wordmark } from "../parts/Wordmark";
import { C, FONT, FPS } from "../theme";

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) =>
    interpolate(t, [a, b], [0, 1], { ...clampOpts, easing: Easing.out(Easing.cubic) });

const Laptop = ({ src }: { src: string }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
        <div
            style={{
                padding: 18,
                borderRadius: "28px 28px 10px 10px",
                background: "#0a0d0b",
                boxShadow: "0 40px 90px -30px rgba(11,31,23,0.5)",
            }}
        >
            <Img
                src={staticFile(src)}
                style={{ width: 1120, height: 630, borderRadius: 8, display: "block" }}
            />
        </div>
        <div
            style={{
                width: 1300,
                height: 26,
                borderRadius: "0 0 22px 22px",
                background: "linear-gradient(180deg, #d9d4c8 0%, #b9b3a5 100%)",
            }}
        />
    </div>
);

export const NextTime = ({ scene }: { scene: SceneData }) => {
    const t = useCurrentFrame() / FPS;
    const v = scene.voice;
    const end = scene.durationInFrames / FPS;
    const copy = useCopy().next;
    const buzzAt = cue(v, copy.cues.opening) + 1.4;
    const answerAt = cue(v, copy.cues.answer);
    const allAt = cue(v, copy.cues.everything);
    const phoneAt = cue(v, copy.cues.phone);
    const tryAt = cue(v, copy.cues.tryIt);

    const night = t < allAt - 0.2;
    const toDay = interpolate(t, [allAt - 0.5, allAt + 0.1], [0, 1], clampOpts);
    const ping = interpolate(t, [buzzAt, buzzAt + 0.45], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.back(1.4)),
    });
    const reply = interpolate(t, [answerAt + 0.3, answerAt + 0.75], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.back(1.4)),
    });
    const laptop = ease(t, allAt, allAt + 0.8);
    const phone = ease(t, phoneAt - 0.2, phoneAt + 0.6);
    // Devices clear out first, then the end card rises on an empty canvas.
    const devicesOut = interpolate(t, [tryAt - 0.5, tryAt - 0.1], [0, 1], clampOpts);
    const card = ease(t, tryAt - 0.05, tryAt + 0.6);
    const fadeOut = interpolate(t, [end - 0.6, end], [1, 0], clampOpts);

    return (
        <AbsoluteFill style={{ background: C.canvas, opacity: fadeOut }}>
            {toDay < 1 ? (
                <AbsoluteFill
                    style={{
                        background: "#050806",
                        opacity: 1 - toDay,
                        alignItems: "center",
                        justifyContent: "center",
                    }}
                >
                    {night || toDay < 1 ? (
                        <Phone>
                            <LockScreen time={copy.clock} meridiem="PM" date={copy.date}>
                                {ping > 0 ? (
                                    <div
                                        style={{
                                            opacity: ping,
                                            transform: `translateY(${(1 - ping) * -24}px)`,
                                        }}
                                    >
                                        <Notification
                                            title={copy.sender}
                                            time="now"
                                            body={copy.message}
                                        />
                                    </div>
                                ) : null}
                                {reply > 0 ? (
                                    <div
                                        style={{
                                            opacity: reply,
                                            transform: `translateY(${(1 - reply) * -24}px)`,
                                        }}
                                    >
                                        <Notification
                                            title={copy.replySender}
                                            time="now"
                                            body={copy.reply}
                                        />
                                    </div>
                                ) : null}
                            </LockScreen>
                        </Phone>
                    ) : null}
                </AbsoluteFill>
            ) : null}
            {toDay > 0 && devicesOut < 1 ? (
                <AbsoluteFill style={{ opacity: toDay * (1 - devicesOut) }}>
                    <div
                        style={{
                            position: "absolute",
                            left: 150,
                            top: 150,
                            opacity: laptop,
                            transform: `translateY(${(1 - laptop) * 50}px) scale(${0.96 + 0.04 * laptop})`,
                        }}
                    >
                        <Laptop src={copy.desktopStill} />
                    </div>
                    <div
                        style={{
                            position: "absolute",
                            right: 190,
                            top: 110,
                            opacity: phone,
                            transform: `translateY(${(1 - phone) * 80}px) scale(0.86)`,
                            transformOrigin: "top right",
                        }}
                    >
                        <Phone style={{ boxShadow: "0 50px 100px -30px rgba(11,31,23,0.55)" }}>
                            <Img
                                src={staticFile(copy.mobileStill)}
                                style={{ width: "100%", height: "100%", objectFit: "cover" }}
                            />
                        </Phone>
                    </div>
                </AbsoluteFill>
            ) : null}
            {card > 0 ? (
                <AbsoluteFill
                    style={{ alignItems: "center", justifyContent: "center", opacity: card }}
                >
                    <div
                        style={{
                            transform: `translateY(${(1 - card) * 30}px)`,
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: 44,
                        }}
                    >
                        <Wordmark size={130} />
                        <div
                            style={{
                                fontFamily: FONT.heading,
                                fontWeight: 700,
                                fontSize: 64,
                                letterSpacing: -1.5,
                                color: C.ink,
                            }}
                        >
                            {copy.headline}
                        </div>
                        <div
                            style={{
                                padding: "14px 28px",
                                borderRadius: 14,
                                background: C.brandSoft,
                                color: C.brandDeep,
                                fontFamily: FONT.sans,
                                fontWeight: 600,
                                fontSize: 34,
                            }}
                        >
                            {copy.chip}
                        </div>
                    </div>
                </AbsoluteFill>
            ) : null}
            <Captions voice={v} until={tryAt - 0.2} />
        </AbsoluteFill>
    );
};
