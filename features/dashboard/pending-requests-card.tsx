"use client";

import Link from "next/link";

import type { DashboardOwnerBrokerRequest } from "@/lib/api/dashboard";
import { formatRelativePast, parseApiInstant } from "@/lib/format/date";
import { ownerBrokersHref, ownerPropertyDetailHref } from "@/lib/routes/owner";
import { cn } from "@/lib/utils";

import { EmptyStateAction } from "@/components/empty-state";
import { CardLink } from "@/components/shared/card-link";
import { EmptyState } from "@/components/shared/empty-state";
import { Check, Inbox, Search, X } from "@/components/shared/icons";
import { InfoTip, InfoTipContent, InfoTipTrigger } from "@/components/shared/info-tip";
import { UserAvatar } from "@/components/shared/user-avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { FEATURE_RERA_VERIFICATION } from "@/config/index";

import { CardLabel } from "./card-label";
import { DASHBOARD_CARD_SHELL, DASHBOARD_CARD_SHELL_EMPTY } from "./card-shell";
import { DigitPopIn } from "./digit-pop-in";

const REQUESTS_INFO = "Brokers asking to represent one of your properties.";

export type PendingRequestsCardProps = {
    requests: DashboardOwnerBrokerRequest[];
    pendingCount: number;
    busyId: string | null;
    onRespond: (id: string, status: "accepted" | "rejected") => void;
    className?: string;
};

function PendingRequestRow({
    request,
    busy,
    onRespond,
}: {
    request: DashboardOwnerBrokerRequest;
    busy: boolean;
    onRespond: (status: "accepted" | "rejected") => void;
}) {
    const createdAt = request.createdAt ? parseApiInstant(request.createdAt) : null;
    const brokerLabel = request.brokerDisplayName || request.brokerName || "Broker";
    const relativeLabel = createdAt ? formatRelativePast(createdAt, new Date()) : null;

    return (
        <li
            data-linked-card
            className={cn(
                "flex items-center gap-3 border-be border-border-warm py-3 last:border-be-0",
                busy && "opacity-70",
            )}
        >
            <CardLink
                href={ownerPropertyDetailHref(request.propertyId)}
                label={`Open ${request.propertyTitle}`}
            />
            <UserAvatar
                name={brokerLabel}
                imageUrl={request.brokerAvatarUrl ?? undefined}
                size="sm"
            />

            <div className="flex flex-1 flex-col gap-0.5 min-inline-0">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 min-inline-0">
                    <p data-card-title className="body truncate font-semibold text-ink">
                        {brokerLabel}
                    </p>
                    {/* Verification badge temporarily hidden. */}
                    {FEATURE_RERA_VERIFICATION && request.brokerVerified ? (
                        <Badge variant="brand" className="shrink-0">
                            Verified
                        </Badge>
                    ) : null}
                    {request.brokerIsAgency ? (
                        <Badge color="indigo" className="shrink-0">
                            Agency
                        </Badge>
                    ) : null}
                </div>

                <Link
                    href={ownerPropertyDetailHref(request.propertyId)}
                    className="
                      body-sm truncate font-medium text-brand underline-offset-4
                      hover:underline
                    "
                >
                    {request.propertyTitle}
                </Link>

                {request.message ? (
                    <p className="body-sm line-clamp-1 text-pretty text-ink-muted">
                        {request.message}
                    </p>
                ) : null}

                {relativeLabel ? (
                    <time className="body-xs text-ink-subtle" dateTime={createdAt?.toISOString()}>
                        {relativeLabel}
                    </time>
                ) : null}
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
                <Button
                    type="button"
                    size="sm"
                    variant="accent"
                    loading={busy}
                    onClick={() => onRespond("accepted")}
                    className="px-2.5"
                >
                    {!busy ? (
                        <Check aria-hidden className="block-3.5 inline-3.5" strokeWidth={2} />
                    ) : null}
                    Accept
                </Button>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={busy}
                    onClick={() => onRespond("rejected")}
                    className="px-2.5"
                >
                    <X aria-hidden className="block-3.5 inline-3.5" strokeWidth={2} />
                    Cancel
                </Button>
            </div>
        </li>
    );
}

function EmptyRequests({ className }: { className?: string }) {
    return (
        <section
            className={cn(DASHBOARD_CARD_SHELL_EMPTY, className)}
            aria-labelledby="owner-requests-heading"
        >
            <CardLabel info={REQUESTS_INFO}>
                <span id="owner-requests-heading">Pending requests</span>
            </CardLabel>
            <EmptyState
                icon={Inbox}
                heading="No pending requests"
                description="When a broker asks to represent a listing, it shows up here."
            >
                <EmptyStateAction label="Browse brokers" icon={Search} href={ownerBrokersHref()} />
            </EmptyState>
        </section>
    );
}

export function PendingRequestsCard({
    requests,
    pendingCount,
    busyId,
    onRespond,
    className,
}: PendingRequestsCardProps) {
    if (requests.length === 0) {
        return <EmptyRequests className={className} />;
    }

    return (
        <section
            className={cn(DASHBOARD_CARD_SHELL, className)}
            aria-labelledby="owner-requests-heading"
        >
            <div className="flex shrink-0 items-start justify-between gap-3">
                <CardLabel info={REQUESTS_INFO}>
                    <span id="owner-requests-heading">Pending requests</span>
                </CardLabel>
                <InfoTip>
                    <InfoTipTrigger
                        render={
                            <button
                                type="button"
                                aria-label={`${pendingCount} broker ${pendingCount === 1 ? "request" : "requests"} waiting`}
                                className="
                                  eyebrow shrink-0 rounded-sm text-ink-muted outline-none
                                  focus-visible:ring-2 focus-visible:ring-ring
                                "
                            >
                                <DigitPopIn value={pendingCount} /> waiting
                            </button>
                        }
                    />
                    <InfoTipContent
                        side="bottom"
                        align="center"
                        className="text-pretty max-inline-64"
                    >
                        Broker representation requests that still need your reply.
                    </InfoTipContent>
                </InfoTip>
            </div>

            <div className="mbs-1 flex-1 overflow-hidden min-block-0">
                <div
                    className="
                      scrollbar-none overflow-y-auto overscroll-contain [-ms-overflow-style:none]
                      block-full
                      [&::-webkit-scrollbar]:hidden
                    "
                >
                    <ul className="flex flex-col">
                        {requests.map((request) => (
                            <PendingRequestRow
                                key={request.id}
                                request={request}
                                busy={busyId === request.id}
                                onRespond={(status) => onRespond(request.id, status)}
                            />
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
}
