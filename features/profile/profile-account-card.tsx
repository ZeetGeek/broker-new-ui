import Link from "next/link";

import { cn } from "@/lib/utils";

import { type AppIcon, Calendar, Globe2, MailIcon } from "@/components/shared/icons";

import { ProfileCard } from "@/features/profile/profile-card";

type AccountRow = { label: string; value: string; Icon: AppIcon; tone: string };

/**
 * Details fixed at sign up. Shown as read-only text instead of greyed-out
 * inputs, with one way to get them changed.
 */
export function ProfileAccountCard({
    email,
    country,
    memberSince,
    supportHref,
}: {
    email: string;
    country: string;
    memberSince: string | null;
    /** Broker portal has a support page; owner portal shows plain copy. */
    supportHref?: string;
}) {
    const rows: AccountRow[] = [
        // Same tinted tiles as the support page's tips list.
        {
            label: "Email",
            value: email || "Not added",
            Icon: MailIcon,
            tone: "bg-sky-100 text-sky-700",
        },
        {
            label: "Country",
            value: country || "Not added",
            Icon: Globe2,
            tone: "bg-amber-100 text-amber-800",
        },
        ...(memberSince
            ? [
                  {
                      label: "Member since",
                      value: memberSince,
                      Icon: Calendar,
                      tone: "bg-stone-100 text-stone-600",
                  },
              ]
            : []),
    ];

    return (
        <ProfileCard title="Account" description="Set when you signed up.">
            <dl className="flex flex-col divide-y divide-border-warm min-inline-0">
                {rows.map(({ label, value, Icon, tone }) => (
                    <div
                        key={label}
                        className="flex items-center gap-3 py-3 min-inline-0 first:pbs-0 last:pbe-0"
                    >
                        <span
                            aria-hidden
                            className={cn(
                                `
                                  flex shrink-0 items-center justify-center rounded-inner border
                                  border-current/25 block-10 inline-10
                                `,
                                tone,
                            )}
                        >
                            <Icon className="block-5 inline-5" />
                        </span>
                        <div className="flex flex-col min-inline-0">
                            <dt className="body-xs text-ink-muted">{label}</dt>
                            <dd className="body-sm truncate font-medium text-ink">{value}</dd>
                        </div>
                    </div>
                ))}
            </dl>

            <p className="body-xs text-ink-muted">
                Need to change these?{" "}
                {supportHref ? (
                    <Link
                        href={supportHref}
                        className="
                          rounded-sm font-semibold text-brand underline-offset-4 outline-none
                          hover:underline
                          focus-visible:ring-2 focus-visible:ring-ring
                        "
                    >
                        Contact support
                    </Link>
                ) : (
                    "Contact support."
                )}
            </p>
        </ProfileCard>
    );
}
