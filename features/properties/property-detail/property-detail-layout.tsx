"use client";
import { type ReactNode, useState } from "react";
import Link from "next/link";

import { useQueryClient } from "@tanstack/react-query";

import { propertiesApi } from "@/lib/api/properties";
import { formatAreaSqft } from "@/lib/format/area";
import type { Currency } from "@/lib/format/currency";
import { toLegacyAmountFields } from "@/lib/format/listing-availability";
import { formatPrice, formatRent } from "@/lib/format/price";
import { parseTourEmbed, parseVideoEmbed } from "@/lib/media/embed-url";
import { cn } from "@/lib/utils";
import { amenityLabel } from "@/lib/validation/property";

import toast from "@/components/shared/app-toast";
import { IconButton } from "@/components/shared/icon-button";
import {
    type AppIcon,
    Armchair,
    ArrowLeft,
    Bath,
    BedDouble,
    Bookmark,
    Building2,
    Car,
    Check,
    ChevronRight,
    Clock,
    Droplets,
    Dumbbell,
    ExternalLink,
    Fence,
    Hash,
    Home,
    Landmark,
    Layers,
    Lock,
    Map,
    MapPin,
    Route,
    Ruler,
    ShieldCheck,
    Trees,
    Users,
    Zap,
} from "@/components/shared/icons";
import { InfoTip, InfoTipContent, InfoTipTrigger } from "@/components/shared/info-tip";
import { PriceWithCommission } from "@/components/shared/price-with-commission";
import { PropertySharePopover } from "@/components/shared/property-share-popover";
import { RotatingHeaderSummary } from "@/components/shared/rotating-header-summary";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { FEATURE_SAVED_PROPERTIES } from "@/config";
import { NEARBY_PLACE_TYPE_OPTIONS, toLabel } from "@/constants/property";
import {
    NEARBY_PLACE_FALLBACK_ICON,
    NEARBY_PLACE_ICONS,
} from "@/features/properties/property-form/option-icons";

import { SAVED_PROPERTIES_QUERY_KEY } from "../saved-properties/saved-properties-query";
import type { MyListingItem } from "../your-listings/types";

import {
    buildPropertyFacts,
    listedAgoLabel,
    propertyDetailFieldVisible,
} from "./property-detail-facts";
import { PropertyFactsList } from "./property-facts-list";
import { PropertyGallery } from "./property-gallery";

import styles from "./property-detail.module.css";

const AMENITY_ICONS: Record<string, AppIcon> = {
    lift: Layers,
    power_backup: Zap,
    covered_parking: Car,
    gated_community: Fence,
    security: ShieldCheck,
    gym: Dumbbell,
    swimming_pool: Droplets,
    play_area: Users,
    garden: Trees,
    clubhouse: Building2,
    water_supply: Droplets,
    ev_charging: Zap,
    parking: Car,
};

export function PropertyDetailLayout({
    item,
    backHref,
    backLabel,
    status,
    statusColor = "stone",
    actions,
    editHref,
    rail,
    mobileAction,
    audience,
    revealAddress = true,
    navigation,
    analytics,
    headerMetadata,
    panelLabelId,
    isBrokerListing = false,
}: {
    item: MyListingItem;
    backHref: string;
    backLabel: string;
    status: string;
    statusColor?: "stone" | "emerald" | "amber";
    actions?: ReactNode;
    editHref?: string;
    rail: ReactNode;
    mobileAction: ReactNode;
    audience: "broker" | "owner";
    revealAddress?: boolean;
    navigation?: ReactNode;
    analytics?: ReactNode;
    headerMetadata?: ReactNode;
    panelLabelId?: string;
    isBrokerListing?: boolean;
}) {
    const { amountInr, isRent } = toLegacyAmountFields(item);
    const hasPrice = (isRent ? item.rentAmountInr : item.saleAmountInr) != null;
    const queryClient = useQueryClient();
    const [saved, setSaved] = useState(Boolean(item.isBookmarked));
    const [saving, setSaving] = useState(false);
    // A draft has no public page yet, so there is nothing to share or save.
    const isDraft = item.status === "draft";
    // Only browse (owner listing) responses carry bookmark state. The caller's
    // own property has none and cannot be saved, so Save is not shown there.
    const canBookmark = FEATURE_SAVED_PROPERTIES && typeof item.isBookmarked === "boolean";
    const headerFacts = buildPropertyFacts(item);
    const headerLocation = item.locality || item.city;
    const summaryLines = [
        `${item.propertyTypeLabel}${headerLocation ? ` in ${headerLocation}` : ""}`,
        item.transactionType === "both"
            ? "For sale & rent"
            : item.transactionType === "rent"
              ? "For rent"
              : "For sale",
        item.areaSqft > 0
            ? `${formatAreaSqft(item.areaSqft)}${headerFacts.some((fact) => fact.key === "bhk") ? ` · ${item.configLabel}` : ""}`
            : null,
        headerFacts.find((fact) => fact.key === "furnishing")?.value,
        headerFacts.find((fact) => fact.key === "condition")?.value,
    ].filter((line): line is string => Boolean(line));
    async function toggleSave() {
        if (!FEATURE_SAVED_PROPERTIES || saving) return;
        setSaving(true);
        try {
            if (saved) await propertiesApi.unbookmark(item.id);
            else await propertiesApi.bookmark(item.id);
            setSaved(!saved);
            if (!saved) toast.message("property-saved");
            else toast.success("Removed from saved");
            void queryClient.invalidateQueries({ queryKey: SAVED_PROPERTIES_QUERY_KEY });
        } catch (error) {
            toast.error(
                error instanceof Error
                    ? error.message
                    : "Couldn't update your saved properties. Try again.",
            );
        } finally {
            setSaving(false);
        }
    }
    return (
        <div
            className={cn(styles.page, isBrokerListing && styles.brokerListing)}
            data-property-detail
            data-broker-property-detail={isBrokerListing ? "" : undefined}
            data-view={analytics ? "analytics" : "info"}
        >
            <header className={styles.header}>
                <div className={styles.headerContent}>
                    <Button
                        variant="link"
                        size="md"
                        nativeButton={false}
                        className={styles.back}
                        render={<Link href={backHref} />}
                    >
                        <ArrowLeft aria-hidden />
                        Back to {backLabel.toLowerCase()}
                    </Button>
                    {isBrokerListing ? (
                        <h1 className="h3">{item.title.trim() || summaryLines[0]}</h1>
                    ) : (
                        <h1 className="h3">
                            <span>Property details.</span>{" "}
                            <RotatingHeaderSummary
                                key={item.id}
                                lines={[...new Set(summaryLines)]}
                                loadingPlaceholder={item.title}
                            />
                        </h1>
                    )}
                    <div className={styles.propertyMeta}>
                        <span className={styles.location}>
                            <span className={styles.locationIcon}>
                                <MapPin size={18} strokeWidth={1.75} aria-hidden />
                            </span>
                            <span>
                                {[item.locality, item.city, item.country]
                                    .filter(Boolean)
                                    .join(", ")}
                            </span>
                        </span>
                        <Badge color={statusColor}>{status}</Badge>
                        {headerMetadata ?? (
                            <span className={styles.listed}>
                                <Clock size={15} strokeWidth={1.75} aria-hidden />
                                {/* A draft that was never published was not listed yet. */}
                                {item.publishedAt ? "Listed" : "Added"}{" "}
                                {listedAgoLabel(item.listedDaysAgo).toLowerCase()}
                            </span>
                        )}
                    </div>
                </div>
                <div className={styles.headerActions}>
                    <PropertySharePopover
                        iconOnly
                        disabled={isDraft}
                        listing={{
                            id: item.id,
                            title: item.title,
                            locality: item.locality,
                            city: item.city,
                            priceLabel: !hasPrice
                                ? "Price on request"
                                : isRent
                                  ? formatRent(amountInr)
                                  : formatPrice(amountInr),
                            imageSrc: item.imageSrc,
                            configLabel: item.configLabel,
                            propertyTypeLabel: item.propertyTypeLabel,
                            areaSqft: item.areaSqft,
                            bhk: item.bhk,
                            listingKind: isRent ? "rent" : "sale",
                        }}
                    />
                    {!canBookmark ? null : isDraft ? (
                        <InfoTip>
                            <InfoTipTrigger
                                nativeButton={false}
                                render={<span className="inline-flex" tabIndex={0} />}
                            >
                                <IconButton
                                    type="button"
                                    size="md"
                                    aria-label="Save property"
                                    disabled
                                >
                                    <Bookmark aria-hidden size={20} fill="none" />
                                </IconButton>
                            </InfoTipTrigger>
                            <InfoTipContent side="bottom">
                                Publish this property to save it
                            </InfoTipContent>
                        </InfoTip>
                    ) : (
                        <IconButton
                            type="button"
                            size="md"
                            aria-label={saved ? "Unsave property" : "Save property"}
                            aria-pressed={saved}
                            disabled={saving}
                            onClick={() => void toggleSave()}
                        >
                            <Bookmark
                                aria-hidden
                                size={20}
                                fill={saved ? "currentColor" : "none"}
                            />
                        </IconButton>
                    )}
                    {actions}
                </div>
            </header>
            <div className={styles.fullWidthGallery}>
                <PropertyGallery
                    title={item.title}
                    imageSrcs={item.imageSrcs}
                    propertyType={item.propertyTypeLabel}
                    editHref={editHref}
                    navigation={navigation}
                />
            </div>
            <div
                id={navigation ? "property-detail-panel" : undefined}
                role={navigation ? "tabpanel" : undefined}
                aria-labelledby={panelLabelId}
                tabIndex={navigation ? 0 : undefined}
                className={styles.tabPanel}
            >
                {analytics ?? (
                    <div className={styles.bodyGrid}>
                        <PropertyDetailContent
                            item={item}
                            revealAddress={revealAddress}
                            showTitle={!isBrokerListing}
                        />
                        <aside className={styles.rail} aria-label="Property actions">
                            {rail}
                        </aside>
                    </div>
                )}
            </div>
            <div className={styles.mobileBar} data-property-action-bar>
                <div className={styles.mobilePrice}>
                    {hasPrice ? (
                        <PriceWithCommission
                            amountInr={amountInr}
                            isRent={isRent}
                            commissionPercent={item.commissionPercent}
                            commissionAmountInr={item.commissionAmount}
                            audience={audience}
                            size="lg"
                        />
                    ) : (
                        <strong>Price on request</strong>
                    )}
                    <span>{isRent ? "Monthly rent" : "Asking price"}</span>
                </div>
                {mobileAction}
            </div>
        </div>
    );
}

export function PropertyDetailContent({
    item,
    currency,
    revealAddress,
    locationHint = "The exact address is shared once the owner approves you.",
    showTitle = true,
}: {
    item: MyListingItem;
    currency?: Currency;
    revealAddress: boolean;
    locationHint?: string;
    showTitle?: boolean;
}) {
    const [expanded, setExpanded] = useState(false);
    const facts = buildPropertyFacts(item, currency);
    const termKeys = new Set(["securityDeposit", "maintenance", "available"]);
    const propertyFacts = facts.filter((fact) => !termKeys.has(fact.key));
    const terms = facts.filter((fact) => termKeys.has(fact.key));
    const highlights = [
        { key: "bhk", icon: BedDouble, caption: "Configuration" },
        { key: "area", icon: Ruler, caption: "Property area" },
        { key: "bathrooms", icon: Bath, caption: "Bathrooms" },
        { key: "furnishing", icon: Armchair, caption: "Furnishing" },
    ]
        .flatMap(({ key, icon, caption }) => {
            const fact = facts.find((f) => f.key === key);
            return fact ? [{ ...fact, icon, caption }] : [];
        })
        .slice(0, 3);
    const longDescription = item.description.length > 400;
    const publicLocation = [item.locality, item.city, item.state, item.country]
        .filter(Boolean)
        .join(", ");
    // A saved address often already ends with the locality or city
    // ("12 Green Avenue, Andheri West"), so dedupe comma-separated parts —
    // never "Andheri West, Andheri West".
    const seenAddressParts = new Set<string>();
    const address = revealAddress
        ? [
              item.unitNumber,
              item.society,
              item.streetOrRoad,
              item.address,
              item.locality,
              item.city,
              item.state,
              item.country,
          ]
              .flatMap((part) => (part ? part.split(",") : []))
              .map((part) => part.trim())
              .filter((part) => {
                  const key = part.toLowerCase();
                  if (!part || seenAddressParts.has(key)) return false;
                  seenAddressParts.add(key);
                  return true;
              })
              .join(", ")
        : publicLocation;
    // A project or society name pinpoints the building, so it is part of the
    // exact address: hidden until the address itself may be revealed.
    const society = revealAddress ? item.society : "";
    const locationFacts = [
        society
            ? { key: "society", label: "Project or society", value: society, icon: Building2 }
            : null,
        revealAddress && item.unitNumber
            ? { key: "unit", label: "Flat or unit no.", value: item.unitNumber, icon: Home }
            : null,
        revealAddress && item.streetOrRoad
            ? { key: "street", label: "Street or road", value: item.streetOrRoad, icon: Route }
            : null,
        item.city ? { key: "city", label: "City", value: item.city, icon: Map } : null,
        item.state ? { key: "state", label: "State", value: item.state, icon: Map } : null,
        item.country ? { key: "country", label: "Country", value: item.country, icon: Map } : null,
        revealAddress && item.pinCode
            ? { key: "pincode", label: "Pincode", value: item.pinCode, icon: Hash }
            : null,
        revealAddress && item.landmark
            ? { key: "landmark", label: "Nearby landmark", value: item.landmark, icon: Landmark }
            : null,
    ].filter(
        (
            fact,
        ): fact is {
            key: string;
            label: string;
            value: string;
            icon: AppIcon;
        } => fact != null,
    );
    const media = [
        { label: "Property video", embed: parseVideoEmbed(item.videoUrl) },
        { label: "Virtual tour", embed: parseTourEmbed(item.virtualTourUrl) },
    ].filter(({ embed }) => embed !== null);

    return (
        <div className={styles.content}>
            <section className={styles.overview}>
                {showTitle ? (
                    <h2>
                        {item.propertyTypeLabel}
                        {item.locality ? ` in ${item.locality}` : ""}
                    </h2>
                ) : null}
                <p>
                    {item.transactionType === "both"
                        ? "Available for sale and rent"
                        : item.transactionType === "rent"
                          ? "Available for rent"
                          : "Available for sale"}
                    {society ? ` · ${society}` : ""}
                </p>
                <div className={styles.highlights}>
                    {highlights.map(({ key, value, caption, icon: Icon }) => (
                        <div key={key} className={styles.highlight}>
                            <Icon size={24} strokeWidth={1.5} aria-hidden />
                            <strong>{value}</strong>
                            <span>{caption}</span>
                        </div>
                    ))}
                </div>
            </section>
            {media.length > 0 ? (
                <section className={styles.section}>
                    <h2>Explore the property</h2>
                    <div className={styles.mediaPreviews}>
                        {media.map(({ label, embed }) =>
                            embed ? (
                                <figure key={label} className={styles.mediaPreview}>
                                    <iframe
                                        title={label}
                                        src={embed.embedUrl}
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                                        allowFullScreen
                                        loading="lazy"
                                        referrerPolicy="strict-origin-when-cross-origin"
                                    />
                                    <figcaption>
                                        <span>{label}</span>
                                        <Button
                                            variant="link"
                                            size="sm"
                                            nativeButton={false}
                                            render={
                                                <a
                                                    href={embed.sourceUrl}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                />
                                            }
                                            aria-label={`Open ${label.toLowerCase()} in a new tab`}
                                        >
                                            Open
                                            <ExternalLink size={16} aria-hidden />
                                        </Button>
                                    </figcaption>
                                </figure>
                            ) : null,
                        )}
                    </div>
                </section>
            ) : null}
            {item.description.trim() ? (
                <section className={styles.section}>
                    <h2>About this property</h2>
                    <p
                        id={`description-${item.id}`}
                        className={cn(
                            styles.description,
                            longDescription && !expanded && "line-clamp-6",
                        )}
                    >
                        {item.description}
                    </p>
                    {longDescription ? (
                        <Button
                            type="button"
                            variant="link"
                            className={styles.readMore}
                            aria-expanded={expanded}
                            aria-controls={`description-${item.id}`}
                            onClick={() => setExpanded(!expanded)}
                        >
                            {expanded ? "Show less" : "Show more"}
                            <ChevronRight size={16} aria-hidden />
                        </Button>
                    ) : null}
                </section>
            ) : null}
            <section className={styles.section}>
                <h2>A closer look</h2>
                <PropertyFactsList facts={propertyFacts} />
            </section>
            {terms.length > 0 ? (
                <section className={styles.section}>
                    <h2>Costs & availability</h2>
                    <PropertyFactsList facts={terms} />
                </section>
            ) : null}
            {item.amenities.length > 0 ? (
                <section className={styles.section}>
                    <h2>What this property offers</h2>
                    <ul className={styles.amenities}>
                        {item.amenities.map((amenity) => {
                            const Icon =
                                AMENITY_ICONS[amenity.toLowerCase().replace(/[\s/]+/g, "_")] ??
                                Check;
                            return (
                                <li className={styles.amenity} key={amenity}>
                                    <Icon size={22} strokeWidth={1.5} aria-hidden />
                                    {amenityLabel(amenity)}
                                </li>
                            );
                        })}
                    </ul>
                </section>
            ) : null}
            {propertyDetailFieldVisible(item, "details.commercial.suitableFor") &&
            item.suitableFor.length > 0 ? (
                <section className={styles.section}>
                    <h2>Suitable for</h2>
                    <ul className={styles.amenities}>
                        {item.suitableFor.map((use) => (
                            <li key={use} className={styles.amenity}>
                                <Check size={22} strokeWidth={1.5} aria-hidden />
                                {amenityLabel(use)}
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
            {propertyDetailFieldVisible(item, "location.nearbyPlaces") &&
            item.nearbyPlaces.length > 0 ? (
                <section className={styles.section}>
                    <h2>Nearby places</h2>
                    <ul className={styles.nearby}>
                        {item.nearbyPlaces.map((place) => (
                            <li key={place}>
                                <span className={styles.nearbyIcon} aria-hidden>
                                    {NEARBY_PLACE_ICONS[place] ?? NEARBY_PLACE_FALLBACK_ICON}
                                </span>
                                <span>
                                    {NEARBY_PLACE_TYPE_OPTIONS.find(
                                        (option) => option.value === place,
                                    )?.label ?? toLabel(place)}
                                </span>
                            </li>
                        ))}
                    </ul>
                </section>
            ) : null}
            <section className={styles.section}>
                <h2>Location</h2>
                <div className={styles.address}>
                    <div>
                        <div className={styles.addressLabel}>
                            <MapPin size={24} strokeWidth={1.75} aria-hidden />
                            <span>{revealAddress ? "Full address" : "Area"}</span>
                        </div>
                        <p>
                            {address || "Location not added"}
                            {revealAddress && item.pinCode ? `, ${item.pinCode}` : ""}
                        </p>
                    </div>
                </div>
                {locationFacts.length > 0 ? (
                    <dl className={styles.locationFacts}>
                        {locationFacts.map(({ key, label, value, icon: Icon }) => (
                            <div key={key} className={styles.locationFact}>
                                <dt>
                                    <Icon size={18} strokeWidth={1.5} aria-hidden />
                                    {label}
                                </dt>
                                <dd>{value}</dd>
                            </div>
                        ))}
                    </dl>
                ) : null}
                {/* Hint closes the section so the location details stay one group. */}
                {!revealAddress && locationHint ? (
                    <p className={styles.locationHint}>
                        <Lock size={18} strokeWidth={1.75} aria-hidden />
                        <span>{locationHint}</span>
                    </p>
                ) : null}
            </section>
        </div>
    );
}
