import { cn } from "@/lib/utils";

import { ImageIcon, Video } from "@/components/shared/icons";
import { Badge } from "@/components/ui/badge";

import type { ArtSlot } from "./images";

type ArtBadgeProps = {
    art: ArtSlot;
    className?: string;
};

/**
 * Marks an empty artwork slot with what it is waiting for: "Video" or "Image", plus the
 * slot name. Shows only while the slot has no asset, so it goes away once `src` is set.
 */
export function ArtBadge({ art, className }: ArtBadgeProps) {
    if (art.src) return null;
    const isVideo = art.kind === "video";
    const Icon = isVideo ? Video : ImageIcon;

    return (
        <Badge color={isVideo ? "violet" : "amber"} className={cn("max-inline-full", className)}>
            <Icon aria-hidden="true" />
            <span className="truncate">
                {isVideo ? "Video" : "Image"}: {art.label}
            </span>
        </Badge>
    );
}
