import type { CSSProperties } from "react";
import { Easing, interpolate } from "remotion";

import { voiceToScene, type Voice } from "../data";

/** Words spoken between two scene times, each rising in as the voice says it. */
export const WordReveal = ({
    voice,
    from,
    to,
    t,
    style,
    emphasis = [],
    emphasisColor,
}: {
    voice: Voice;
    from: number;
    to: number;
    t: number;
    style?: CSSProperties;
    emphasis?: string[];
    emphasisColor?: string;
}) => {
    const words = voice.words
        .map((w) => ({ ...w, at: voiceToScene(voice.anchors, w.start) }))
        .filter((w) => w.at >= from - 0.01 && w.at < to);
    return (
        <div
            style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "center",
                columnGap: "0.26em",
                ...style,
            }}
        >
            {words.map((w, i) => {
                const k = interpolate(t, [w.at - 0.08, w.at + 0.22], [0, 1], {
                    extrapolateLeft: "clamp",
                    extrapolateRight: "clamp",
                    easing: Easing.out(Easing.cubic),
                });
                const plainOf = (x: string) => x.replace(/[^\p{L}\p{M}']/gu, "").toLowerCase();
                const hit = emphasis.map(plainOf).includes(plainOf(w.text));
                return (
                    <span
                        key={i}
                        style={{
                            display: "inline-block",
                            opacity: k,
                            transform: `translateY(${(1 - k) * 18}px)`,
                            color: hit ? emphasisColor : undefined,
                        }}
                    >
                        {w.text}
                    </span>
                );
            })}
        </div>
    );
};
