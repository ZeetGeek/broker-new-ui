import { cn } from "@/lib/utils";

import { AppImage } from "@/components/shared/app-image";
import type { AppIcon } from "@/components/shared/icons";

import { ArtBadge } from "./art-badge";
import type { ArtSlot } from "./images";

type ArtObjectProps = {
    art: ArtSlot;
    /** Shown in place of the 3D object until its image is added. */
    icon: AppIcon;
    sizes: string;
    /** Set to `false` when the caller shows the slot badge itself (small tiles). */
    badge?: boolean;
    className?: string;
};

/** A 3D object on a soft green stage. Falls back to a large icon while the image is missing. */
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
