import { DEFAULT_CURRENCY } from "@/lib/format/currency";
import { toLegacyAmountFields } from "@/lib/format/listing-availability";
import { formatPrice, formatRent } from "@/lib/format/price";
import { type SharedProperty, sharedPropertyLocation } from "@/lib/seo/shared-property";

import { Clock, MapPin, MessageCircle } from "@/components/shared/icons";
import { PropertySharePopover } from "@/components/shared/property-share-popover";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";

import { listedAgoLabel } from "@/features/properties/property-detail/property-detail-facts";
import { PropertyDetailContent } from "@/features/properties/property-detail/property-detail-layout";
import { PropertyGallery } from "@/features/properties/property-detail/property-gallery";
import { PropertyPriceBlock } from "@/features/properties/property-detail/property-price-block";

import { PublicPropertyShell } from "./public-property-shell";

import styles from "@/features/properties/property-detail/property-detail.module.css";

export function PublicPropertyPage({ property }: { property: SharedProperty }) {
    const { item, sold, listedBy } = property;
    const currency = property.currency?.code ? property.currency : DEFAULT_CURRENCY;
    const { amountInr, isRent } = toLegacyAmountFields(item);
    const name = listedBy?.name?.trim();
    const location = sharedPropertyLocation(item);
    return (
        <PublicPropertyShell>
            <div className={`${styles.page} ${styles.publicPage}`}>
                <header className={styles.header}>
                    <div className={styles.headerContent}>
                        <h1 className={styles.publicTitle}>{item.title}</h1>
                        <div className={styles.propertyMeta}>
                            {location ? (
                                <span className={styles.location}>
                                    <MapPin size={18} strokeWidth={1.75} aria-hidden />
                                    {location}
                                </span>
                            ) : null}
                            <Badge
                                color={
                                    sold
                                        ? "stone"
                                        : item.transactionType === "rent"
                                          ? "orange"
                                          : "emerald"
                                }
                            >
                                {sold
                                    ? "Sold"
                                    : item.transactionType === "both"
                                      ? "For sale & rent"
                                      : item.transactionType === "rent"
                                        ? "For rent"
                                        : "For sale"}
                            </Badge>
                            <span className={styles.listed}>
                                <Clock size={15} aria-hidden />
                                Listed {listedAgoLabel(item.listedDaysAgo).toLowerCase()}
                            </span>
                        </div>
                    </div>
                    <div className={styles.headerActions}>
                        <PropertySharePopover
                            iconOnly
                            listing={{
                                id: item.id,
                                title: item.title,
                                locality: item.locality,
                                city: item.city,
                                priceLabel:
                                    (isRent ? item.rentAmountInr : item.saleAmountInr) == null
                                        ? "Price on request"
                                        : isRent
                                          ? formatRent(amountInr, currency)
                                          : formatPrice(amountInr, currency),
                                imageSrc: item.imageSrc,
                                propertyTypeLabel: item.propertyTypeLabel,
                                configLabel: item.configLabel,
                                areaSqft: item.areaSqft,
                                bhk: item.bhk,
                                listingKind: isRent ? "rent" : "sale",
                            }}
                        />
                    </div>
                </header>
                <div className={styles.fullWidthGallery}>
                    <PropertyGallery
                        title={item.title}
                        imageSrcs={item.imageSrcs}
                        propertyType={item.propertyTypeLabel}
                    />
                </div>
                <div className={styles.bodyGrid}>
                    <PropertyDetailContent
                        item={item}
                        currency={currency}
                        revealAddress={false}
                        locationHint="For the exact address or a viewing, contact the person who shared this property with you."
                    />
                    <aside className={styles.rail} aria-label="Property price and enquiries">
                        <section className={styles.actionCard}>
                            <p className={styles.priceLabel}>
                                {item.transactionType === "rent" ? "Monthly rent" : "Asking price"}
                            </p>
                            <PropertyPriceBlock
                                item={item}
                                currency={currency}
                                compact
                                hideCommission
                            />
                            {sold ? (
                                <p className={styles.publicNotice}>
                                    This property has been sold. Ask the person who shared it about
                                    other available properties.
                                </p>
                            ) : null}
                        </section>
                        <section className={styles.contact}>
                            <h2>Interested in this property?</h2>
                            {name ? (
                                <div className={styles.contactIdentity}>
                                    <UserAvatar
                                        name={name}
                                        imageUrl={listedBy?.avatarUrl ?? undefined}
                                        size="md"
                                    />
                                    <div>
                                        <strong>{name}</strong>
                                        <p>
                                            {listedBy?.type === "broker"
                                                ? "Listed by a broker"
                                                : "Listed by the owner"}
                                        </p>
                                    </div>
                                </div>
                            ) : null}
                            <div className={styles.publicEnquiry}>
                                <MessageCircle size={22} strokeWidth={1.75} aria-hidden />
                                <p>
                                    Reply to the person who sent you this link to ask a question or
                                    arrange a viewing.
                                </p>
                            </div>
                        </section>
                    </aside>
                </div>
            </div>
        </PublicPropertyShell>
    );
}
