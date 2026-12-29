"use client";

import { formatSampleAmount } from "@/lib/format/sample-amount";
import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import {
    type AppIcon,
    CallIcon,
    Check,
    Link2,
    MapPin,
    Wallet,
    WhatsAppIcon,
} from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { useLandingCurrency } from "../../landing/landing-currency";

import { samplePhoto } from "./sample-people";
import { SAMPLE_PROPERTIES } from "./sample-properties";
import { type SceneProps, SceneStage } from "./scene-stage";
import {
    appear,
    at,
    CLEAR,
    GLIDE,
    LOOP,
    type SceneAnimate,
    type Span,
    useSceneLoop,
} from "./use-scene-loop";

import styles from "./scene.module.css";

/** What the broker keeps on a client, all in one place. */
const CLIENT_FIELDS: { key: string; icon: AppIcon; label: string }[] = [
    { key: "areas", icon: MapPin, label: "Areas" },
    { key: "budget", icon: Wallet, label: "Budget" },
    { key: "phone", icon: CallIcon, label: "Phone" },
];

/** The client's budget, written in rupees like every landing sample amount. */
const BUDGET_INR = { from: 2_500_000, to: 3_000_000 };

const OWNER_TYPES = ["Individual", "Builder", "Company"];
/** The type the owner gets marked as. */
const PICKED_TYPE = "Builder";

// First the client card fills in and WhatsApp is tapped; then the tab slides to Owners
// and the owner card fills in with its linked listing and type.
const TAP = 0.4;
const SWITCH: Span = [0.5, 0.56];
const CLIENT_OUT: Span = [0.5, 0.54];

function build(animate: SceneAnimate) {
    return [
        // --- Client card
        ...appear(animate, "client-view", [0.03, 0.09], CLIENT_OUT, { y: 8 }),
        ...CLIENT_FIELDS.flatMap(({ key }, i) =>
            appear(animate, key, [0.12 + i * 0.05, 0.17 + i * 0.05], CLIENT_OUT, { y: 6 }),
        ),
        ...appear(animate, "client-actions", [0.26, 0.32], CLIENT_OUT, { y: 6 }),
        ...appear(animate, "tap", [TAP - 0.08, TAP - 0.04], [TAP + 0.04, TAP + 0.08]),
        animate(
            at("tap-press"),
            { scale: [1, 1, 0.75, 1, 1] },
            { ...LOOP, times: [0, TAP - 0.02, TAP, TAP + 0.03, 1], ease: GLIDE },
        ),
        animate(
            at("chat-press"),
            { scale: [1, 1, 0.96, 1, 1] },
            { ...LOOP, times: [0, TAP - 0.02, TAP, TAP + 0.04, 1], ease: GLIDE },
        ),
        animate(
            at("chat-label"),
            { opacity: [1, 1, 0, 0, 1, 1] },
            { ...LOOP, times: [0, TAP, TAP + 0.03, 0.96, 0.98, 1], ease: "linear" },
        ),
        ...appear(animate, "chat-open", [TAP, TAP + 0.04], CLIENT_OUT),
        ...appear(animate, "chat-open-label", [TAP + 0.01, TAP + 0.05], CLIENT_OUT),

        // --- Tab slides to Owners, then back as the loop restarts
        animate(
            at("tab-pill"),
            { x: ["0%", "0%", "100%", "100%", "0%"] },
            { ...LOOP, times: [0, ...SWITCH, CLEAR[1], 1], ease: GLIDE },
        ),

        // --- Owner card
        ...appear(animate, "owner-view", [0.55, 0.61], CLEAR, { y: 8 }),
        ...appear(animate, "owner-types", [0.62, 0.67], CLEAR, { y: 6 }),
        ...appear(animate, "owner-listing", [0.66, 0.71], CLEAR, { y: 6 }),
        ...appear(animate, "owner-actions", [0.7, 0.75], CLEAR, { y: 6 }),
        ...appear(animate, "picked", [0.78, 0.82]),
    ];
}

/**
 * "Clients and owners": a client's card fills in with areas, budget and phone and
 * WhatsApp opens in one tap; then the tab slides to Owners and an owner's card shows
 * the linked listing and the kind of owner they are.
 */
export function ClientsScene({ active, paused, className }: SceneProps) {
    const { scope, playing, reduceMotion } = useSceneLoop<HTMLDivElement>(active, paused, build);
    // Sample values; the budget shows in the visitor's currency.
    const currency = useLandingCurrency();
    const values: Record<string, string> = {
        areas: "Lake Road, Greenview",
        budget: `${formatSampleAmount(BUDGET_INR.from, currency)} – ${formatSampleAmount(BUDGET_INR.to, currency)}`,
        phone: "555 0142",
    };

    // With reduced motion the scene is a still of the finished client card.
    const shown = reduceMotion ? { opacity: 1 } : undefined;
    const hidden = reduceMotion ? { opacity: 0 } : undefined;

    return (
        <SceneStage playing={playing} canvasRef={scope} focus="card" className={className}>
            <div className={cn(styles.panel, styles.panelWhole)}>
                <div className={styles.tabs}>
                    <span data-scene="tab-pill" className={styles.tabPill} />
                    <span>Clients</span>
                    <span>Owners</span>
                </div>

                <div className={styles.views}>
                    {/* ---------- Client ---------- */}
                    <div data-scene="client-view" className={styles.hiddenSlot} style={shown}>
                        <div data-scene="client-view-move">
                            <div className={styles.profile}>
                                <UserAvatar
                                    name="Priya S."
                                    imageUrl={samplePhoto("Priya S.")}
                                    size="md"
                                    framed={false}
                                />
                                <span className={styles.rowText}>
                                    <span className={styles.profileName}>Priya S.</span>
                                    <span className={styles.preview}>Looking for a 2 bed</span>
                                </span>
                                <span className={styles.rolePill}>Buyer</span>
                            </div>

                            <div className={styles.fields}>
                                {CLIENT_FIELDS.map(({ key, icon: Icon, label }) => (
                                    <div
                                        key={key}
                                        data-scene={key}
                                        className={styles.hiddenSlot}
                                        style={shown}
                                    >
                                        <div data-scene={`${key}-move`} className={styles.field}>
                                            <Icon stroke={2} />
                                            <span className={styles.fieldLabel}>{label}</span>
                                            <span className={styles.fieldValue}>{values[key]}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div
                                data-scene="client-actions"
                                className={styles.hiddenSlot}
                                style={shown}
                            >
                                <div data-scene="client-actions-move" className={styles.actions}>
                                    <span className={styles.actionGhost}>
                                        <CallIcon stroke={2} />
                                        Call
                                    </span>
                                    <span data-scene="chat-press" className={styles.cta}>
                                        <span
                                            data-scene="chat-open"
                                            className={styles.goodWash}
                                            style={shown}
                                        />
                                        <span
                                            data-scene="chat-label"
                                            className={styles.ctaLabel}
                                            style={hidden}
                                        >
                                            <WhatsAppIcon stroke={2} />
                                            WhatsApp
                                        </span>
                                        <span
                                            data-scene="chat-open-label"
                                            className={cn(styles.ctaLabel, styles.ctaDone)}
                                            style={shown}
                                        >
                                            <Check stroke={3} />
                                            Chat open
                                        </span>
                                        <span data-scene="tap" className={styles.tapSlot}>
                                            <span data-scene="tap-press" className={styles.touch} />
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* ---------- Owner ---------- */}
                    <div data-scene="owner-view" className={styles.hiddenSlot}>
                        <div data-scene="owner-view-move">
                            <div className={styles.profile}>
                                <UserAvatar
                                    name="Sam Carter"
                                    imageUrl={samplePhoto("Sam Carter")}
                                    size="md"
                                    framed={false}
                                />
                                <span className={styles.rowText}>
                                    <span className={styles.profileName}>Sam Carter</span>
                                    <span className={styles.preview}>555 0178</span>
                                </span>
                                <span className={styles.rolePill}>Owner</span>
                            </div>

                            <div data-scene="owner-types" className={styles.hiddenSlot}>
                                <div data-scene="owner-types-move" className={styles.types}>
                                    {OWNER_TYPES.map((type) => (
                                        <span key={type} className={styles.type}>
                                            {type === PICKED_TYPE && (
                                                <span
                                                    data-scene="picked"
                                                    className={styles.goodWash}
                                                />
                                            )}
                                            <span>{type}</span>
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div data-scene="owner-listing" className={styles.hiddenSlot}>
                                <div
                                    data-scene="owner-listing-move"
                                    className={cn(styles.task, styles.linked)}
                                >
                                    <span className={styles.linkThumb}>
                                        <AppImage
                                            src={SAMPLE_PROPERTIES.ownerListing.photo}
                                            alt=""
                                            fill
                                            sizes="30px"
                                            fallbackSrc={null}
                                        />
                                    </span>
                                    <span className={styles.rowText}>
                                        <span className={styles.name}>
                                            {SAMPLE_PROPERTIES.ownerListing.name}
                                        </span>
                                        <span className={styles.preview}>Linked listing</span>
                                    </span>
                                    <span className={styles.linkIcon}>
                                        <Link2 stroke={2} />
                                    </span>
                                </div>
                            </div>

                            <div data-scene="owner-actions" className={styles.hiddenSlot}>
                                <div data-scene="owner-actions-move" className={styles.actions}>
                                    <span className={styles.actionGhost}>
                                        <CallIcon stroke={2} />
                                        Call
                                    </span>
                                    <span className={styles.cta}>
                                        <span className={styles.ctaLabel}>
                                            <WhatsAppIcon stroke={2} />
                                            WhatsApp
                                        </span>
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </SceneStage>
    );
}
