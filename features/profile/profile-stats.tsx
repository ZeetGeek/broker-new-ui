import type { UserProfile } from "@/lib/api/profile";
import { formatDateShort } from "@/lib/format/date";
import { cn } from "@/lib/utils";

import {
    type AppIcon,
    BadgeCheck,
    Calendar,
    Clock,
    Eye,
    Handshake,
    Home,
    ShieldCheck,
    ShieldQuestion,
    Users,
} from "@/components/shared/icons";
import { Badge } from "@/components/ui/badge";

import { FEATURE_RERA_VERIFICATION } from "@/config/index";
import { mapBrokerVerificationState } from "@/features/broker/map-profile-menu";

type Metric = {
    label: string;
    value: string;
    hint: string;
    emphasize: boolean;
    Icon: AppIcon;
};

type VerificationState = {
    label: string;
    hint: string;
    tone: "verified" | "pending" | "action";
    Icon: typeof BadgeCheck;
};

function resolveVerification(profile: UserProfile, isOwner: boolean): VerificationState {
    if (!isOwner) {
        const status = mapBrokerVerificationState(profile);
        if (status === "PROFILE_INCOMPLETE")
            return {
                label: "Not verified",
                hint: "Add your RERA number to request verification.",
                tone: "action",
                Icon: ShieldQuestion,
            };
        if (status === "PENDING_VERIFICATION")
            return {
                label: "Under review",
                hint: "We're checking your RERA number.",
                tone: "pending",
                Icon: ShieldQuestion,
            };
        return {
            label: "Verified broker",
            hint: "Owners see a verified badge on your requests.",
            tone: "verified",
            Icon: BadgeCheck,
        };
    }

    const isVerified = Boolean(
        isOwner
            ? (profile.owner?.verified ?? profile.verified)
            : (profile.broker?.verified ?? profile.verified),
    );
    const isEmailVerified = Boolean(profile.isEmailVerified);

    if (isVerified) {
        return {
            label: isOwner ? "Verified owner" : "Verified broker",
            hint: isOwner
                ? "Brokers see a verified badge on your listings."
                : "Owners see a verified badge on your requests.",
            tone: "verified",
            Icon: BadgeCheck,
        };
    }

    if (isEmailVerified) {
        return {
            label: "Awaiting review",
            hint: isOwner
                ? "We're checking your account details."
                : "We're checking your RERA number.",
            tone: "pending",
            Icon: ShieldQuestion,
        };
    }

    return {
        label: "Confirm your email",
        hint: "Check your inbox to finish signing up.",
        tone: "action",
        Icon: ShieldCheck,
    };
}

function countOrNone(value: number | undefined): { display: string; hasValue: boolean } {
    const n = value ?? 0;
    return { display: n > 0 ? String(n) : "None yet", hasValue: n > 0 };
}

function buildMetrics(
    profile: UserProfile,
    isOwner: boolean,
): {
    primary: Metric;
    secondary: [Metric, Metric];
} {
    if (isOwner) {
        const properties = countOrNone(profile.stats?.propertiesListed);
        const brokers = countOrNone(profile.stats?.activeBrokers);
        const visits = countOrNone(profile.stats?.siteVisits);

        return {
            primary: {
                label: "Properties listed",
                value: properties.display,
                hint: properties.hasValue
                    ? "Listings on your account"
                    : "Add your first property to get started",
                emphasize: properties.hasValue,
                Icon: Home,
            },
            secondary: [
                {
                    label: "Active brokers",
                    value: brokers.display,
                    hint: brokers.hasValue ? "Accepted representation" : "Invite from a listing",
                    emphasize: brokers.hasValue,
                    Icon: Users,
                },
                {
                    label: "Site visits",
                    value: visits.display,
                    hint: visits.hasValue ? "Across your properties" : "Once visits are booked",
                    emphasize: visits.hasValue,
                    Icon: Calendar,
                },
            ],
        };
    }

    const dealsClosed = profile.broker?.dealsClosed ?? profile.stats?.dealsClosed ?? 0;
    const clientsServed = profile.clientsServed ?? 0;
    const avgDays = profile.broker?.avgDaysToClose ?? null;

    return {
        primary: {
            label: "Deals closed",
            value: dealsClosed > 0 ? String(dealsClosed) : "None yet",
            hint: dealsClosed > 0 ? "Since you joined" : "Your first one will show here",
            emphasize: dealsClosed > 0,
            Icon: Handshake,
        },
        secondary: [
            {
                label: "Clients",
                value: clientsServed > 0 ? String(clientsServed) : "None yet",
                hint: clientsServed > 0 ? "Buyers, tenants and investors" : "Add one from Clients",
                emphasize: clientsServed > 0,
                Icon: Users,
            },
            {
                label: "Avg. close",
                value: avgDays === null ? "—" : `${avgDays}d`,
                hint: avgDays === null ? "Needs a closed deal" : "Across closed deals",
                emphasize: avgDays !== null,
                Icon: Clock,
            },
        ],
    };
}

function memberSinceLabel(profile: UserProfile): string | null {
    if (!profile.memberSince) return null;
    const date = new Date(profile.memberSince);
    if (Number.isNaN(date.getTime())) return null;
    return `Joined ${formatDateShort(date)}`;
}

function StatsSkeleton() {
    return (
        <div className="flex flex-col gap-3" aria-busy aria-hidden>
            <div
                className="
                  animate-pulse overflow-hidden rounded-card border border-border-warm bg-surface
                  shadow-md block-72
                "
            />
            {FEATURE_RERA_VERIFICATION && (
                <div
                    className="
                      animate-pulse rounded-card border border-dashed border-brand/20 bg-brand-soft/20
                      block-24
                    "
                />
            )}
        </div>
    );
}

/**
 * Account at a glance — listing-form preview rail language.
 *
 * Primary metric leads; secondary pair sits in a muted strip. Verification
 * note stays behind FEATURE_RERA_VERIFICATION.
 */
export function ProfileStats({
    profile,
}: {
    profile: UserProfile | null;
    /** @deprecated Always renders as the listing-style rail. */
    layout?: "row" | "stack";
}) {
    if (!profile) return <StatsSkeleton />;

    const isOwner = profile.profileType === "owner" || profile.role === "owner";
    const verification = resolveVerification(profile, isOwner);
    const { primary, secondary } = buildMetrics(profile, isOwner);
    const joined = memberSinceLabel(profile);
    const VerificationIcon = verification.Icon;
    const PrimaryIcon = primary.Icon;

    return (
        <aside className="flex flex-col gap-3" aria-label="Account at a glance">
            <article className="overflow-hidden rounded-card border border-border-warm bg-surface shadow-md">
                <div
                    className="
                      flex flex-wrap items-center justify-between gap-2 border-be border-border-warm/80
                      bg-surface-muted/70 px-4 py-3
                    "
                >
                    <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                        <Eye
                            className="text-brand block-4 inline-4"
                            strokeWidth={1.75}
                            aria-hidden
                        />
                        At a glance
                    </p>
                    {joined ? <Badge color="emerald">{joined}</Badge> : null}
                </div>

                <div className="flex flex-col gap-4 p-4">
                    <div className="flex items-start gap-3">
                        <span
                            aria-hidden
                            className="
                              flex shrink-0 items-center justify-center rounded-full bg-brand-soft
                              text-brand-text block-11 inline-11
                            "
                        >
                            <PrimaryIcon className="block-5 inline-5" strokeWidth={1.75} />
                        </span>
                        <div className="min-inline-0">
                            <p
                                className={cn(
                                    "font-display tabular text-3xl font-semibold tracking-[-0.03em]",
                                    primary.emphasize ? "text-brand" : "text-ink-muted",
                                )}
                            >
                                {primary.value}
                            </p>
                            <p className="mts-0.5 text-sm/5 font-semibold text-ink">
                                {primary.label}
                            </p>
                            <p className="mts-0.5 text-xs/4 text-ink-muted">{primary.hint}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 overflow-hidden rounded-control border border-border-warm bg-surface-muted/60">
                        {secondary.map((metric, index) => {
                            const Icon = metric.Icon;
                            return (
                                <div
                                    key={metric.label}
                                    className={cn(
                                        "flex flex-col gap-2 p-3 min-inline-0",
                                        index === 0 && "border-e border-border-warm",
                                    )}
                                >
                                    <span
                                        aria-hidden
                                        className="
                                          flex items-center justify-center rounded-full bg-surface
                                          text-brand shadow-xs block-7 inline-7
                                        "
                                    >
                                        <Icon className="block-3.5 inline-3.5" strokeWidth={1.75} />
                                    </span>
                                    <div className="min-inline-0">
                                        <p
                                            className={cn(
                                                "tabular truncate text-base font-semibold tracking-[-0.02em]",
                                                metric.emphasize ? "text-ink" : "text-ink-muted",
                                            )}
                                        >
                                            {metric.value}
                                        </p>
                                        <p className="mts-0.5 text-xs font-medium text-ink-muted">
                                            {metric.label}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </article>

            {/* RERA verification temporarily hidden; retain UI for later. */}
            {FEATURE_RERA_VERIFICATION && (
                <div
                    className={cn(
                        "rounded-card border border-dashed px-3.5 py-4",
                        verification.tone === "verified"
                            ? "border-brand/30 bg-brand-soft/30"
                            : "border-pending/35 bg-urgent-soft/45",
                    )}
                >
                    <div className="flex items-start gap-2.5">
                        <VerificationIcon
                            className={cn(
                                "mts-0.5 shrink-0 block-4 inline-4",
                                verification.tone === "verified" ? "text-brand" : "text-pending",
                            )}
                            strokeWidth={2}
                            aria-hidden
                        />
                        <div className="min-inline-0">
                            <p className="text-sm font-semibold text-ink">{verification.label}</p>
                            <p className="mbs-1 text-sm/5 text-ink-muted">{verification.hint}</p>
                        </div>
                    </div>
                </div>
            )}
        </aside>
    );
}
