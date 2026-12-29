"use client";

import { useState } from "react";

import { formatPhoneIn, formatTelUrl, formatWhatsAppUrl } from "@/lib/format/phone";
import type { PropertyBroker } from "@/lib/format/property-brokers";

import { AttachedBrokersRow } from "@/components/shared/attached-people-row";
import { ContactName } from "@/components/shared/contact-name";
import {
    CallIcon,
    Eye,
    EyeOff,
    Inbox,
    Lock,
    Pencil,
    RotateCcw,
    Trash2,
    WhatsAppIcon,
} from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";
import { WorkflowLink as Link } from "@/components/shared/workflow-link";
import { Button } from "@/components/ui/button";

import { AttachExclusiveOwnerModal } from "../your-listings/attach-exclusive-owner-modal";
import type { MyListingItem } from "../your-listings/types";

import { listedAgoLabel } from "./property-detail-facts";
import { PropertyPriceBlock } from "./property-price-block";

import styles from "./property-detail.module.css";

export type PropertyActionRailProps = {
    item: MyListingItem;
    portal: "owner" | "broker";
    busy: boolean;
    onTogglePublish: () => void;
    onRequestDelete: () => void;
    /** Sold listings only: opens the confirm to put it back on the market. */
    onRequestRelist?: () => void;
    editHref: string;
    requestsHref?: string;
    brokers?: PropertyBroker[];
    brokersState?: "loading" | "ready" | "error";
    onRetryBrokers?: () => void;
    onOwnerAttached?: () => void;
};

export function PropertyActionRail({
    item,
    portal,
    busy,
    onTogglePublish,
    onRequestDelete,
    onRequestRelist,
    editHref,
    requestsHref,
    brokers = [],
    brokersState = "ready",
    onRetryBrokers,
    onOwnerAttached,
}: PropertyActionRailProps) {
    const [ownerAttachOpen, setOwnerAttachOpen] = useState(false);
    const isOwner = portal === "owner";
    const isPublished = item.status === "published";
    // A number saved with its country code ("+1 305…") is kept as written;
    // stripping the plus would make it read as an Indian mobile.
    const ownerPhone = item.ownerPhoneDigits?.trim();
    const phone = ownerPhone?.startsWith("+") ? ownerPhone : ownerPhone?.replace(/\D/g, "");
    return (
        <>
            <section className={styles.actionCard}>
                <div className={styles.price}>
                    <p className={styles.priceLabel}>
                        {item.transactionType === "rent" ? "Monthly rent" : "Asking price"}
                    </p>
                    <PropertyPriceBlock item={item} audience={portal} compact />
                </div>
                {isOwner ? (
                    <>
                        <div className="flex items-center gap-2">
                            {isPublished ? (
                                <Eye size={20} aria-hidden />
                            ) : (
                                <EyeOff size={20} aria-hidden />
                            )}
                            <h2 className={styles.actionTitle}>
                                {item.isSold
                                    ? "Property sold"
                                    : isPublished
                                      ? "Your listing is live"
                                      : item.status === "draft"
                                        ? "Your listing is a draft"
                                        : "Your listing is unpublished"}
                            </h2>
                        </div>
                        <p className={styles.actionDescription}>
                            {item.isSold
                                ? "This property is no longer available in Marketplace."
                                : isPublished
                                  ? "Brokers can discover your property and ask to represent it."
                                  : "Publish it when you're ready for broker requests."}
                        </p>
                        <div className={styles.actionButtons}>
                            {!item.isSold ? (
                                <Button
                                    size="lg"
                                    disabled={busy}
                                    loading={busy}
                                    variant={isPublished ? "outline" : "accent"}
                                    onClick={onTogglePublish}
                                >
                                    {isPublished ? "Unpublish property" : "Publish property"}
                                </Button>
                            ) : null}
                            {requestsHref ? (
                                <Button
                                    size="lg"
                                    variant="outline"
                                    nativeButton={false}
                                    render={<Link href={requestsHref} />}
                                >
                                    <Inbox size={18} aria-hidden />
                                    Broker requests
                                    {item.inboundRequestCount > 0
                                        ? ` (${item.inboundRequestCount})`
                                        : ""}
                                </Button>
                            ) : null}
                        </div>
                        <p className={styles.railNote}>
                            <Lock size={14} aria-hidden />
                            You choose which brokers can represent this property.
                        </p>
                    </>
                ) : (
                    <>
                        <h2 className={styles.actionTitle}>
                            {item.isSold ? "Property sold" : "Your custom property"}
                        </h2>
                        <p className={styles.actionDescription}>
                            {item.isSold
                                ? "This exclusive listing is sold. Open deals on it were closed."
                                : item.visibility === "marketplace"
                                  ? "Manage the property details and the owner linked to this listing."
                                  : "A private listing in My listings. Keep its details up to date as you work the deal."}
                        </p>
                        <div className={styles.actionButtons}>
                            {!item.isSold ? (
                                <Button
                                    variant="accent"
                                    size="lg"
                                    nativeButton={false}
                                    render={<Link href={editHref} />}
                                >
                                    <Pencil size={18} aria-hidden />
                                    Edit property
                                </Button>
                            ) : onRequestRelist ? (
                                // A sale that fell through: the only way back to
                                // the market for an exclusive listing.
                                <Button
                                    type="button"
                                    variant="accent"
                                    size="lg"
                                    disabled={busy}
                                    onClick={onRequestRelist}
                                >
                                    <RotateCcw size={18} aria-hidden />
                                    Put back on market
                                </Button>
                            ) : null}
                        </div>
                    </>
                )}
            </section>
            {isOwner ? (
                <section className={styles.peopleCard}>
                    <h2>Brokers attached</h2>
                    {brokersState === "loading" ? (
                        <div
                            className={styles.peopleLoading}
                            aria-label="Loading attached brokers"
                        />
                    ) : brokersState === "error" ? (
                        <div className={styles.peopleEmpty}>
                            <p>Couldn&apos;t load attached brokers.</p>
                            {onRetryBrokers ? (
                                <Button type="button" variant="link" onClick={onRetryBrokers}>
                                    Try again
                                </Button>
                            ) : null}
                        </div>
                    ) : brokers.length > 0 ? (
                        <AttachedBrokersRow brokers={brokers} />
                    ) : (
                        <p className={styles.peopleEmpty}>
                            No broker is representing this property yet.
                        </p>
                    )}
                </section>
            ) : null}
            {!isOwner ? (
                <section className={styles.contact}>
                    <h2>Property owner</h2>
                    <div className={styles.contactIdentity}>
                        <UserAvatar
                            name={item.ownerName || "Owner"}
                            imageUrl={item.ownerAvatarUrl ?? undefined}
                            size="md"
                        />
                        <div>
                            <strong>
                                {item.ownerName ? (
                                    <ContactName
                                        name={item.ownerName}
                                        contactId={item.ownerId}
                                        contactType="owner"
                                        isDeleted={item.isOwnerDeleted}
                                    />
                                ) : item.isOwnerDeleted ? (
                                    "Deleted owner"
                                ) : (
                                    "No owner linked yet"
                                )}
                            </strong>
                            <p>
                                {phone
                                    ? formatPhoneIn(phone)
                                    : item.isOwnerDeleted
                                      ? item.isSold
                                          ? "Restore them in Clients to see their number."
                                          : "Attach another owner, or restore them in Clients."
                                      : item.ownerName
                                        ? "Add owner details by editing this property."
                                        : "Attach an existing owner or create one."}
                            </p>
                        </div>
                    </div>
                    {phone ? (
                        <div className={styles.contactActions}>
                            <Button
                                data-cta="whatsapp"
                                variant="outline"
                                size="md"
                                nativeButton={false}
                                render={
                                    <a
                                        href={formatWhatsAppUrl(phone)}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    />
                                }
                            >
                                <WhatsAppIcon size={17} aria-hidden />
                                WhatsApp
                            </Button>
                            <Button
                                data-cta="call"
                                variant="outline"
                                size="md"
                                nativeButton={false}
                                render={<a href={formatTelUrl(phone)} />}
                            >
                                <CallIcon size={17} aria-hidden />
                                Call
                            </Button>
                        </div>
                    ) : !item.isSold && !item.ownerName ? (
                        <div className={styles.contactActions}>
                            <Button
                                type="button"
                                variant="outline"
                                size="md"
                                onClick={() => setOwnerAttachOpen(true)}
                            >
                                Attach or create owner
                            </Button>
                        </div>
                    ) : null}
                    <AttachExclusiveOwnerModal
                        open={ownerAttachOpen}
                        onOpenChange={setOwnerAttachOpen}
                        listing={item}
                        onAttached={onOwnerAttached}
                    />
                </section>
            ) : null}
            <section className={styles.management} aria-label="Listing management">
                <div className={styles.managementRow}>
                    <span>Added</span>
                    <strong>{listedAgoLabel(item.listedDaysAgo)}</strong>
                </div>
                {isOwner && !item.isSold ? (
                    <div className={styles.secondaryActions}>
                        <Button
                            variant="outline"
                            nativeButton={false}
                            render={<Link href={editHref} />}
                        >
                            <Pencil size={17} aria-hidden />
                            Edit property
                        </Button>
                    </div>
                ) : null}
                {/* A sold property is a record of a closed sale: it can't be deleted. */}
                {!item.isSold ? (
                    <div className={styles.deleteArea}>
                        <Button
                            type="button"
                            variant="destructive"
                            size="lg"
                            className="inline-full"
                            disabled={busy}
                            onClick={onRequestDelete}
                        >
                            <Trash2 size={18} strokeWidth={1.75} aria-hidden />
                            Delete property
                        </Button>
                    </div>
                ) : null}
            </section>
        </>
    );
}
