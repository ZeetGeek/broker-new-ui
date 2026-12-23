import { getPropertyPlaceholderSrc } from "@/lib/media/property-placeholder";
import { cn } from "@/lib/utils";

import { AppImage } from "./app-image";

export type PropertyPlaceholderImageProps = {
    /** Rendered width hint for the optimizer — match the frame it fills. */
    sizes: string;
    /** `PROPERTY_TYPES` value or its label. Picks the matching illustration; unknown falls back to a house. */
    propertyType?: string | null;
    /** Describe the property when the frame stands in for its photo; "" when decorative. */
    alt?: string;
    className?: string;
    priority?: boolean;
};

/**
 * Fills its (positioned) parent with the property-type placeholder illustration.
 * Use wherever a property photo is missing instead of an icon + "No photos".
 */
export function PropertyPlaceholderImage({
    sizes,
    propertyType,
    alt = "",
    className,
    priority = false,
}: PropertyPlaceholderImageProps) {
    return (
        <AppImage
            src={getPropertyPlaceholderSrc(propertyType)}
            alt={alt}
            fill
            sizes={sizes}
            priority={priority}
            fallbackSrc={null}
            draggable={false}
            className={cn("object-cover", className)}
        />
    );
}
