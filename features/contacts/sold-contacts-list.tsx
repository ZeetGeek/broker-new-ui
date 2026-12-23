"use client";

import { useMemo } from "react";
import Link from "next/link";

import { useQuery } from "@tanstack/react-query";
import { parsePhoneNumberFromString } from "libphonenumber-js/max";

import { pipelineApi } from "@/lib/api/pipeline";
import { formatPersonName } from "@/lib/format/person-name";
import { formatTelUrl, formatWhatsAppUrl } from "@/lib/format/phone";
import { formatPropertyCardName } from "@/lib/format/property-card-name";

import { EmptyStateAction } from "@/components/empty-state";
import { DateDisplay } from "@/components/shared/date-display";
import { EmptyState } from "@/components/shared/empty-state";
import {
    AlertCircle,
    BadgeCheck,
    CallIcon,
    ChevronRight,
    MapPin,
    RefreshCw,
    Search,
    WhatsAppIcon,
} from "@/components/shared/icons";
import { PhoneNumber } from "@/components/shared/phone-number";
import { Price } from "@/components/shared/price";
import { PropertyCoverImage } from "@/components/shared/property-cover-image";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { ContactsSkeleton } from "@/features/contacts/contacts-skeleton";
import { type DealItem, DEFAULT_DEALS_FILTERS } from "@/features/pipeline/types";

type SoldSide = "buyer" | "owner";

type SoldPerson = {
    key: string;
    name: string;
    avatarUrl?: string;
    phoneDigits?: string;
    deals: DealItem[];
    latestAt: number;
};

function resolvedTime(deal: DealItem): number {
    const at = Date.parse(deal.resolvedAt ?? "");
    return Number.isFinite(at) ? at : 0;
}

/** One card per person, newest sale first; each card lists every closed deal. */
function groupByPerson(deals: DealItem[], side: SoldSide): SoldPerson[] {
    const people = new Map<string, SoldPerson>();
    for (const deal of deals) {
        const person =
            side === "buyer"
                ? {
                      key: deal.buyer.id,
                      name: deal.buyer.name,
                      avatarUrl: deal.buyer.avatarUrl,
                      phoneDigits: deal.buyer.phoneDigits,
                  }
                : {
                      key: deal.owner.id || `name:${deal.owner.name}`,
                      name: deal.owner.name,
                      avatarUrl: deal.owner.avatarUrl,
                      // Consent-gated: only present while the owner allows it.
                      phoneDigits: deal.owner.phoneDigits,
                  };
        const entry = people.get(person.key) ?? { ...person, deals: [], latestAt: 0 };
        entry.deals.push(deal);
        entry.latestAt = Math.max(entry.latestAt, resolvedTime(deal));
        people.set(person.key, entry);
    }
    for (const entry of people.values()) {
        entry.deals.sort((a, b) => resolvedTime(b) - resolvedTime(a));
    }
    return [...people.values()].sort((a, b) => b.latestAt - a.latestAt);
}

function matchesSearch(deal: DealItem, needle: string): boolean {
    if (!needle) return true;
    const haystack = [
        deal.buyer.name,
        deal.buyer.phoneDigits,
        deal.owner.name,
        deal.owner.phoneDigits,
        deal.property.title,
        deal.property.locality,
        deal.property.city,
        deal.property.propertyTypeLabel,
    ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
    return needle
        .toLowerCase()
        .split(/\s+/)
        .every((word) => haystack.includes(word));
}

function summaryLine(person: SoldPerson, side: SoldSide): string {
    const rented = person.deals.filter((deal) => deal.property.isRent).length;
    const sold = person.deals.length - rented;
    const noun = (n: number) => (n === 1 ? "property" : "properties");
    const parts =
        side === "buyer"
            ? [
                  sold ? `Bought ${sold} ${noun(sold)}` : null,
                  rented ? `Rented ${rented} ${noun(rented)}` : null,
              ]
            : [
                  sold ? `Sold ${sold} ${noun(sold)}` : null,
                  rented ? `Rented out ${rented} ${noun(rented)}` : null,
              ];
    return parts.filter(Boolean).join(" · ");
}

function closedLabel(isRent: boolean, side: SoldSide): string {
    if (side === "buyer") return isRent ? "Rented" : "Bought";
    return isRent ? "Rented out" : "Sold";
}

/** Badge for the whole card: one kind of deal, or both. */
function personBadge(person: SoldPerson, side: SoldSide) {
    const rented = person.deals.filter((deal) => deal.property.isRent).length;
    if (rented === 0) return { label: closedLabel(false, side), color: "emerald" as const };
    if (rented === person.deals.length)
        return { label: closedLabel(true, side), color: "orange" as const };
    return {
        label: side === "buyer" ? "Bought and rented" : "Sold and rented out",
        color: "purple" as const,
    };
}

function SoldDealBlock({ deal, side }: { deal: DealItem; side: SoldSide }) {
    const other = side === "buyer" ? deal.owner : deal.buyer;
    const amount = deal.closedAmountInr ?? deal.property.amountInr;
    const title =
        formatPropertyCardName(deal.property.propertyTypeLabel, deal.property.areaSqft) ||
        deal.property.title;
    const place = [deal.property.locality, deal.property.city].filter(Boolean).join(", ");
    const cover = deal.property.imageSrcs?.[0] ?? deal.property.imageSrc;
    return (
        <div className="flex flex-col gap-4 min-inline-0">
            <div className="flex flex-col gap-1.5">
                <p className="body-xs font-semibold text-ink-muted">Property</p>
                <div className="flex items-center gap-3 min-inline-0">
                    <PropertyCoverImage
                        src={cover}
                        alt=""
                        size={48}
                        sizes="48px"
                        propertyType={deal.property.propertyTypeLabel}
                    />
                    <div className="flex-1 min-inline-0">
                        <p className="body-sm font-semibold wrap-anywhere text-ink">{title}</p>
                        {place ? (
                            <p className="body-xs mbs-0.5 flex items-start gap-1 text-ink-muted">
                                <MapPin
                                    aria-hidden
                                    className="mbs-px shrink-0 block-3.5 inline-3.5"
                                />
                                <span className="wrap-anywhere min-inline-0">{place}</span>
                            </p>
                        ) : null}
                    </div>
                </div>
            </div>
            <dl className="relative grid grid-cols-1 gap-4 min-inline-0 @[18rem]/sold-card:grid-cols-2 @[18rem]/sold-card:after:pointer-events-none @[18rem]/sold-card:after:absolute @[18rem]/sold-card:after:inset-y-0 @[18rem]/sold-card:after:inset-s-1/2 @[18rem]/sold-card:after:bg-border-warm @[18rem]/sold-card:after:inline-px">
                <div className="flex flex-col gap-1 min-inline-0">
                    <dt className="body-xs font-semibold text-ink-muted">
                        {deal.property.isRent ? "Rented for" : "Sold for"}
                    </dt>
                    <dd className="body tabular font-bold wrap-break-word text-brand-text">
                        {amount > 0 ? (
                            <Price amountInr={amount} isRent={deal.property.isRent} />
                        ) : (
                            <span className="body-sm font-medium text-ink-muted">
                                Price not added
                            </span>
                        )}
                    </dd>
                    {deal.resolvedAt ? (
                        <dd className="body-xs text-ink-muted">
                            <DateDisplay date={new Date(deal.resolvedAt)} />
                        </dd>
                    ) : null}
                </div>
                <div className="flex flex-col gap-1 min-inline-0 @[18rem]/sold-card:ps-4">
                    <dt className="body-xs font-semibold text-ink-muted">
                        {side === "buyer" ? "Owner" : "Client"}
                    </dt>
                    <dd className="flex items-center gap-2 min-inline-0">
                        <UserAvatar
                            name={other.name}
                            imageUrl={other.avatarUrl}
                            size="xs"
                            className="shrink-0"
                        />
                        <span className="body-sm font-semibold wrap-anywhere text-ink">
                            {formatPersonName(other.name)}
                        </span>
                    </dd>
                </div>
            </dl>
            <Button
                variant="outline"
                nativeButton={false}
                render={
                    <Link
                        href={`/broker/pipeline/${encodeURIComponent(deal.id)}`}
                        prefetch={false}
                        aria-label={`Open the ${title} deal`}
                    />
                }
                className="gap-2 border-dashed border-brand/40 font-semibold text-brand-text shadow-none inline-full min-block-11 hover:border-brand hover:bg-brand-soft/30 hover:text-brand-text"
            >
                View deal
                <ChevronRight aria-hidden />
            </Button>
        </div>
    );
}

function SoldPersonCard({ person, side }: { person: SoldPerson; side: SoldSide }) {
    const name = formatPersonName(person.name);
    const badge = personBadge(person, side);
    const canContact = Boolean(
        person.phoneDigits && parsePhoneNumberFromString(person.phoneDigits, "IN")?.isValid(),
    );
    return (
        <div className="@container/sold-card flex flex-col inline-full min-inline-0">
            <article
                aria-label={name}
                className="flex flex-col rounded-card border border-border-warm bg-surface p-4 shadow-md min-inline-0 @[22rem]/sold-card:p-5"
            >
                <div className="mbe-3 flex items-center justify-between gap-2">
                    <Badge
                        color={badge.color}
                        className="wrap-anywhere whitespace-normal min-inline-0"
                    >
                        {badge.label}
                    </Badge>
                </div>
                <header className="flex items-center gap-3 min-inline-0">
                    <UserAvatar
                        name={person.name}
                        imageUrl={person.avatarUrl}
                        size="card"
                        framed={false}
                        className="shrink-0 border-2 border-white shadow-sm"
                    />
                    <div className="flex-1 min-inline-0">
                        <h3 className="body font-semibold wrap-anywhere text-ink">{name}</h3>
                        {person.deals.length > 1 ? (
                            <p className="body-sm mbs-0.5 text-ink-muted">
                                {summaryLine(person, side)}
                            </p>
                        ) : person.phoneDigits ? (
                            <PhoneNumber
                                phoneDigits={person.phoneDigits}
                                className="body-sm mbs-0.5 block text-ink-muted"
                            />
                        ) : null}
                    </div>
                </header>
                <div className="flex flex-col divide-y divide-border-warm py-4">
                    {person.deals.map((deal) => (
                        <div key={deal.id} className="py-4 first:pbs-0 last:pbe-0">
                            <SoldDealBlock deal={deal} side={side} />
                        </div>
                    ))}
                </div>
                {canContact && person.phoneDigits ? (
                    <footer className="mbs-auto grid grid-cols-1 gap-2 border-bs border-border-warm pbs-3 @[16rem]/sold-card:grid-cols-2">
                        <Button
                            data-cta="whatsapp"
                            size="md"
                            variant="accent"
                            className="px-2 font-semibold inline-full min-block-11 min-inline-0"
                            nativeButton={false}
                            render={
                                <a
                                    href={formatWhatsAppUrl(person.phoneDigits)}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Message ${name} on WhatsApp`}
                                />
                            }
                        >
                            <WhatsAppIcon aria-hidden /> WhatsApp
                        </Button>
                        <Button
                            data-cta="call"
                            size="md"
                            variant="outline"
                            className="px-2 font-semibold inline-full min-block-11 min-inline-0"
                            nativeButton={false}
                            render={
                                <a
                                    href={formatTelUrl(person.phoneDigits)}
                                    aria-label={`Call ${name}`}
                                />
                            }
                        >
                            <CallIcon aria-hidden /> Call
                        </Button>
                    </footer>
                ) : null}
            </article>
        </div>
    );
}

/**
 * The Sold view of Clients or Owners: everyone on a completed deal. Built from
 * the same closed deals as Pipeline → Completed deals, so nothing is re-entered.
 */
export function SoldContactsList({
    type,
    search,
    onClearSearch,
}: {
    type: SoldSide;
    search: string;
    onClearSearch: () => void;
}) {
    const query = useQuery({
        queryKey: ["contacts", "sold"],
        queryFn: ({ signal }) => pipelineApi.list(DEFAULT_DEALS_FILTERS, signal),
        select: (result) => result.items.filter((deal) => deal.status === "closed"),
    });
    const needle = search.trim();
    const people = useMemo(
        () =>
            groupByPerson(
                (query.data ?? []).filter((deal) => matchesSearch(deal, needle)),
                type,
            ),
        [query.data, needle, type],
    );

    if (query.isPending) return <ContactsSkeleton variant={type} />;

    if (query.isError) {
        return (
            <EmptyState
                size="page"
                variant="error"
                icon={AlertCircle}
                heading="Couldn’t load your closed deals"
                description="Check your internet and try again."
            >
                <EmptyStateAction
                    label="Try again"
                    icon={RefreshCw}
                    onClick={() => void query.refetch()}
                />
            </EmptyState>
        );
    }

    if (people.length === 0) {
        return needle ? (
            <EmptyState
                size="page"
                variant="filtered"
                icon={Search}
                heading="No closed deals match your search"
                description="Try another name, phone number or area."
            >
                <EmptyStateAction label="Clear search" icon={Search} onClick={onClearSearch} />
            </EmptyState>
        ) : (
            <div className="flex items-center rounded-card border border-border-warm bg-surface p-3 min-block-80 sm:p-4 sm:min-block-96">
                <EmptyState
                    size="card"
                    icon={BadgeCheck}
                    heading="No closed deals yet"
                    description={`When you mark a deal as sold or rented in Pipeline, its ${type === "buyer" ? "client" : "owner"} shows here with the property and price.`}
                />
            </div>
        );
    }

    return (
        <ul
            aria-label={`${type === "buyer" ? "Clients" : "Owners"} from closed deals`}
            className="grid grid-cols-1 items-stretch gap-4 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4"
        >
            {people.map((person) => (
                <li key={person.key} className="flex min-inline-0">
                    <SoldPersonCard person={person} side={type} />
                </li>
            ))}
        </ul>
    );
}
