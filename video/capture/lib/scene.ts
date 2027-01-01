import type { Page } from "playwright";

import type { Actor } from "./actor.ts";
import type { Lang } from "./config.ts";
import type { Cues } from "./cues.ts";

/** Seconds of picture before the voice starts, and after it ends. Remotion uses the same numbers. */
export const LEAD_IN = 0.8;
export const TAIL = 1.2;

export type SceneContext = {
    a: Actor;
    page: Page;
    baseUrl: string;
    lang: Lang;
    cues: Cues;
    /** Wait until the voice reaches this second (no-op if it already has). Logs when an action runs late. */
    until(voiceSeconds: number, label?: string): Promise<void>;
    /**
     * Start a voice sentence here. Waits for its natural time (minus `lead` seconds of action before
     * the words); if the picture is behind, the sentence and everything after it are pushed later.
     */
    beat(phrase: string, lead?: number): Promise<void>;
};

export type SceneScript = {
    /**
     * Browser clock for the take, an ISO time. The app reads "today", overdue tasks and
     * "starts in" from it, so a take looks the same whatever day it is recorded.
     */
    clock?: string;
    /** Start signed out (the sign-up scene). Defaults to signed in. */
    signedIn?: boolean;
    /** Off camera: go to the starting page and get it into its first frame. */
    setup(ctx: SceneContext): Promise<void>;
    /** On camera, paced to the voice with `until(cues.at(...))`. */
    run(ctx: SceneContext): Promise<void>;
};
