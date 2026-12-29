import { DEMO_ACTIVITY } from "@/lib/testing/demo/activity";
import { DEMO_DEALS } from "@/lib/testing/demo/deals";
import { demoConfigLabel, demoListing } from "@/lib/testing/demo/listings";
import { DEMO_BROKER, demoPhoneE164 } from "@/lib/testing/demo/market";
import { demoClient } from "@/lib/testing/demo/people";
import { daysAgo, indiaDateKey } from "@/lib/testing/demo/time";
import { DEMO_VISITS, demoVisitTimes } from "@/lib/testing/demo/visits";
import { testSnapshot } from "@/lib/testing/test-data";
import { getTestLabSettings, isTestSampleMode } from "@/lib/testing/test-lab";
import { formatVisitTime } from "@/lib/visits/time";

import type { PipelineStageId } from "@/config/constants";
import { MOCK_CLIENTS } from "@/features/clients/mock-clients";
import { MOCK_DEALS } from "@/features/pipeline/mock-deals";
import { STALLED_AFTER_DAYS } from "@/features/pipeline/types";

export type TodayItemKind = "site_visit" | "call";
export type TodayItemState = "done" | "upcoming" | "blocked" | "elapsed" | "cancelled" | "missed";

export type TodayItem = {
    id: string;
    kind: TodayItemKind;
    /** 24h `HH:mm` for sorting. */
    time: string;
    timeLabel: string;
    title: string;
    subtitle: string;
    /**
     * Client on this item, kept separate from `subtitle` so it can be capitalized
     * on its own — API names arrive lowercased and `subtitle` is free-form prose.
     */
    clientName?: string;
    state: TodayItemState;
    /** Marks the next upcoming item after "now" — stronger type treatment. */
    isNext?: boolean;
    clientId?: string;
    propertyId?: string;
    href: string;
};

export type TodayAgenda = {
    date: string;
    doneCount: number;
    remainingCount: number;
    items: TodayItem[];
};

export type RequestRowType =
    "approved_untouched" | "approved" | "pending_stale" | "pending" | "declined";

/** @deprecated Prefer RequestRowType — kept for older call sites. */
export type RequestAttentionType = Extract<RequestRowType, "approved_untouched" | "pending_stale">;

export type RequestCounts = {
    approved: number;
    pending: number;
    declined: number;
};

export type RequestQuota = {
    limit: number;
    used: number;
    remaining: number;
    /** ISO date — when the weekly quota resets. */
    resetsOn: string;
};

export type RequestRowItem = {
    id: string;
    type: RequestRowType;
    propertyId: string;
    title: string;
    amountInr: number;
    isRent: boolean;
    commissionPercent?: number | null;
    commissionAmount?: number | null;
    note: string;
    action: { label: string; href: string };
    /** Present when type is approved / approved_untouched. */
    approvedAt?: string;
    daysSince?: number;
    /** Present when type is pending / pending_stale. */
    requestedAt?: string;
    daysWaiting?: number;
    /** False = owner never opened; true + daysWaiting = stop waiting. */
    ownerSeen?: boolean;
};

/** @deprecated Prefer RequestRowItem. */
export type RequestAttentionItem = RequestRowItem;

export type RequestsData = {
    counts: RequestCounts;
    quota: RequestQuota;
    /** Recent requests across all statuses, newest first. */
    items: RequestRowItem[];
};

export type PipelineStageCount = {
    stageId: PipelineStageId;
    count: number;
};

/** Active CRM stages shown on the dashboard pipeline card (excludes won/lost). */
export type PipelineStageKey = "new" | "contacted" | "site_visit" | "negotiation";

export type PipelineStage = {
    key: PipelineStageKey;
    label: string;
    count: number;
};

export type PipelineData = {
    /** Excludes won/lost. */
    activeTotal: number;
    /** Always 4 stages, always New → Contacted → Site visit → Negotiation. */
    stages: PipelineStage[];
    stalled: { count: number; thresholdDays: number; href: string } | null;
    thisMonth: { won: number; lost: number };
};

export type FollowUpDue = "overdue" | "today" | "upcoming";
export type FollowUpChannel = "whatsapp" | "phone" | "none";

export type FollowUp = {
    id: string;
    /** The action, e.g. "Call Rahul Mehta". */
    title: string;
    /** Client + why, e.g. "After Andheri West site visit · 3 BHK". */
    context: string;
    due: FollowUpDue;
    /** "2d over" | "Today" | "Tomorrow" | "Fri". */
    dueLabel: string;
    /** 0 when not overdue. */
    daysOverdue: number;
    clientId: string;
    /** Display name for a11y labels on channel actions. */
    clientName: string;
    /** E.164, e.g. "+13055550114". */
    clientPhone: string;
    channel: FollowUpChannel;
    href: string;
};

export type FollowUpsData = {
    overdueCount: number;
    /** Pre-sorted by the server. */
    items: FollowUp[];
    /** Items not shown in the card. */
    remainingThisWeek: number;
};

export type AreaPropertyItem = {
    id: string;
    configLabel: string;
    locality: string;
    amountInr: number;
    isRent: boolean;
    /** Sale commission percent. Absent or 0 when the API omits it. */
    commissionPercent?: number | null;
    /** Fixed rent brokerage in INR. Absent or 0 when unset. */
    commissionAmountInr?: number | null;
    areaSqft: number;
    furnishingLabel: string;
    /** Floor / society snippet, e.g. "5th floor". Hidden on small screens. */
    detailLabel?: string;
    /** Hours since listed — drives "New" badge (< 6h) and "Listed X ago". */
    listedHoursAgo: number;
    brokerRequestCount: number;
    hasRequested: boolean;
    isBookmarked: boolean;
    /** Primary photo URL — public path for mock data. */
    imageSrc: string;
};

/** Property the broker already has approval to represent. */
export type RepresentedPropertyItem = {
    id: string;
    configLabel: string;
    locality: string;
    amountInr: number;
    isRent: boolean;
    /** Sale commission percent. Absent or 0 when the API omits it. */
    commissionPercent?: number | null;
    /** Fixed rent brokerage in INR. Absent or 0 when unset. */
    commissionAmountInr?: number | null;
    areaSqft: number;
    furnishingLabel: string;
    ownerFirstName: string;
    visitCount: number;
    interestedCount: number;
    daysSinceActivity: number;
    /** Quiet listing — activity line uses urgent colour. */
    isStale: boolean;
    /** Only when a client on this property is past Site visit. */
    stageLabel?: string;
    /** Client name shown on negotiation activity lines. */
    negotiationClientName?: string;
    shareHref: string;
    bookVisitHref: string;
    /** Primary photo URL — public path for mock data. */
    imageSrc: string;
};

export type YouRepresentData = {
    totalCount: number;
    properties: RepresentedPropertyItem[];
};

/** Who caused the event — never the viewing broker in Phase 1. */
export type ActivityActorKind = "owner" | "buyer" | "system" | "team_member";

export type ActivityEventType =
    | "request_approved"
    | "request_declined"
    | "request_viewed"
    | "share_link_opened"
    | "property_unavailable"
    | "price_changed"
    | "verification_approved"
    /** The broker's own CRM work: a visit booked, a client added, a listing saved. */
    | "crm_update"
    /** Reserved for organization team feed — not rendered in Phase 1. */
    | "team_listing_added"
    | "team_visit_booked";

/** Inbound ambient event — things that happened while the broker was away. */
export type ActivityItem = {
    id: string;
    type: ActivityEventType;
    /** Backend activity category (calendar, clients, …). Picks the dashboard icon. */
    category?: string;
    /** ISO timestamp. */
    occurredAt: string;
    href: string;
    title: string;
    subtitle: string;
    actorKind: ActivityActorKind;
};

export type ActivityData = {
    items: ActivityItem[];
    remainingCount?: number;
};

export type ReraStatus = "profile_incomplete" | "verifying" | "verified";

export type FirstWeekItem = {
    id: string;
    label: string;
    href: string;
    isComplete: boolean;
};

export type NextShowingStatus = "confirmed" | "awaiting_owner";

/** Static fields for the next showing; `scheduledAt` is derived from `now` + `minutesUntil`. */
export type NextShowingMock = {
    id: string;
    minutesUntil: number;
    configLabel: string;
    locality: string;
    /** Full property address for the visit. */
    address: string;
    amountInr: number;
    isRent: boolean;
    meetNote: string;
    /** Approximate travel distance to the property, in kilometres. */
    distanceKm: number;
    /** Extra visit note the broker shared with the client. */
    brokerNote: string;
    status: NextShowingStatus;
    clientName: string;
    clientPhoneDigits: string;
};

export type DashboardMock = {
    siteVisitCount: number;
    requestsWaitingCount: number;
    reraStatus: ReraStatus;
    serviceAreas: string[];
    phoneDigits: string;
    email: string;
    daysSinceSignup: number;
    firstWeekItems: FirstWeekItem[];
    nextShowing: NextShowingMock | null;
    today: TodayAgenda;
    requests: RequestsData;
    activeClientCount: number;
    pipeline: PipelineStageCount[];
    pipelineCard: PipelineData;
    followUps: FollowUpsData;
    activity: ActivityData;
    youRepresent: YouRepresentData;
    newInAreas: AreaPropertyItem[];
};

/** The demo account's recent work, as the dashboard feed shows it. */
const ACTIVITY_PLACEHOLDER: ActivityData = {
    items: DEMO_ACTIVITY.map((item) => ({
        id: item.id,
        type: "crm_update",
        category: item.category,
        occurredAt: item.occurredAt,
        href: item.href,
        title: item.title,
        subtitle: item.detail,
        actorKind: "system",
    })),
};

export const FIRST_WEEK_DAYS = 7;

const pad = (value: number) => String(value).padStart(2, "0");
const e164 = (clientId: string) => demoPhoneE164(demoClient(clientId).phoneDigits);

/** Today's visits from the demo diary, plus the two calls on the broker's list. */
function todayAgenda(): TodayAgenda {
    const now = Date.now();
    const visits: TodayItem[] = DEMO_VISITS.filter((visit) => visit.dayOffset === 0).map(
        (visit) => {
            const deal = DEMO_DEALS.find((item) => item.id === visit.dealId)!;
            const listing = demoListing(deal.listingId);
            const times = demoVisitTimes(visit);
            const ended = Date.parse(times.endsAt) <= now;
            const marked = ended && visit.outcome === "auto";
            return {
                id: `demo-visit-${visit.key}`,
                kind: "site_visit",
                time: `${pad(visit.hour)}:${pad(visit.minute)}`,
                timeLabel: formatVisitTime(times.startsAt),
                title: `Site visit · ${demoConfigLabel(listing)}, ${listing.locality}`,
                clientName: demoClient(deal.clientId).name,
                subtitle: marked
                    ? "Marked done"
                    : ended
                      ? "Add how the visit went"
                      : "Confirmed with the owner",
                state: marked ? "done" : ended ? "elapsed" : "upcoming",
                clientId: deal.clientId,
                propertyId: listing.id,
                href: `/broker/visits?tab=visits&visit=demo-visit-${visit.key}`,
            };
        },
    );
    const calls: TodayItem[] = [
        {
            id: "task_call_emma",
            kind: "call",
            time: "11:00",
            timeLabel: "11:00 AM",
            title: "Call · Emma Clarke",
            subtitle: "Counter offer on Skyline Tower",
            state: "upcoming",
            clientId: "cl_001",
            href: "/broker/pipeline/cl_001",
        },
        {
            id: "task_call_chen",
            kind: "call",
            time: "14:00",
            timeLabel: "2:00 PM",
            title: "Call · Chen Wei",
            subtitle: "Lease terms for Lake Homes",
            state: "upcoming",
            clientId: "cl_005",
            href: "/broker/pipeline/cl_005",
        },
    ];
    const items = [...visits, ...calls].sort((a, b) => a.time.localeCompare(b.time));
    const next = items.find((item) => item.kind === "site_visit" && item.state === "upcoming");
    if (next) next.isNext = true;
    const doneCount = items.filter((item) => item.state === "done").length;
    return {
        date: indiaDateKey(0),
        doneCount,
        remainingCount: items.length - doneCount,
        items,
    };
}

export const TODAY_PLACEHOLDER: TodayAgenda = todayAgenda();

export const REQUESTS_PLACEHOLDER: RequestsData = {
    counts: { approved: 2, pending: 4, declined: 2 },
    quota: { limit: 10, used: 8, remaining: 2, resetsOn: indiaDateKey(6) },
    items: [
        {
            id: "req_042",
            type: "approved_untouched",
            propertyId: "pr_108",
            title: "3 BHK · Upper East Side",
            amountInr: 780_000,
            isRent: false,
            approvedAt: daysAgo(2),
            daysSince: 2,
            note: "Approved 2 days ago · no client added yet",
            action: { label: "Open", href: "/broker/properties/pr_108" },
        },
        {
            id: "req_039",
            type: "approved",
            propertyId: "pr_099",
            title: "1 BHK · Midtown",
            amountInr: 365_000,
            isRent: false,
            approvedAt: daysAgo(1),
            daysSince: 1,
            note: "Approved · 1 client attached",
            action: { label: "Open", href: "/broker/properties/pr_099" },
        },
        {
            id: "req_047",
            type: "pending_stale",
            propertyId: "pr_121",
            title: "2 BHK rent · Edgewater",
            amountInr: 3_800,
            isRent: true,
            requestedAt: daysAgo(6),
            daysWaiting: 6,
            ownerSeen: false,
            note: "Waiting 6 days · owner hasn't opened",
            action: { label: "Nudge", href: "/broker/properties/pr_121?nudge=1" },
        },
        {
            id: "req_051",
            type: "pending",
            propertyId: "pr_130",
            title: "4 BHK · Coconut Grove",
            amountInr: 3_650_000,
            isRent: false,
            requestedAt: daysAgo(1),
            daysWaiting: 1,
            ownerSeen: true,
            note: "Waiting on owner",
            action: { label: "View", href: "/broker/properties/pr_130" },
        },
        {
            id: "req_033",
            type: "declined",
            propertyId: "pr_088",
            title: "2 BHK · North Beach",
            amountInr: 560_000,
            isRent: false,
            note: "Owner declined",
            action: { label: "View", href: "/broker/properties/pr_088" },
        },
    ],
};

export const PIPELINE_PLACEHOLDER: PipelineData = {
    activeTotal: 12,
    stages: [
        { key: "new", label: "New", count: 5 },
        { key: "contacted", label: "Contacted", count: 3 },
        { key: "site_visit", label: "Site visit", count: 3 },
        { key: "negotiation", label: "Negotiation", count: 1 },
    ],
    stalled: { count: 2, thresholdDays: 14, href: "/broker/pipeline?filter=stalled" },
    thisMonth: { won: 1, lost: 2 },
};

export const FOLLOWUPS_PLACEHOLDER: FollowUpsData = {
    overdueCount: 2,
    remainingThisWeek: 2,
    items: [
        {
            id: "fu_01",
            title: "Call Grace Thompson",
            context: "No contact in 16 days · Coral Bay villa",
            due: "overdue",
            dueLabel: "2d over",
            daysOverdue: 2,
            clientId: "cl_016",
            clientName: demoClient("cl_016").name,
            clientPhone: e164("cl_016"),
            channel: "whatsapp",
            href: "/broker/pipeline/cl_016",
        },
        {
            id: "fu_02",
            title: "Send the HOA documents",
            context: "Daniel Rodrigues · Coral Bay villa",
            due: "overdue",
            dueLabel: "1d over",
            daysOverdue: 1,
            clientId: "cl_002",
            clientName: demoClient("cl_002").name,
            clientPhone: e164("cl_002"),
            channel: "whatsapp",
            href: "/broker/pipeline/cl_002",
        },
        {
            id: "fu_03",
            title: "Settle the counter offer",
            context: "Rohan Malhotra · Skyline Tower flat",
            due: "today",
            dueLabel: "Today",
            daysOverdue: 0,
            clientId: "cl_001",
            clientName: demoClient("cl_001").name,
            clientPhone: e164("cl_001"),
            channel: "phone",
            href: "/broker/pipeline/cl_001",
        },
        {
            id: "fu_04",
            title: "Book a new visit slot",
            context: "Maria Fernandes · Palm Grove flat",
            due: "upcoming",
            dueLabel: "Tomorrow",
            daysOverdue: 0,
            clientId: "cl_008",
            clientName: demoClient("cl_008").name,
            clientPhone: e164("cl_008"),
            channel: "whatsapp",
            href: "/broker/pipeline/cl_008",
        },
    ],
};

export const dashboardMock: DashboardMock = testSnapshot({
    siteVisitCount: TODAY_PLACEHOLDER.items.filter((item) => item.kind === "site_visit").length,
    requestsWaitingCount: 4,
    reraStatus: "verifying",
    serviceAreas: [...DEMO_BROKER.serviceAreas],
    phoneDigits: DEMO_BROKER.phone,
    email: DEMO_BROKER.email,
    daysSinceSignup: 2,
    firstWeekItems: [
        {
            id: "rera",
            label: "Add your RERA number",
            href: "/broker/profile",
            isComplete: true,
        },
        {
            id: "areas",
            label: "Set your service areas",
            href: "/broker/profile",
            isComplete: true,
        },
        {
            id: "browse",
            label: "Pick an owner listing in your areas",
            href: "/broker/owner-listings",
            isComplete: false,
        },
        {
            id: "request",
            label: "Send your first request",
            href: "/broker/owner-listings",
            isComplete: false,
        },
    ],
    nextShowing: {
        id: "demo-visit-v04",
        minutesUntil: 134,
        configLabel: "4 BHK",
        locality: "Coconut Grove",
        address: "Villa 6, Coral Bay, Main Highway, Coconut Grove, Miami 33133",
        amountInr: demoListing("own_002").saleAmountInr ?? 0,
        isRent: false,
        meetNote: "Meet at the lane gate",
        distanceKm: 6.4,
        brokerNote: "His parents are joining. Arjun will open the villa himself.",
        status: "confirmed",
        clientName: demoClient("cl_002").name,
        clientPhoneDigits: demoClient("cl_002").phoneDigits,
    },
    today: TODAY_PLACEHOLDER,
    requests: REQUESTS_PLACEHOLDER,
    activeClientCount: MOCK_CLIENTS.length,
    pipeline: [
        { stageId: "new", count: 5 },
        { stageId: "contacted", count: 4 },
        { stageId: "site_visit", count: 3 },
        { stageId: "negotiation", count: 1 },
        { stageId: "closed_won", count: 1 },
    ],
    pipelineCard: PIPELINE_PLACEHOLDER,
    followUps: FOLLOWUPS_PLACEHOLDER,
    activity: ACTIVITY_PLACEHOLDER,
    youRepresent: {
        totalCount: 4,
        properties: [
            {
                id: "pr_092",
                configLabel: "3 BHK",
                locality: "Midtown",
                amountInr: 745_000,
                isRent: false,
                areaSqft: 1340,
                furnishingLabel: "Semi-furnished",
                ownerFirstName: "Gabriel",
                visitCount: 0,
                interestedCount: 0,
                daysSinceActivity: 16,
                isStale: true,
                shareHref: "https://wa.me/?text=3%20BHK%20%C2%B7%20Midtown",
                bookVisitHref: "/broker/visits?tab=slots&propertyId=pr_092",
                imageSrc: "/property/full/10-living-and-dining-open-plan.webp",
            },
            {
                id: "pr_088",
                configLabel: "2 BHK",
                locality: "Downtown Doral",
                amountInr: 3_300,
                isRent: true,
                areaSqft: 980,
                furnishingLabel: "Furnished",
                ownerFirstName: "Nora",
                visitCount: 2,
                interestedCount: 1,
                daysSinceActivity: 2,
                isStale: false,
                shareHref: "https://wa.me/?text=2%20BHK%20%C2%B7%20Downtown%20Doral",
                bookVisitHref: "/broker/visits?tab=slots&propertyId=pr_088",
                imageSrc: "/property/full/13-balcony-with-garden-view.webp",
            },
            {
                id: "pr_095",
                configLabel: "4 BHK",
                locality: "Upper East Side",
                amountInr: 1_650_000,
                isRent: false,
                areaSqft: 2100,
                furnishingLabel: "Semi-furnished",
                ownerFirstName: "Rafael",
                visitCount: 4,
                interestedCount: 1,
                daysSinceActivity: 1,
                isStale: false,
                stageLabel: "In negotiation",
                negotiationClientName: "Helen Moore",
                shareHref: "https://wa.me/?text=4%20BHK%20%C2%B7%20Upper%20East%20Side",
                bookVisitHref: "/broker/visits?tab=slots&propertyId=pr_095",
                imageSrc: "/property/full/14-staircase-in-a-duplex.webp",
            },
        ],
    },
    newInAreas: [
        {
            id: "prop-1",
            configLabel: "3 BHK",
            locality: "Upper East Side",
            amountInr: 780_000,
            isRent: false,
            areaSqft: 1250,
            furnishingLabel: "Semi-furnished",
            detailLabel: "5th floor",
            listedHoursAgo: 2,
            brokerRequestCount: 0,
            hasRequested: false,
            isBookmarked: false,
            imageSrc: "/property/full/01-modern-apartment-living-room.webp",
        },
        {
            id: "prop-2",
            configLabel: "2 BHK",
            locality: "Edgewater",
            amountInr: 3_800,
            isRent: true,
            areaSqft: 890,
            furnishingLabel: "Unfurnished",
            detailLabel: "3rd floor",
            listedHoursAgo: 26,
            brokerRequestCount: 1,
            hasRequested: false,
            isBookmarked: true,
            imageSrc: "/property/full/04-master-bedroom.webp",
        },
        {
            id: "prop-3",
            configLabel: "3 BHK",
            locality: "Downtown Doral",
            amountInr: 610_000,
            isRent: false,
            areaSqft: 1180,
            furnishingLabel: "Furnished",
            detailLabel: "Green Park Residences",
            listedHoursAgo: 48,
            brokerRequestCount: 3,
            hasRequested: true,
            isBookmarked: false,
            imageSrc: "/property/full/03-modular-kitchen.webp",
        },
    ],
});

// The pipeline card counts the same deals the Pipeline page lists.
const DAY_MS = 86_400_000;
const isLive = (status: string) => status !== "closed" && status !== "lost";
const resolvedSince = (status: "closed" | "lost", since: number) =>
    MOCK_DEALS.filter(
        (deal) => deal.status === status && Date.parse(deal.resolvedAt ?? "") >= since,
    ).length;

dashboardMock.activeClientCount = MOCK_CLIENTS.length;
for (const stage of dashboardMock.pipelineCard.stages) {
    stage.count = MOCK_DEALS.filter(
        (deal) => (deal.status === "visit" ? "site_visit" : deal.status) === stage.key,
    ).length;
}
dashboardMock.pipelineCard.activeTotal = dashboardMock.pipelineCard.stages.reduce(
    (total, stage) => total + stage.count,
    0,
);
const stalledCount = MOCK_DEALS.filter(
    (deal) =>
        isLive(deal.status) &&
        Date.parse(deal.lastContactedAt ?? deal.stageEnteredAt) <=
            Date.now() - STALLED_AFTER_DAYS * DAY_MS,
).length;
dashboardMock.pipelineCard.stalled = stalledCount
    ? {
          count: stalledCount,
          thresholdDays: STALLED_AFTER_DAYS,
          href: "/broker/pipeline?filter=stalled",
      }
    : null;
dashboardMock.pipelineCard.thisMonth = {
    won: resolvedSince("closed", Date.now() - 30 * DAY_MS),
    lost: resolvedSince("lost", Date.now() - 30 * DAY_MS),
};
dashboardMock.pipeline = dashboardMock.pipelineCard.stages.map((stage) => ({
    stageId: stage.key,
    count: stage.count,
}));

if (isTestSampleMode()) {
    const settings = getTestLabSettings();
    dashboardMock.daysSinceSignup = settings.account === "new" ? 0 : 90;
    if (settings.account === "new" || settings.account === "incomplete") {
        dashboardMock.reraStatus = "profile_incomplete";
        dashboardMock.serviceAreas = [];
    }
}
