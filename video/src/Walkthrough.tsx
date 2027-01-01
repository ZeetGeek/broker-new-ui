import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from "remotion";

import { COPY, CopyContext, type Copy } from "./copy";
import { cue, type SceneData, type WalkthroughProps } from "./data";
import { ColdOpen } from "./scenes/ColdOpen";
import { NextTime } from "./scenes/NextTime";
import { ScreenScene, type Overlay } from "./scenes/ScreenScene";
import { Turn } from "./scenes/Turn";
import { C, CROSSFADE } from "./theme";

/** Story beats laid over a screen recording. Scene 7: Sarah's reply lands on the payoff line. */
const overlayFor = (scene: SceneData, copy: Copy): Overlay | undefined => {
    if (scene.number !== 7) return undefined;
    return {
        from: cue(scene.voice, copy.overlay.cue) + 0.2,
        title: copy.overlay.sender,
        body: copy.overlay.body,
    };
};

const FadeIn = ({ children, first }: { children: React.ReactNode; first: boolean }) => {
    const frame = useCurrentFrame();
    const opacity = first
        ? 1
        : interpolate(frame, [0, CROSSFADE], [0, 1], { extrapolateRight: "clamp" });
    return <AbsoluteFill style={{ opacity }}>{children}</AbsoluteFill>;
};

const SceneView = ({ scene, copy }: { scene: SceneData; copy: Copy }) => {
    switch (scene.kind) {
        case "cold":
            return <ColdOpen scene={scene} />;
        case "turn":
            return <Turn scene={scene} />;
        case "next":
            return <NextTime scene={scene} />;
        default:
            return <ScreenScene scene={scene} overlay={overlayFor(scene, copy)} />;
    }
};

export const Walkthrough = ({ lang, scenes, narration }: WalkthroughProps) => {
    const copy = COPY[lang];
    return (
        <CopyContext.Provider value={copy}>
            <AbsoluteFill
                style={{
                    background: C.ink,
                }}
            >
                {scenes.map((s, i) => (
                    <Sequence
                        key={s.id}
                        from={s.start}
                        durationInFrames={s.durationInFrames}
                        name={`${s.number}. ${s.kind}`}
                    >
                        <FadeIn first={i === 0}>
                            <SceneView scene={s} copy={copy} />
                        </FadeIn>
                    </Sequence>
                ))}
                {narration ? <Audio src={staticFile(narration)} /> : null}
            </AbsoluteFill>
        </CopyContext.Provider>
    );
};
