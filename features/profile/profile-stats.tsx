import type { UserProfile } from "@/lib/api/profile";
import { formatDateShort } from "@/lib/format/date";
import { cn } from "@/lib/utils";

import {
    type AppIcon,
    BadgeCheck,
    Building2,
    Calendar,
    Clock,
    Handshake,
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
                Icon: Building2,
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

/** Short join date for the account card, or null when unknown. */
export function memberSinceDate(profile: UserProfile): string | null {
    if (!profile.memberSince) return null;
    const date = new Date(profile.memberSince);
    if (Number.isNaN(date.getTime())) return null;
    return formatDateShort(date);
}

export function isOwnerAccount(profile: UserProfile): boolean {
    return profile.profileType === "owner" || profile.role === "owner";
}

/** Verification badge — only rendered behind FEATURE_RERA_VERIFICATION. */
export function ProfileVerificationNote({ profile }: { profile: UserProfile }) {
    if (!FEATURE_RERA_VERIFICATION) return null;
    const verification = resolveVerification(profile, isOwnerAccount(profile));
    const VerificationIcon = verification.Icon;
    return (
        <Badge color={verification.tone === "verified" ? "emerald" : "amber"}>
            <VerificationIcon aria-hidden className="block-3.5 inline-3.5" strokeWidth={2} />
            {verification.label}
        </Badge>
    );
}

/**
 * Account numbers in the dashboard stat-strip language: icon, label and hint,
 * then the figure in brand green. Phone stacks one row per number; md+ lays
 * them side by side with hairline dividers. Zero counts read "None yet".
 */
export function ProfileStatStrip({ profile }: { profile: UserProfile }) {
    const { primary, secondary } = buildMetrics(profile, isOwnerAccount(profile));
    const metrics = [primary, ...secondary];

    return (
        <ul
            aria-label="Your numbers"
            className="
              grid grid-cols-1 overflow-hidden rounded-card border border-border-warm bg-surface
              shadow-sm min-inline-0
              md:grid-cols-3 md:py-2
            "
        >
            {metrics.map(({ label, value, hint, emphasize, Icon }) => (
                <li
                    key={label}
                    className="
                      flex items-center gap-3 border-bs border-border-warm px-4 py-3.5 min-inline-0
                      first:border-bs-0
                      md:border-s md:border-bs-0 md:py-3 md:first:border-s-0
                    "
                >
                    <Icon
                        aria-hidden
                        className="shrink-0 text-brand block-6 inline-6"
                        strokeWidth={1.75}
                    />
                    <div className="flex flex-col gap-0.5 min-inline-0">
                        <span className="text-sm font-semibold text-ink">{label}</span>
                        <span className="body-xs font-medium text-pretty text-ink-muted">
                            {hint}
                        </span>
                    </div>
                    <span
                        className={cn(
                            "ms-auto shrink-0 tabular-nums",
                            emphasize ? "h3 text-brand" : "body-sm font-medium text-ink-subtle",
                        )}
                    >
                        {value}
                    </span>
                </li>
            ))}
        </ul>
    );
}
