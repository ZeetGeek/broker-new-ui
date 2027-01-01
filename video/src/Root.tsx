import { Composition, type CalculateMetadataFunction } from "remotion";

import { loadWalkthrough, type WalkthroughProps } from "./data";
import { FPS, HEIGHT, WIDTH } from "./theme";
import { Walkthrough } from "./Walkthrough";
import { COPY } from "./copy";
import { R1, r1Frames, r1Timing, type R1Props } from "./reels/R1";
import { GoogleAd, type GoogleAdProps } from "./ads/GoogleAd";
import { MetaAd, type MetaAdProps } from "./ads/MetaAd";
import { END_HOLD, SIZE, type Fmt } from "./ads/parts";
import type { AdId } from "./ads/script";
import { loadAdVoice } from "./ads/voice";

const REEL_W = 1080;
const REEL_H = 1920;

/** Reel 1 reuses the walkthrough timeline: scenes 1–2 plus the last line of scene 10. */
const r1Metadata: CalculateMetadataFunction<R1Props> = async ({ props }) => {
    const data = await loadWalkthrough(props.lang);
    const timing = r1Timing(data.scenes, COPY[props.lang].next.cues.tryIt);
    return {
        durationInFrames: r1Frames(timing),
        props: { ...props, scenes: data.scenes, narration: data.narration, ...timing },
    };
};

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

/** Ads: length follows the voice, plus the end card hold. */
const adMetadata =
    (id: AdId): CalculateMetadataFunction<MetaAdProps | GoogleAdProps> =>
    async ({ props }) => {
        const voice = await loadAdVoice(id);
        return {
            durationInFrames: Math.ceil((voice.end + END_HOLD) * FPS),
            props: { ...props, voice },
        };
    };

/** Meta: Reels/Stories 9:16 and Feed 4:5. Google: YouTube in-stream 16:9 and Shorts 9:16. */
const ADS: { id: string; ad: AdId; fmt: Fmt }[] = [
    { id: "Ad-Meta-9x16", ad: "meta", fmt: "9x16" },
    { id: "Ad-Meta-4x5", ad: "meta", fmt: "4x5" },
    { id: "Ad-Google-16x9", ad: "google", fmt: "16x9" },
    { id: "Ad-Google-9x16", ad: "google", fmt: "9x16" },
];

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
        {(["en", "hi"] as const).map((lang) => (
            <Composition
                key={lang}
                id={`Reel-R1-${lang}`}
                component={R1}
                defaultProps={{ lang, scenes: [] } satisfies R1Props}
                calculateMetadata={r1Metadata}
                durationInFrames={FPS}
                fps={FPS}
                width={REEL_W}
                height={REEL_H}
            />
        ))}
        {ADS.map(({ id, ad, fmt }) => (
            <Composition
                key={id}
                id={id}
                component={ad === "meta" ? MetaAd : GoogleAd}
                defaultProps={{ fmt }}
                calculateMetadata={adMetadata(ad)}
                durationInFrames={FPS}
                fps={FPS}
                width={SIZE[fmt].w}
                height={SIZE[fmt].h}
            />
        ))}
    </>
);
