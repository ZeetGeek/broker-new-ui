import { AbsoluteFill, Easing, interpolate, useCurrentFrame } from "remotion";

import { useCopy } from "../copy";
import { cue, type SceneData } from "../data";
import { WordReveal } from "../parts/WordReveal";
import { Wordmark } from "../parts/Wordmark";
import { useVertical } from "../layout";
import { C, FONT, FPS } from "../theme";

const clampOpts = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** The ten places a broker's business lives today. Positions are % of the frame. */
const PLACES: { label: string; x: number; y: number; r: number }[] = [
    { label: "Texts", x: 12, y: 18, r: -6 },
    { label: "Email", x: 82, y: 14, r: 5 },
    { label: "Notebook", x: 6, y: 52, r: 4 },
    { label: "Sticky notes", x: 88, y: 48, r: -4 },
    { label: "Spreadsheet", x: 16, y: 84, r: 3 },
    { label: "Call log", x: 78, y: 84, r: -5 },
    { label: "Calendar", x: 36, y: 10, r: 2 },
    { label: "Photos", x: 62, y: 90, r: 6 },
    { label: "Group chats", x: 60, y: 9, r: -3 },
    { label: "Memory", x: 36, y: 90, r: -2 },
];

/** 9:16 reel: the same ten places, kept in bands above and below the text. */
const VERTICAL_PLACES: { x: number; y: number }[] = [
    { x: 24, y: 11 },
    { x: 74, y: 11 },
    { x: 26, y: 77 },
    { x: 74, y: 25 },
    { x: 24, y: 90 },
    { x: 74, y: 77 },
    { x: 50, y: 18 },
    { x: 50, y: 84 },
    { x: 24, y: 25 },
    { x: 74, y: 90 },
];

export const Turn = ({ scene }: { scene: SceneData }) => {
    const t = useCurrentFrame() / FPS;
    const v = scene.voice;
    const copy = useCopy().turn;
    const vertical = useVertical();
    const slipAt = cue(v, copy.cues.slipped);
    const tenAt = cue(v, copy.cues.ten);
    const oneAt = cue(v, copy.cues.one);
    const logoAt = cue(v, copy.cues.logo);
    const goodAt = cue(v, copy.cues.good);

    const toCanvas = interpolate(t, [0, 1.0], [0, 1], clampOpts);
    const a = interpolate(t, [slipAt - 0.5, slipAt - 0.1], [1, 0], clampOpts);
    const b = interpolate(t, [oneAt - 0.4, oneAt - 0.05], [1, 0], clampOpts);
    const c = interpolate(t, [logoAt - 0.45, logoAt - 0.1], [1, 0], clampOpts);
    const gather = interpolate(t, [oneAt + 0.2, oneAt + 1.3], [0, 1], {
        ...clampOpts,
        easing: Easing.inOut(Easing.cubic),
    });
    const logo = interpolate(t, [logoAt - 0.1, logoAt + 0.6], [0, 1], {
        ...clampOpts,
        easing: Easing.out(Easing.back(1.6)),
    });

    const text = {
        fontFamily: FONT.heading,
        fontWeight: 700,
        fontSize: vertical ? 82 : 84,
        lineHeight: 1.12,
        letterSpacing: -2,
        color: C.ink,
        maxWidth: vertical ? 900 : 1400,
        padding: vertical ? "0 40px" : 0,
    } as const;

    return (
        <AbsoluteFill style={{ background: C.canvas }}>
            <AbsoluteFill style={{ background: "#050806", opacity: 1 - toCanvas }} />
            {PLACES.map((p, i) => {
                const label = copy.places[i] ?? p.label;
                const k = interpolate(t, [tenAt + i * 0.09, tenAt + i * 0.09 + 0.35], [0, 1], {
                    ...clampOpts,
                    easing: Easing.out(Easing.back(1.5)),
                });
                if (k <= 0) return null;
                const px = vertical ? VERTICAL_PLACES[i].x : p.x;
                const x = px + (50 - px) * gather;
                const py = vertical ? VERTICAL_PLACES[i].y : p.y;
                const y = py + (50 - py) * gather;
                return (
                    <div
                        key={label}
                        style={{
                            position: "absolute",
                            left: `${x}%`,
                            top: `${y}%`,
                            transform: `translate(-50%, -50%) rotate(${p.r * (1 - gather)}deg) scale(${k * (1 - gather * 0.7)})`,
                            opacity: 1 - gather,
                            padding: "18px 28px",
                            borderRadius: 16,
                            background: C.surface,
                            border: `2px solid ${C.borderWarm}`,
                            boxShadow: "0 14px 30px -10px rgba(11,31,23,0.2)",
                            fontFamily: FONT.sans,
                            fontWeight: 600,
                            fontSize: 34,
                            color: C.inkMuted,
                            whiteSpace: "nowrap",
                        }}
                    >
                        {label}
                    </div>
                );
            })}
            <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: a }}>
                <WordReveal
                    voice={v}
                    from={0}
                    to={goodAt}
                    t={t}
                    style={{ ...text, color: C.inkMuted }}
                />
                <WordReveal
                    voice={v}
                    from={goodAt}
                    to={slipAt}
                    t={t}
                    style={{ ...text, marginTop: 24 }}
                    emphasis={copy.emphasis.good}
                    emphasisColor={C.brand}
                />
            </AbsoluteFill>
            <AbsoluteFill
                style={{
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: b * (slipAt <= t ? 1 : 0),
                }}
            >
                <WordReveal
                    voice={v}
                    from={slipAt}
                    to={oneAt}
                    t={t}
                    style={{ ...text, maxWidth: vertical ? 900 : 1200 }}
                    emphasis={copy.emphasis.ten}
                    emphasisColor={C.brand}
                />
            </AbsoluteFill>
            <AbsoluteFill
                style={{
                    alignItems: "center",
                    justifyContent: "center",
                    opacity: c * (oneAt <= t ? 1 : 0),
                }}
            >
                <WordReveal
                    voice={v}
                    from={oneAt}
                    to={logoAt}
                    t={t}
                    style={text}
                    emphasis={copy.emphasis.one}
                    emphasisColor={C.brand}
                />
            </AbsoluteFill>
            {logo > 0 ? (
                <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
                    <div
                        style={{
                            opacity: Math.min(1, logo * 1.5),
                            transform: `scale(${0.8 + 0.2 * logo})`,
                        }}
                    >
                        <Wordmark size={150} />
                    </div>
                </AbsoluteFill>
            ) : null}
        </AbsoluteFill>
    );
};
