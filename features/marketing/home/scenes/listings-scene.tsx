"use client";

import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import { Check, Home, ImageIcon, Lock, Share2, WhatsAppIcon } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { samplePhoto } from "./sample-people";
import { SAMPLE_PROPERTIES } from "./sample-properties";
import { type SceneProps, SceneStage } from "./scene-stage";
import { appear, at, GLIDE, LOOP, type SceneAnimate, swap, useSceneLoop } from "./use-scene-loop";

import styles from "./scene.module.css";

// The listing fills in, its address is locked, the share button is tapped, the client gets it.
const SAVED = 0.3;
const TAP = 0.52;

function build(animate: SceneAnimate) {
    return [
        // The photo settles in from slightly zoomed, then its labels pop on.
        ...appear(animate, "cover", [0.03, 0.1]),
        animate(
            at("cover-move"),
            { scale: [1.12, 1.12, 1, 1] },
            { ...LOOP, times: [0, 0.03, 0.2, 1], ease: GLIDE },
        ),
        ...appear(animate, "tag", [0.12, 0.17], undefined, { scale: 0.6 }),
        ...appear(animate, "count", [0.16, 0.21], undefined, { scale: 0.6 }),
        ...appear(animate, "info", [0.18, 0.24], undefined, { y: 8 }),
        ...appear(animate, "client", [0.24, 0.3], undefined, { y: 8 }),
        ...appear(animate, "share", [0.3, 0.36], undefined, { y: 8 }),
        // "Draft" becomes "Saved" once everything is in.
        ...swap(animate, "draft", "saved", SAVED),
        ...appear(animate, "locked", [0.38, 0.43]),
        // The fingertip comes in, presses, and the button answers.
        ...appear(animate, "tap", [TAP - 0.08, TAP - 0.04], [TAP + 0.04, TAP + 0.08]),
        animate(
            at("tap-press"),
            { scale: [1, 1, 0.75, 1, 1] },
            { ...LOOP, times: [0, TAP - 0.02, TAP, TAP + 0.03, 1], ease: GLIDE },
        ),
        animate(
            at("share-press"),
            { scale: [1, 1, 0.96, 1, 1] },
            { ...LOOP, times: [0, TAP - 0.02, TAP, TAP + 0.04, 1], ease: GLIDE },
        ),
        animate(
            at("share-label"),
            { opacity: [1, 1, 0, 0, 1, 1] },
            { ...LOOP, times: [0, TAP, TAP + 0.03, 0.96, 0.98, 1], ease: "linear" },
        ),
        ...appear(animate, "copied", [TAP, TAP + 0.04]),
        ...appear(animate, "copied-label", [TAP + 0.01, TAP + 0.05]),
        // The client's row answers: "Not sent" becomes "Sent".
        animate(
            at("unsent"),
            { opacity: [1, 1, 0, 0, 1, 1] },
            { ...LOOP, times: [0, TAP + 0.1, TAP + 0.13, 0.96, 0.98, 1], ease: "linear" },
        ),
        ...appear(animate, "sent", [TAP + 0.11, TAP + 0.16], undefined, { scale: 0.6 }),
    ];
}

/**
 * "Listings": a listing opens on its cover photo, the address is locked, the share
 * button is tapped, and the client's row changes from "Not sent" to "Sent".
 */
export function ListingsScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);

    // With reduced motion the scene is a still of the shared listing.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const hidden = reduceMotion ? { opacity: 0 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} focus="card" className={className}>
            <div className={cn(styles.panel, styles.panelWhole)}>
                <div className={styles.head}>
                    <Home stroke={2} />
                    <span className={styles.headTitle}>New listing</span>
                    <span className={cn(styles.headMeta, styles.swap)}>
                        <span data-scene="draft" style={hidden}>
                            Draft
                        </span>
                        <span data-scene="saved" className={styles.swapHidden} style={shown}>
                            Saved
                        </span>
                    </span>
                </div>

                <div data-scene="cover" className={styles.shareSlot} style={shown}>
                    <div className={styles.cover}>
                        <span data-scene="cover-move" className={styles.coverPhoto}>
                            <AppImage
                                src={SAMPLE_PROPERTIES.listing.photo}
                                alt=""
                                fill
                                sizes="330px"
                                fallbackSrc={null}
                            />
                        </span>
                        <span data-scene="tag" className={styles.hiddenSlot} style={shown}>
                            <span data-scene="tag-move" className={styles.coverTag}>
                                For sale
                            </span>
                        </span>
                        <span data-scene="count" className={styles.hiddenSlot} style={shown}>
                            <span data-scene="count-move" className={styles.coverCount}>
                                <ImageIcon stroke={2} />4 photos
                            </span>
                        </span>
                    </div>
                </div>

                <div data-scene="info" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="info-move" className={styles.info}>
                        <span className={styles.rowText}>
                            <span className={styles.name}>{SAMPLE_PROPERTIES.listing.name}</span>
                            <span className={styles.preview}>
                                {SAMPLE_PROPERTIES.listing.detail}
                            </span>
                        </span>
                        <span className={styles.lockPill}>
                            <span data-scene="locked" className={styles.goodWash} style={shown} />
                            <Lock stroke={2} />
                            <span>Address hidden</span>
                        </span>
                    </div>
                </div>

                <div data-scene="client" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="client-move" className={cn(styles.task, styles.sendTo)}>
                        <UserAvatar
                            name="Aisha K."
                            imageUrl={samplePhoto("Aisha K.")}
                            size="xs"
                            framed={false}
                        />
                        <span className={styles.rowText}>
                            <span className={styles.name}>Aisha K.</span>
                            <span className={styles.preview}>Looking for a 2 bed</span>
                        </span>
                        <span className={styles.swap}>
                            <span data-scene="unsent" className={styles.time} style={hidden}>
                                Not sent
                            </span>
                            <span data-scene="sent" className={styles.swapHidden} style={shown}>
                                <span data-scene="sent-move" className={styles.sentPill}>
                                    <WhatsAppIcon stroke={2} />
                                    Sent
                                </span>
                            </span>
                        </span>
                    </div>
                </div>

                <div data-scene="share" className={styles.hiddenSlot} style={shown}>
                    <div data-scene="share-move">
                        <div data-scene="share-press" className={styles.cta}>
                            <span data-scene="copied" className={styles.goodWash} style={shown} />
                            <span
                                data-scene="share-label"
                                className={styles.ctaLabel}
                                style={hidden}
                            >
                                <Share2 stroke={2} />
                                Share link
                            </span>
                            <span
                                data-scene="copied-label"
                                className={cn(styles.ctaLabel, styles.ctaDone)}
                                style={shown}
                            >
                                <Check stroke={3} />
                                Link copied
                            </span>
                            <span data-scene="tap" className={styles.tapSlot}>
                                <span data-scene="tap-press" className={styles.touch} />
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </SceneStage>
    );
}
