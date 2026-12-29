"use client";

import { useEffect, useState } from "react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { isMockMode } from "@/lib/api/mock-mode";
import { myListingsApi } from "@/lib/api/my-listings";
import { dashboardSummary } from "@/lib/format/broker-page-summary";
import { formatWeekdayDate } from "@/lib/format/date";
import { formatPlaceName } from "@/lib/format/owner-listings-labels";
import { BROKER_ADD_OWNER_HREF } from "@/lib/routes/broker";
import { areaColorClassName } from "@/lib/styles/area-color";
import { isTestSampleMode } from "@/lib/testing/test-lab";
import { cn } from "@/lib/utils";
import { WORKFLOW_SAVED_EVENT } from "@/lib/workflows/refresh";

import {
    portalProfileMenuItemClass,
    portalProfileMenuSurfaceClass,
    PortalProfileShortcutHint,
} from "@/components/layout/portal-profile-menu";
import {
    BellRing,
    Briefcase,
    Building2,
    CalendarCheck,
    CalendarPlus,
    ChevronDown,
    Clock,
    MapPin,
    OwnersTabIcon,
    Pencil,
    Plus,
    UserRoundPlus,
} from "@/components/shared/icons";
import { ListAddButton } from "@/components/shared/list-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import { WorkflowLink as Link } from "@/components/shared/workflow-link";
import { Button } from "@/components/ui/button";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/ui/popover";

import { AddBuyerModal } from "@/features/contacts/add-buyer-modal";
import { DashboardError } from "@/features/dashboard/dashboard-page-shell";
import {
    mapBrokerDashboardView,
    mapBrokerDashboardViewFromMock,
} from "@/features/dashboard/map-dashboard";
import { dashboardMock } from "@/features/dashboard/mock-data";
import { taskGroup } from "@/features/tasks/model";
import { useTasks } from "@/features/tasks/task-store";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchBrokerDashboard } from "@/store/slices/dashboard-slice";

import { CommissionEarned } from "./commission-earned";
import { DASHBOARD_DEFAULT_MONTHS } from "./commission-window";
import { refreshDashboardQueries } from "./dashboard-refresh";
import { DashboardSkeleton, DashboardStatSkeleton } from "./dashboard-skeleton";
import { InventoryAndUpdates } from "./inventory-and-updates";
import { useDashboardEarnings } from "./use-dashboard-earnings";
import { useLiveDashboardVisits } from "./use-dashboard-visits";
import { WorkOverview } from "./work-overview";

import styles from "./dashboard.module.css";

const TIME_ZONE = "Asia/Kolkata";

function WorkingAreas({ areas }: { areas: string[] }) {
    const uniqueAreas = [...new Set(areas.map((area) => area.trim()).filter(Boolean))];

    if (!uniqueAreas.length) {
        return (
            <Button
                variant="link"
                size="sm"
                nativeButton={false}
                render={<Link href="/broker/profile?focus=areas" />}
                className="px-0 text-brand"
            >
                <MapPin aria-hidden className="shrink-0 block-4 inline-4" />
                Add working areas
            </Button>
        );
    }

    return (
        <div className="inline-flex flex-wrap items-center gap-1.5 max-inline-full min-inline-0">
            <MapPin aria-hidden className="shrink-0 block-4 inline-4" />
            <span className="shrink-0">Working in</span>
            {uniqueAreas.slice(0, 3).map((area) => (
                <span
                    key={area}
                    className={cn(
                        "body-xs inline-flex rounded-full px-2.5 py-1 font-semibold wrap-break-word max-inline-full min-inline-0",
                        areaColorClassName(area),
                    )}
                >
                    {formatPlaceName(area)}
                </span>
            ))}
            {uniqueAreas.length > 3 ? (
                <Popover>
                    <PopoverTrigger
                        className="body-xs touch-target shrink-0 cursor-pointer rounded-sm p-1 font-semibold text-brand-text underline decoration-brand/35 underline-offset-4 outline-none hover:decoration-brand focus-visible:ring-2 focus-visible:ring-ring/30"
                        aria-label={`View ${uniqueAreas.length - 3} more working ${uniqueAreas.length - 3 === 1 ? "area" : "areas"}`}
                    >
                        +{uniqueAreas.length - 3} more
                    </PopoverTrigger>
                    <PopoverContent
                        align="end"
                        className="gap-3 inline-56 max-inline-[calc(100vw-2rem)]"
                    >
                        <PopoverTitle className="body-sm font-semibold">
                            More working areas
                        </PopoverTitle>
                        <ul className="flex flex-col gap-3 overflow-y-auto overscroll-contain max-block-64">
                            {uniqueAreas.slice(3).map((area) => (
                                <li
                                    key={area}
                                    className="body-sm flex items-start gap-2 text-ink-muted"
                                >
                                    <MapPin
                                        aria-hidden
                                        className="mbs-0.5 shrink-0 block-4 inline-4"
                                    />
                                    <span
                                        className={cn(
                                            "body-xs rounded-full px-2.5 py-1 font-semibold wrap-anywhere min-inline-0",
                                            areaColorClassName(area),
                                        )}
                                    >
                                        {formatPlaceName(area)}
                                    </span>
                                </li>
                            ))}
                        </ul>
                        <div className="border-bs border-border-warm pbs-3">
                            <Button
                                variant="outline"
                                size="sm"
                                className="touch-target inline-full"
                                nativeButton={false}
                                render={<Link href="/broker/profile" />}
                            >
                                <Pencil aria-hidden />
                                Edit working areas
                            </Button>
                        </div>
                    </PopoverContent>
                </Popover>
            ) : null}
        </div>
    );
}

/** "2 upcoming · 1 needs an outcome", skipping any part that is zero. */
function visitDetail(upcoming: number, needsUpdate: number): string {
    const parts = [
        upcoming > 0 ? `${upcoming} upcoming` : null,
        needsUpdate > 0
            ? `${needsUpdate} ${needsUpdate === 1 ? "needs" : "need"} an outcome`
            : null,
    ].filter(Boolean);
    return parts.length ? parts.join(" · ") : "No visits left today";
}

export function NewBrokerDashboard() {
    const dispatch = useAppDispatch();
    const queryClient = useQueryClient();
    useEffect(() => {
        const refresh = () => {
            void dispatch(fetchBrokerDashboard({ background: true }));
            void refreshDashboardQueries(queryClient);
        };
        window.addEventListener(WORKFLOW_SAVED_EVENT, refresh);
        return () => window.removeEventListener(WORKFLOW_SAVED_EVENT, refresh);
    }, [dispatch, queryClient]);
    const hydrated = useAppSelector((state) => state.auth.hydrated);
    const accountId = useAppSelector((state) => state.auth.user?.id) ?? "design-preview";
    // The app clock is India time for every account (known gap). Only name the
    // zone where it is the account's own; elsewhere the label would read odd.
    const accountCountry = useAppSelector((state) => state.auth.user?.country?.iso2);
    const showZoneLabel = !accountCountry || accountCountry === "IN";
    const tasks = useTasks(accountId);
    const { data, profile, status, error } = useAppSelector((state) => state.dashboard);
    const [now, setNow] = useState<Date | null>(null);
    const [addClientOpen, setAddClientOpen] = useState(false);
    const [addMenuOpen, setAddMenuOpen] = useState(false);
    const listings = useQuery({
        queryKey: ["my-listings-summary", "broker"],
        queryFn: () => myListingsApi.summary(),
        enabled: hydrated,
    });
    const visits = useLiveDashboardVisits(now);
    const todayVisits = visits.today;
    const earnings = useDashboardEarnings(DASHBOARD_DEFAULT_MONTHS, 0, now);

    useEffect(() => {
        const initialTimer = window.setTimeout(() => setNow(new Date()), 0);
        const timer = window.setInterval(() => setNow(new Date()), 30_000);
        return () => {
            window.clearTimeout(initialTimer);
            window.clearInterval(timer);
        };
    }, []);

    useEffect(() => {
        // A background refresh: a revisit keeps the cached dashboard on screen
        // instead of dropping back to the skeleton. A first visit still loads.
        if (hydrated) void dispatch(fetchBrokerDashboard({ background: true }));
    }, [hydrated, dispatch]);

    if (status === "failed") {
        return (
            <div className="flex flex-col gap-4 min-inline-0">
                <PageHeader
                    title="Dashboard"
                    summaryLines={[]}
                    summaryError="Couldn't load your dashboard summary. Try again."
                />
                <DashboardError
                    message={
                        error || "Couldn't load your dashboard. Check your internet and try again."
                    }
                    onRetry={() => void dispatch(fetchBrokerDashboard())}
                />
            </div>
        );
    }
    if (!now || status === "idle" || status === "loading") return <DashboardSkeleton />;

    const view = isMockMode()
        ? mapBrokerDashboardViewFromMock(dashboardMock, profile, now)
        : mapBrokerDashboardView(data, profile, now);
    // Same source as the pipeline card, so the two never disagree.
    const activeDeals =
        isMockMode() && !isTestSampleMode()
            ? view.pipelineCard.activeTotal
            : (earnings.data?.live.count ?? null);
    const overdue = tasks.tasks.filter(
        (task) =>
            !task.completedAt && !task.deletedAt && taskGroup(task, now.getTime()) === "overdue",
    ).length;
    const upcoming = view.today.items.filter(
        (item) => item.kind === "site_visit" && item.state === "upcoming",
    ).length;
    const needsUpdate = view.today.items.filter(
        (item) =>
            item.kind === "site_visit" && (item.state === "elapsed" || item.state === "missed"),
    ).length;
    const counts = todayVisits.data?.counts;
    const visitTotal =
        isMockMode() && !isTestSampleMode()
            ? view.siteVisitCount
            : counts
              ? counts.upcoming +
                counts.running +
                counts.needs_update +
                counts.completed +
                counts.not_attended
              : null;
    // Every unmarked visit, any day — the same number as the Visits page tab.
    const visitNeedsUpdate =
        isMockMode() && !isTestSampleMode() ? needsUpdate : (visits.needsUpdate.data?.total ?? 0);
    const taskCountKnown = !tasks.isLoading && !tasks.error;
    const lines = dashboardSummary({
        overdue: taskCountKnown ? overdue : null,
        activeDeals,
        visitsToday: visitTotal,
        visitsToUpdate: visits.needsUpdate.isError ? null : visitNeedsUpdate,
        listings: listings.data,
    });
    const stats = [
        {
            label: "Visits today",
            loading: visitTotal === null && todayVisits.isPending,
            icon: CalendarCheck,
            urgent: false,
            value: visitTotal,
            detail:
                !isMockMode() && !counts
                    ? todayVisits.isError
                        ? "Couldn't load visits · open to retry"
                        : "Loading today's visits…"
                    : visitTotal === 0
                      ? "No visits scheduled today"
                      : visitDetail(
                            counts?.upcoming ?? upcoming,
                            counts?.needs_update ?? needsUpdate,
                        ),
            href: "/broker/visits?range=today&tab=upcoming",
        },
        {
            label: "Overdue tasks",
            loading: tasks.isLoading,
            icon: BellRing,
            urgent: overdue > 0,
            value: taskCountKnown ? overdue : null,
            detail: tasks.isLoading
                ? "Loading tasks…"
                : tasks.error
                  ? "Couldn't load tasks · open to retry"
                  : overdue
                    ? "Past due · needs attention"
                    : "No overdue tasks",
            href: "/broker/tasks?tab=overdue",
        },
        {
            label: "Active deals",
            loading: activeDeals === null && earnings.isPending,
            icon: Briefcase,
            urgent: false,
            value: activeDeals,
            detail:
                activeDeals === null && earnings.isError
                    ? "Couldn't load deals · open to retry"
                    : activeDeals === 0
                      ? "No active deals yet"
                      : "In your pipeline",
            href: "/broker/pipeline?view=active",
        },
        {
            label: "Published listings",
            loading: listings.isPending,
            icon: Building2,
            urgent: false,
            value: listings.data?.published ?? null,
            detail: listings.isError
                ? "Couldn't load listings · open to retry"
                : listings.data
                  ? listings.data.published === 0
                      ? "No published listings yet"
                      : "Published in your inventory"
                  : "Loading listings…",
            href: "/broker/my-listings?status=published",
        },
    ];

    return (
        <section className={styles.dashboard} aria-labelledby="new-dashboard-heading">
            {/* Row 1: date + rotating summary. Row 2 (md+): info left · actions right.
                Phone hides row 2 — the bottom-nav fan owns the actions. */}
            <PageHeader
                id="new-dashboard-heading"
                title="Dashboard"
                summaryLines={lines}
                summaryPlaceholder="Loading your day…"
            >
                <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 inline-full max-md:hidden">
                    <div className={`body-sm ${styles.metadata}`}>
                        <time
                            dateTime={now.toISOString()}
                            className="inline-flex shrink-0 items-center gap-1.5"
                        >
                            <Clock aria-hidden className="shrink-0 block-4 inline-4" />
                            {formatWeekdayDate(now)}
                            {" · "}
                            {new Intl.DateTimeFormat("en-IN", {
                                timeZone: TIME_ZONE,
                                hour: "numeric",
                                minute: "2-digit",
                                hour12: true,
                            }).format(now)}
                            {showZoneLabel ? " · India time" : null}
                        </time>
                        <span aria-hidden className={styles.metadataDivider}>
                            ·
                        </span>
                        <WorkingAreas areas={view.serviceAreas} />
                    </div>
                    <DropdownMenu open={addMenuOpen} onOpenChange={setAddMenuOpen}>
                        <DropdownMenuTrigger
                            render={
                                <ListAddButton
                                    label="Quick add"
                                    trailingIcon={ChevronDown}
                                    className="ms-auto"
                                />
                            }
                        />
                        <DropdownMenuContent
                            align="end"
                            aria-label="Quick add"
                            className={cn(
                                portalProfileMenuSurfaceClass,
                                "inline-auto min-inline-56",
                            )}
                        >
                            <DropdownMenuItem
                                className={portalProfileMenuItemClass}
                                onClick={() => setAddClientOpen(true)}
                            >
                                <UserRoundPlus aria-hidden />
                                Add client
                                <PortalProfileShortcutHint
                                    shortcutId="add_contact"
                                    showWhenAvailable
                                />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className={portalProfileMenuItemClass}
                                render={<Link href={BROKER_ADD_OWNER_HREF} />}
                            >
                                <OwnersTabIcon aria-hidden />
                                Add owner
                                <PortalProfileShortcutHint
                                    shortcutId="add_owner"
                                    showWhenAvailable
                                />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className={portalProfileMenuItemClass}
                                render={<Link href="/broker/properties/new" />}
                            >
                                <Building2 aria-hidden />
                                Add listing
                                <PortalProfileShortcutHint
                                    shortcutId="add_property"
                                    showWhenAvailable
                                />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className={portalProfileMenuItemClass}
                                render={<Link href="/broker/visits?view=schedule" />}
                            >
                                <CalendarPlus aria-hidden />
                                Schedule visit
                                <PortalProfileShortcutHint
                                    shortcutId="schedule_visit"
                                    showWhenAvailable
                                />
                            </DropdownMenuItem>
                            <DropdownMenuItem
                                className={portalProfileMenuItemClass}
                                render={<Link href="/broker/tasks?view=create" />}
                            >
                                <Plus aria-hidden />
                                Add task
                                <PortalProfileShortcutHint
                                    shortcutId="add_task"
                                    showWhenAvailable
                                />
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                </div>
            </PageHeader>
            <ul aria-label="Your work overview" className={styles.stats}>
                {stats.map((stat) => (
                    <li key={stat.label} className={styles.stat}>
                        <Link href={stat.href} className={styles.statLink}>
                            <stat.icon
                                aria-hidden
                                className={`shrink-0 block-6 inline-6 ${stat.urgent ? "text-urgent" : "text-brand"}`}
                                strokeWidth={1.75}
                            />
                            <div className={styles.statText}>
                                <span className="body-sm font-semibold text-ink">{stat.label}</span>
                                <span className="text-sm font-medium text-ink-muted">
                                    {stat.detail}
                                </span>
                            </div>
                            <span
                                className={`h3 ms-auto shrink-0 tabular-nums ${stat.urgent ? "text-urgent" : "text-brand"}`}
                            >
                                {stat.loading ? (
                                    <DashboardStatSkeleton />
                                ) : stat.value === null ? (
                                    <span aria-label="Count unavailable">—</span>
                                ) : stat.value === 0 ? null : (
                                    stat.value.toLocaleString("en-IN")
                                )}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
            <WorkOverview now={now} onAddClient={() => setAddClientOpen(true)} />
            <CommissionEarned now={now} />
            <InventoryAndUpdates activity={view.activity} now={now} />
            <AddBuyerModal
                open={addClientOpen}
                onOpenChange={setAddClientOpen}
                onCreated={() => {
                    setAddClientOpen(false);
                    void dispatch(fetchBrokerDashboard({ background: true }));
                    void refreshDashboardQueries(queryClient);
                }}
            />
        </section>
    );
}
