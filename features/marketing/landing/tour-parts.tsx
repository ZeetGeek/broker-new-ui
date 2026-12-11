/* eslint-disable @next/next/no-img-element */
import type { CSSProperties, ReactNode } from "react";

import { cn } from "@/lib/utils";

import { ArrowRight, ChevronDown } from "@/components/shared/icons";

export type PhotoName = "villa" | "house" | "row-house" | "bungalow" | "cottage";

const PHOTO_SIZE: Record<PhotoName, [number, number]> = {
    villa: [800, 531],
    house: [560, 374],
    "row-house": [560, 374],
    bungalow: [560, 374],
    cottage: [560, 374],
};

/** Square crop of a listing photo. The scenes are decorative, so alt is empty. */
export function Photo({
    name,
    className,
    style,
}: {
    name: PhotoName;
    className?: string;
    style?: CSSProperties;
}) {
    const [width, height] = PHOTO_SIZE[name];
    return (
        <img
            className={cn("lp-trph", className)}
            src={`/landing/tour/${name}.webp`}
            alt=""
            width={width}
            height={height}
            loading="lazy"
            decoding="async"
            style={style}
        />
    );
}

type PillTone = "ink" | "mute" | "lime" | "mint" | "tan" | "white";

const PILL: Record<PillTone, string> = {
    ink: "lp-trp-ink",
    mute: "lp-trp-mute",
    lime: "lp-trp-lime",
    mint: "lp-trp-mint",
    tan: "lp-trp-tan",
    white: "lp-trp-white",
};
const BADGE: Record<"tr" | "tl" | "mr", string> = {
    tr: "lp-trb-tr",
    tl: "lp-trb-tl",
    mr: "lp-trb-mr",
};
const BTN: Record<"lime" | "green" | "ink" | "dash", string> = {
    lime: "lp-trbtn-lime",
    green: "lp-trbtn-green",
    ink: "lp-trbtn-ink",
    dash: "lp-trbtn-dash",
};

export function Pill({
    tone = "mute",
    className,
    style,
    children,
}: {
    tone?: PillTone;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
}) {
    return (
        <span className={cn("lp-trp", PILL[tone], className)} style={style}>
            {children}
        </span>
    );
}

/** Lime numbered dot. Its number matches a point in the text next to the window. */
export function Badge({ n, pos = "tr" }: { n: number; pos?: "tr" | "tl" | "mr" }) {
    return <span className={cn("lp-trb", BADGE[pos])}>{n}</span>;
}

export function Btn({
    tone,
    className,
    children,
}: {
    tone: "lime" | "green" | "ink" | "dash";
    className?: string;
    children: ReactNode;
}) {
    return <span className={cn("lp-trbtn", BTN[tone], className)}>{children}</span>;
}

/** The round "this becomes that" chip between two cards. */
export function Arrow({ down }: { down?: boolean }) {
    return (
        <span className={cn("lp-trarw", down && "lp-trarw-s")}>
            {down ? (
                <ChevronDown size={18} strokeWidth={2.5} />
            ) : (
                <ArrowRight size={20} strokeWidth={2.5} />
            )}
        </span>
    );
}

export function Field({ label, children }: { label: string; children: ReactNode }) {
    return (
        <div>
            <p className="lp-trl">{label}</p>
            {children}
        </div>
    );
}

/** Two-button row used on client and visit cards. */
export function ContactRow() {
    return (
        <div className="flex gap-2">
            <Btn tone="green" className="flex-1">
                WhatsApp
            </Btn>
            <Btn tone="ink" className="flex-1">
                Call
            </Btn>
        </div>
    );
}
