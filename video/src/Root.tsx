import { AbsoluteFill, Composition } from "remotion";

const FPS = 30;

/** Placeholder until the walkthrough scenes exist. One composition per language. */
const Placeholder = ({ lang }: { lang: "en" | "hi" }) => (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", fontSize: 64 }}>
        {lang}
    </AbsoluteFill>
);

export const Root = () => (
    <>
        <Composition
            id="Walkthrough-en"
            component={Placeholder}
            defaultProps={{ lang: "en" as const }}
            durationInFrames={FPS * 2}
            fps={FPS}
            width={1920}
            height={1080}
        />
        <Composition
            id="Walkthrough-hi"
            component={Placeholder}
            defaultProps={{ lang: "hi" as const }}
            durationInFrames={FPS * 2}
            fps={FPS}
            width={1920}
            height={1080}
        />
    </>
);
