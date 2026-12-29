import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import type { AppIcon } from "@/components/shared/icons";

import { ArtBadge } from "./art-badge";
import { BannerVideo } from "./banner-video";
import type { ArtSlot } from "./images";

type BannerPhotoProps = {
    src: string;
    videoSrc?: string;
    belowCopy?: boolean;
    compact?: boolean;
};

/** Keep the fade in CSS so the photo can be cropped independently at each breakpoint. */
export function BannerPhoto({
    src,
    videoSrc,
    belowCopy = false,
    compact = false,
}: BannerPhotoProps) {
    return (
        <div
            aria-hidden="true"
            className={cn(
                "relative -z-10 overflow-clip md:absolute md:inset-y-0 md:inset-e-0 md:aspect-auto",
                belowCopy
                    ? "landing-photo-fade landing-signup-photo aspect-4/3 md:inline-3/5"
                    : "md:inline-1/2",
                compact && "aspect-5/2 md:max-inline-120",
                !compact &&
                    !belowCopy &&
                    "landing-photo-fade landing-setup-photo aspect-video md:max-inline-md",
            )}
        >
            <AppImage
                src={src}
                alt=""
                fill
                sizes={
                    belowCopy
                        ? "(min-width: 1280px) 730px, (min-width: 768px) 60vw, 100vw"
                        : "(min-width: 1024px) 480px, (min-width: 768px) 50vw, 100vw"
                }
                fallbackSrc={null}
                placeholder="empty"
                className="object-right"
            />
            {videoSrc && <BannerVideo src={videoSrc} />}
            <span
                className={cn(
                    "absolute inset-0 from-brand-deep to-transparent to-25%",
                    compact && "md:bg-linear-to-r md:to-30%",
                    !belowCopy && "max-md:bg-linear-to-t",
                    !compact && "md:mask-r-from-10% md:mask-r-to-38% md:backdrop-blur-md",
                    belowCopy && "md:max-lg:mask-r-to-24% lg:mask-r-from-16% lg:mask-r-to-44%",
                )}
            />
        </div>
    );
}

type ArtObjectProps = {
    art: ArtSlot;
    /** Shown in place of the artwork until it is added. */
    icon: AppIcon;
    sizes: string;
    /** Set to `false` when the caller shows the slot badge itself (small tiles). */
    badge?: boolean;
    className?: string;
};

/** Artwork on a soft green stage. Falls back to a large icon while the image is missing. */
export function ArtObject({ art, icon: Icon, sizes, badge = true, className }: ArtObjectProps) {
    return (
        <div
            className={cn(
                "relative grid place-items-center overflow-clip rounded-card bg-brand-soft",
                className,
            )}
        >
            {art.src ? (
                <AppImage
                    src={art.src}
                    alt={art.alt}
                    fill
                    sizes={sizes}
                    fallbackSrc={null}
                    className="object-contain p-3 sm:p-6"
                />
            ) : (
                <span
                    aria-hidden="true"
                    className="
                      grid aspect-square place-items-center rounded-full bg-surface text-brand
                      shadow-md inline-1/2 max-inline-24
                    "
                >
                    <Icon className="block-1/2 inline-1/2" stroke={1.5} />
                </span>
            )}
            {badge && <ArtBadge art={art} className="absolute inset-s-3 inset-bs-3" />}
        </div>
    );
}
