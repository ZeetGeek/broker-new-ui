import { useMemo } from "react";
import {
    AbsoluteFill,
    Easing,
    Freeze,
    OffthreadVideo,
    interpolate,
    staticFile,
    useCurrentFrame,
} from "remotion";

import { sceneToRecording, type Box, type RecEvent, type SceneData } from "../data";
import { Captions } from "../parts/Captions";
import { Notification } from "../parts/Phone";
import { C, FONT, FPS, WIDTH, HEIGHT } from "../theme";

/** Recording viewport in CSS px (capture/lib/config.ts). Events use these coordinates. */
const VW = 1440;
const VH = 810;
/** The recording sits in a card on the canvas, inset so the frame reads as an app window. */
const CARD_W = 1728;
const CARD_H = (CARD_W * VH) / VW;
const K = CARD_W / VW;

const MAX_ZOOM = 1.5;
const ZOOM_SECONDS = 0.8;

type Cam = { s: number; cx: number; cy: number };
const BASE: Cam = { s: 1, cx: VW / 2, cy: VH / 2 };

const easeInOut = Easing.bezier(0.45, 0, 0.2, 1);

const camFor = (box: Box): Cam => {
    let s = Math.min(VW / (box.width * 1.35), VH / (box.height * 1.35), MAX_ZOOM);
    if (s < 1.08) return BASE;
    s = Math.max(1, s);
    const hw = VW / 2 / s;
    const hh = VH / 2 / s;
    const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
    return {
        s,
        cx: clamp(box.x + box.width / 2, hw, VW - hw),
        cy: clamp(box.y + box.height / 2, hh, VH - hh),
    };
};

const mix = (a: Cam, b: Cam, k: number): Cam => ({
    s: a.s + (b.s - a.s) * k,
    cx: a.cx + (b.cx - a.cx) * k,
    cy: a.cy + (b.cy - a.cy) * k,
});

/** Camera keyframes from "focus" / "focus-end" marks. Each move starts from wherever the last one got to. */
const buildCamera = (events: RecEvent[]) => {
    const keys: { t: number; to: Cam }[] = [];
    for (const e of events) {
        if (e.type !== "mark") continue;
        if (e.name === "focus" && e.box) keys.push({ t: e.t, to: camFor(e.box) });
        if (e.name === "focus-end") keys.push({ t: e.t, to: BASE });
    }
    keys.sort((a, b) => a.t - b.t);
    const starts: Cam[] = [];
    let cur = BASE;
    keys.forEach((k, i) => {
        starts.push(cur);
        const next = keys[i + 1];
        const p = next ? Math.min(1, (next.t - k.t) / ZOOM_SECONDS) : 1;
        cur = mix(cur, k.to, easeInOut(p));
    });
    return (t: number): Cam => {
        let i = -1;
        for (let j = 0; j < keys.length; j++) if (keys[j].t <= t) i = j;
        if (i < 0) return BASE;
        const p = Math.min(1, (t - keys[i].t) / ZOOM_SECONDS);
        return mix(starts[i], keys[i].to, easeInOut(p));
    };
};

const moveEase = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

/**
 * Cursor path from move events. A move logs its start and end; between a pair the pointer eases like
 * the actor did. Across a jump cut (off-camera steps) it snaps at the cut instead of gliding.
 */
const buildCursor = (events: RecEvent[]) => {
    const moves = events.filter((e): e is Extract<RecEvent, { type: "move" }> => e.type === "move");
    const cuts = events.filter((e) => e.type === "cut").map((e) => e.t);
    return (t: number): { x: number; y: number } => {
        if (!moves.length) return { x: VW / 2, y: VH / 2 };
        if (t <= moves[0].t) return moves[0];
        for (let i = 0; i < moves.length - 1; i++) {
            const a = moves[i];
            const b = moves[i + 1];
            if (t >= b.t) continue;
            const cut = cuts.find((c) => c > a.t && c <= b.t);
            if (cut !== undefined) return t < cut ? a : b;
            if (b.t - a.t > 1.0) return a;
            return {
                x: a.x + (b.x - a.x) * moveEase((t - a.t) / (b.t - a.t)),
                y: a.y + (b.y - a.y) * moveEase((t - a.t) / (b.t - a.t)),
            };
        }
        return moves[moves.length - 1];
    };
};

const Pointer = ({ x, y, pressed }: { x: number; y: number; pressed: boolean }) => (
    <svg
        width={26}
        height={30}
        viewBox="0 0 26 30"
        style={{
            position: "absolute",
            left: x - 4,
            top: y - 2,
            transform: `scale(${pressed ? 0.86 : 1})`,
            transformOrigin: "4px 2px",
            filter: "drop-shadow(0 2px 3px rgba(11,31,23,0.35))",
        }}
    >
        <path
            d="M4 2 L4 24 L9.5 18.6 L13.4 27.4 L17.2 25.8 L13.4 17.2 L21 17.2 Z"
            fill={C.ink}
            stroke={C.surface}
            strokeWidth={2}
            strokeLinejoin="round"
        />
    </svg>
);

const Ripple = ({ x, y, age }: { x: number; y: number; age: number }) => {
    const k = age / 0.5;
    if (k < 0 || k > 1) return null;
    const r = 10 + 30 * Easing.out(Easing.cubic)(k);
    return (
        <div
            style={{
                position: "absolute",
                left: x - r,
                top: y - r,
                width: r * 2,
                height: r * 2,
                borderRadius: "50%",
                border: `3px solid ${C.brand}`,
                background: "rgba(27, 122, 90, 0.14)",
                opacity: 1 - k,
            }}
        />
    );
};

/** Optional story overlay on a screen scene (scene 7: Sarah's reply). */
export type Overlay = { from: number; title: string; body: string };

/** Stand-in for a screen scene that has no recording yet, so the narration can be previewed. */
const PendingRecording = ({ scene }: { scene: SceneData }) => (
    <AbsoluteFill
        style={{ background: C.surfaceMuted, alignItems: "center", justifyContent: "center" }}
    >
        <div
            style={{
                width: 1728,
                height: 972,
                borderRadius: 20,
                border: `2px dashed ${C.borderWarm}`,
                background: C.canvas,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 16,
                fontFamily: FONT.sans,
                color: C.inkMuted,
            }}
        >
            <div
                style={{
                    fontSize: 30,
                    fontWeight: 600,
                    letterSpacing: 2,
                    textTransform: "uppercase",
                }}
            >
                Scene {scene.number}
            </div>
            <div style={{ fontSize: 44, fontWeight: 600, color: C.ink }}>
                App recording goes here
            </div>
        </div>
        <Captions voice={scene.voice} />
    </AbsoluteFill>
);

export const ScreenScene = ({ scene, overlay }: { scene: SceneData; overlay?: Overlay }) =>
    scene.recording ? (
        <RecordedScene scene={scene} overlay={overlay} />
    ) : (
        <PendingRecording scene={scene} />
    );

const RecordedScene = ({ scene, overlay }: { scene: SceneData; overlay?: Overlay }) => {
    const frame = useCurrentFrame();
    /** Scene time: voice, captions and overlays. */
    const st = frame / FPS;
    const rec = scene.recording!;
    /** Recording time: the video frame, cursor, clicks and zoom all follow it. */
    const t = rec.video ? sceneToRecording(rec.video, st) : st;
    const lastFrame = Math.floor(rec.duration * FPS) - 2;
    const camera = useMemo(() => buildCamera(rec.events), [rec.events]);
    const cursor = useMemo(() => buildCursor(rec.events), [rec.events]);
    const clicks = useMemo(
        () =>
            rec.events.filter((e): e is Extract<RecEvent, { type: "click" }> => e.type === "click"),
        [rec.events],
    );
    const cam = camera(t);
    const pos = cursor(t);
    const pressed = clicks.some((c) => t >= c.t - 0.2 && t < c.t + 0.02);
    const tx = CARD_W / 2 - cam.cx * K * cam.s;
    const ty = CARD_H / 2 - cam.cy * K * cam.s;
    const left = (WIDTH - CARD_W) / 2;
    const top = (HEIGHT - CARD_H) / 2;

    return (
        <AbsoluteFill style={{ background: C.surfaceMuted }}>
            <div
                style={{
                    position: "absolute",
                    left,
                    top,
                    width: CARD_W,
                    height: CARD_H,
                    borderRadius: 20,
                    overflow: "hidden",
                    background: C.canvas,
                    border: `1px solid ${C.borderWarm}`,
                    boxShadow:
                        "0 30px 80px -20px rgba(11,31,23,0.28), 0 8px 24px rgba(11,31,23,0.08)",
                }}
            >
                <div
                    style={{
                        position: "absolute",
                        left: 0,
                        top: 0,
                        width: CARD_W,
                        height: CARD_H,
                        transformOrigin: "0 0",
                        transform: `translate(${tx}px, ${ty}px) scale(${cam.s})`,
                    }}
                >
                    {/* The recording follows the voice: show the mapped frame (held past the end). */}
                    <Freeze frame={Math.max(0, Math.min(Math.round(t * FPS), lastFrame))}>
                        <OffthreadVideo
                            src={staticFile(rec.src)}
                            muted
                            style={{ width: CARD_W, height: CARD_H }}
                        />
                    </Freeze>
                    <div
                        style={{
                            position: "absolute",
                            left: 0,
                            top: 0,
                            width: VW,
                            height: VH,
                            transform: `scale(${K})`,
                            transformOrigin: "0 0",
                        }}
                    >
                        {clicks.map((c, i) => (
                            <Ripple key={i} x={c.x} y={c.y} age={t - c.t} />
                        ))}
                        <Pointer x={pos.x} y={pos.y} pressed={pressed} />
                    </div>
                </div>
            </div>
            {overlay ? <ReplyOverlay overlay={overlay} t={st} /> : null}
            <Captions voice={scene.voice} />
        </AbsoluteFill>
    );
};

const ReplyOverlay = ({ overlay, t }: { overlay: Overlay; t: number }) => {
    const k = interpolate(t, [overlay.from, overlay.from + 0.5], [0, 1], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
        easing: Easing.out(Easing.cubic),
    });
    if (k <= 0) return null;
    return (
        <div
            style={{
                position: "absolute",
                right: 130,
                top: 90,
                width: 520,
                opacity: k,
                transform: `translateY(${(1 - k) * -30}px) scale(${0.96 + 0.04 * k})`,
            }}
        >
            <Notification title={overlay.title} body={overlay.body} time="now" light />
        </div>
    );
};
