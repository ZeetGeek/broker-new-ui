"use client";

import { cn } from "@/lib/utils";

import { MapPin } from "@/components/shared/icons";
import {
    type CommissionAudience,
    ListingAskPrices,
} from "@/components/shared/price-with-commission";
import { PropertyCoverImage } from "@/components/shared/property-cover-image";
import {
    propertyAskAmounts,
    propertyInfoLine,
    propertyLookingForBadges,
    propertyOffersRent,
    propertyOffersSale,
    type PropertyPickerProperty,
    propertyPlaceLine,
} from "@/components/shared/property-picker-meta";
import { Badge } from "@/components/ui/badge";

/**
 * Shared face for PropertyInlineSelect rows and PropertyPicker modal rows.
 * Cover + ask price + property info + location + Sale/Rent badges —
 * same language as browse card meta.
 */
export function PropertyOptionRow({
    property,
    audience = "broker",
    className,
}: {
    property: PropertyPickerProperty;
    audience?: CommissionAudience;
    className?: string;
}) {
    const amounts = propertyAskAmounts(property);
    const hasAsk = propertyOffersSale(property) || propertyOffersRent(property);
    const info = propertyInfoLine(property);
    const place = propertyPlaceLine(property);
    const lookingBadges = propertyLookingForBadges(property);
    const lookingBadgeItems = lookingBadges.map((badge) => (
        <Badge key={badge.label} color={badge.color}>
            {badge.label}
        </Badge>
    ));
    const statusChips = property.statusChips?.length
        ? property.statusChips.map((chip) => (
              <Badge key={chip.label} color={chip.color} className="shrink-0">
                  {chip.label}
              </Badge>
          ))
        : null;

    return (
        // The row is its own container. Below `@sm` (a phone-width picker) the
        // Sale / Rent badges ride on the price line and status chips drop to
        // their own line under the cover, so the title keeps its room and a
        // long chip never spills out of the row.
        <span
            className={cn(
                "@container flex flex-wrap items-center gap-x-3 gap-y-2 inline-full min-inline-0",
                className,
            )}
        >
            <PropertyCoverImage
                src={property.imageUrl}
                propertyType={property.propertyType ?? property.propertyTypeLabel}
                alt=""
                size={64}
                className="shrink-0"
            />
            <span className="flex flex-1 flex-col gap-1 min-inline-0">
                <span className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1 min-inline-0">
                    <span className="min-inline-0">
                        {hasAsk ? (
                            <ListingAskPrices
                                listing={amounts}
                                audience={audience}
                                size="xs"
                                showEmptyTip
                            />
                        ) : (
                            <span className="body-xs font-semibold text-ink-subtle">
                                Price not set
                            </span>
                        )}
                    </span>
                    {lookingBadges.length > 0 ? (
                        <span className="flex shrink-0 flex-wrap items-center gap-1 @sm:hidden">
                            {lookingBadgeItems}
                        </span>
                    ) : null}
                </span>
                <span data-control-value className="truncate text-control font-medium text-ink">
                    {info}
                </span>
                {place || statusChips ? (
                    // With room to spare, status chips sit on the location line
                    // so a linked row keeps the same height as the rest.
                    <span
                        className={cn(
                            "body-xs items-center gap-x-2 gap-y-1 text-ink-muted min-inline-0",
                            place ? "flex" : "hidden @sm:flex",
                        )}
                    >
                        {place ? (
                            <span className="flex items-center gap-1 min-inline-0">
                                <MapPin
                                    aria-hidden
                                    className="shrink-0 block-3.5 inline-3.5"
                                    strokeWidth={1.75}
                                />
                                <span className="truncate capitalize">{place}</span>
                            </span>
                        ) : null}
                        {statusChips ? (
                            <span className="hidden @sm:contents">{statusChips}</span>
                        ) : null}
                    </span>
                ) : null}
                {property.warning ? (
                    <Badge color="amber" className="self-start">
                        {property.warning}
                    </Badge>
                ) : null}
            </span>
            {lookingBadges.length > 0 ? (
                <span className="ms-auto hidden shrink-0 flex-row flex-wrap items-center justify-end gap-1 @sm:flex">
                    {lookingBadgeItems}
                </span>
            ) : null}
            {statusChips ? (
                <span className="flex basis-full flex-wrap items-center gap-1 @sm:hidden">
                    {statusChips}
                </span>
            ) : null}
        </span>
    );
}
