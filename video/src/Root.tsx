import { Composition, type CalculateMetadataFunction } from "remotion";

import { loadWalkthrough, type WalkthroughProps } from "./data";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { Walkthrough } from "./Walkthrough";

/** Length comes from the voice and the recordings, so it is worked out when the composition loads. */
const calculateMetadata: CalculateMetadataFunction<WalkthroughProps> = async ({ props }) => {
    // A language without voice yet (Hindi, for now) loads as an empty one-second composition.
    const data = await loadWalkthrough(props.lang).catch((err: unknown) => {
        if (props.lang === "en") throw err;
        return null;
    });
    if (!data) return { durationInFrames: 1, props };
    return { durationInFrames: data.totalFrames, props: { ...props, ...data } };
};

export const Root = () => (
    <>
        <Composition
            id="Walkthrough-en"
            component={Walkthrough}
            defaultProps={{ lang: "en", scenes: [] } satisfies WalkthroughProps}
            calculateMetadata={calculateMetadata}
            durationInFrames={FPS}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
        />
        <Composition
            id="Walkthrough-hi"
            component={Walkthrough}
            defaultProps={{ lang: "hi", scenes: [] } satisfies WalkthroughProps}
            calculateMetadata={calculateMetadata}
            durationInFrames={FPS}
            fps={FPS}
            width={WIDTH}
            height={HEIGHT}
        />
    </>
);
