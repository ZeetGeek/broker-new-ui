import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

import { useCopy } from "../copy";
import { cue, type SceneData } from "../data";
import { Captions } from "../parts/Captions";
import { Fragment, type FragmentKind } from "../parts/Fragments";
import { LockScreen, Notification, Phone } from "../parts/Phone";
import { useVertical } from "../layout";
import { FPS } from "../theme";

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** 9:41 PM to 7:58 AM: minutes since midnight, formatted as a 12-hour clock. */
const clock = (minutes: number) => {
    const m = Math.floor(minutes) % (24 * 60);
    const h24 = Math.floor(m / 60);
    const h = h24 % 12 === 0 ? 12 : h24 % 12;
    return { time: `${h}:${String(m % 60).padStart(2, "0")}`, meridiem: h24 < 12 ? "AM" : "PM" };
};

const slideIn = (t: number, at: number) =>
    interpolate(t, [at, at + 0.45], [0, 1], { ...clampOpts, easing: Easing.out(Easing.back(1.4)) });

/** Phone buzz: a few quick sideways shakes. */
const buzz = (t: number, at: number) => {
    const d = t - at;
    if (d < 0 || d > 0.5) return 0;
    return Math.sin(d * 70) * 7 * (1 - d / 0.5);
};

export const ColdOpen = ({ scene }: { scene: SceneData }) => {
    const t = useCurrentFrame() / FPS;
    const v = scene.voice;
    const copy = useCopy().cold;
    const vertical = useVertical();
    const base = vertical ? 1.42 : 1;
    const q = copy.cues;
    const buzzAt = cue(v, q.buzz) + 0.4;
    const sarahAt = cue(v, q.sender);
    const freezeAt = cue(v, q.freeze);
    const pieceAt = cue(v, q.pieced);
    const morningAt = cue(v, q.morning);
    const lostAt = cue(v, q.lost);

    // Blurred memory cuts while the questions pile up.
    const cuts: { at: number; kind: FragmentKind }[] = [
        { at: freezeAt + 0.9, kind: "texts" },
        { at: cue(v, q.question2), kind: "inbox" },
        { at: cue(v, q.question3), kind: "notebook" },
        { at: cue(v, q.texts), kind: "texts" },
        { at: cue(v, q.email), kind: "inbox" },
        { at: cue(v, q.notebook), kind: "notebook" },
    ];
    const cutsEnd = pieceAt - 0.3;
    const activeCut =
        t >= cuts[0].at && t < cutsEnd ? [...cuts].reverse().find((c) => t >= c.at) : undefined;

    const minutes = interpolate(t, [pieceAt + 0.4, morningAt], [copy.clockStart, 31 * 60 + 58], {
        ...clampOpts,
        easing: Easing.inOut(Easing.cubic),
    });
    const { time, meridiem } = clock(minutes);
    const dawn = interpolate(t, [pieceAt + 0.4, morningAt + 0.3], [0, 0.55], clampOpts);

    const phoneIn = interpolate(t, [0, 0.9], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.cubic),
    });
    // Lean in on the client's message, pull back while the night passes, lean in again for the loss.
    const zoom = interpolate(
        t,
        [sarahAt - 0.2, sarahAt + 1.2, pieceAt, pieceAt + 1.2, lostAt, lostAt + 1.4],
        [1, 1.18, 1.18, 1, 1, 1.22],
        { ...clampOpts, easing: Easing.inOut(Easing.cubic) },
    );
    const fadeOut = interpolate(
        t,
        [scene.durationInFrames / FPS - 0.8, scene.durationInFrames / FPS],
        [1, 0],
        clampOpts,
    );
    const showFirst = t < pieceAt + 0.2;
    const first = slideIn(t, buzzAt);
    const second = slideIn(t, lostAt + 0.2);

    return (
        <AbsoluteFill style={{ background: "#050806", opacity: fadeOut }}>
            <AbsoluteFill
                style={{
                    background: `radial-gradient(60% 70% at 50% 45%, rgba(27,122,90,${0.1 + dawn * 0.25}) 0%, rgba(5,8,6,0) 70%)`,
                }}
            />
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
                <div
                    style={{
                        opacity: phoneIn,
                        transform: `translate(${buzz(t, buzzAt) + buzz(t, lostAt + 0.2)}px, ${(1 - phoneIn) * 40 + (zoom - 1) * 260 + (vertical ? 110 : 0)}px) scale(${zoom * base})`,
                    }}
                >
                    <Phone>
                        <LockScreen
                            time={time}
                            meridiem={meridiem}
                            date={minutes >= 24 * 60 ? copy.dateMorning : copy.dateNight}
                            dawn={dawn}
                        >
                            {showFirst && first > 0 ? (
                                <div
                                    style={{
                                        opacity: first,
                                        transform: `translateY(${(1 - first) * -24}px) scale(${0.94 + 0.06 * first})`,
                                    }}
                                >
                                    <Notification
                                        title={copy.sender}
                                        time="now"
                                        body={copy.first}
                                    />
                                </div>
                            ) : null}
                            {second > 0 ? (
                                <div
                                    style={{
                                        opacity: second,
                                        transform: `translateY(${(1 - second) * -24}px) scale(${0.94 + 0.06 * second})`,
                                    }}
                                >
                                    <Notification
                                        title={copy.sender}
                                        time="now"
                                        body={copy.second}
                                    />
                                </div>
                            ) : null}
                        </LockScreen>
                    </Phone>
                </div>
            </AbsoluteFill>
            {activeCut ? <Fragment kind={activeCut.kind} age={t - activeCut.at} /> : null}
            <Captions voice={v} />
        </AbsoluteFill>
    );
};
