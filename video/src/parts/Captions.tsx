import { useCurrentFrame, interpolate } from "remotion";

import { voiceToScene, type Voice, type Word } from "../data";
import { useVertical } from "../layout";
import { C, FONT, FPS } from "../theme";

type Line = { words: (Word & { at: number; to: number })[]; from: number; to: number };

const MAX_CHARS = 52;

/** Groups words into caption lines: break after a sentence, or before the line grows too long. */
const toLines = (voice: Voice, maxChars = MAX_CHARS): Line[] => {
    const lines: Line[] = [];
    let cur: Line["words"] = [];
    let len = 0;
    const push = () => {
        if (!cur.length) return;
        lines.push({ words: cur, from: cur[0].at, to: cur[cur.length - 1].to });
        cur = [];
        len = 0;
    };
    for (const w of voice.words) {
        if (len && len + w.text.length + 1 > maxChars) push();
        cur.push({
            ...w,
            at: voiceToScene(voice.anchors, w.start),
            to: voiceToScene(voice.anchors, w.end),
        });
        len += w.text.length + 1;
        if (/[.?!…।]["”]?$/.test(w.text)) push();
    }
    push();
    return lines;
};

/** Spoken words in full ink, the rest of the line dimmed, so muted viewers can follow. */
export const Captions = ({ voice, until }: { voice: Voice; until?: number }) => {
    const t = useCurrentFrame() / FPS;
    const vertical = useVertical();
    if (until !== undefined && t > until) return null;
    const lines = toLines(voice, vertical ? 30 : MAX_CHARS);
    const idx = lines.findIndex((l, i) => {
        const next = lines[i + 1];
        const end = Math.min(l.to + 0.6, next ? next.from - 0.05 : Infinity);
        return t >= l.from - 0.1 && t < end;
    });
    if (idx < 0) return null;
    const line = lines[idx];
    const fadeIn = interpolate(t, [line.from - 0.1, line.from + 0.05], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
    });
    return (
        <div
            style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: vertical ? 470 : 70,
                display: "flex",
                justifyContent: "center",
                pointerEvents: "none",
            }}
        >
            <div
                style={{
                    maxWidth: vertical ? 880 : 1500,
                    padding: "14px 30px 16px",
                    borderRadius: 16,
                    background: "rgba(11, 31, 23, 0.86)",
                    color: C.canvas,
                    fontFamily: FONT.sans,
                    fontWeight: 500,
                    fontSize: vertical ? 50 : 40,
                    lineHeight: 1.3,
                    letterSpacing: -0.2,
                    textAlign: "center",
                    opacity: fadeIn,
                    boxShadow: "0 12px 40px rgba(11, 31, 23, 0.25)",
                }}
            >
                {line.words.map((w, i) => (
                    <span key={i} style={{ opacity: t >= w.at ? 1 : 0.5 }}>
                        {w.text}
                        {i < line.words.length - 1 ? " " : ""}
                    </span>
                ))}
            </div>
        </div>
    );
};
