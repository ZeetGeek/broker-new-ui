"use client";

import { type ReactNode, useEffect, useMemo, useState } from "react";

import { historySummary } from "@/lib/format/broker-page-summary";
import {
    formatActivityDayLabel,
    formatDateIn,
    formatDateIso,
    formatTimeIn,
} from "@/lib/format/date";
import { matchesCrmSearch } from "@/lib/search/crm-search";
import { CRM_SEARCH_HELP } from "@/lib/search/search-help";
import { cn } from "@/lib/utils";

import { EmptyStateAction } from "@/components/empty-state";
import { PortalSectionNav } from "@/components/layout/portal-section-nav";
import { CardLink } from "@/components/shared/card-link";
import { EmptyState } from "@/components/shared/empty-state";
import { Activity, type AppIcon, ChevronRight, RefreshCw, Search } from "@/components/shared/icons";
import { ListSearchField, ListToolbarSelect } from "@/components/shared/list-toolbar";
import { PageHeader } from "@/components/shared/page-header";
import {
    ListStatusSelect,
    ResponsiveListToolbar,
} from "@/components/shared/responsive-list-toolbar";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";

import { HistoryResultsSkeleton, HistoryToolbarSkeleton } from "./history-skeleton";

import styles from "./history.module.css";

export type HistoryEntry = {
    id: string;
    title: string;
    body?: string | null;
    createdAt: string | null;
    href?: string | null;
    category: string;
    categoryDotClassName?: string;
    Icon: AppIcon;
    iconClassName?: string;
    unread?: boolean;
    action?: ReactNode;
};

export function HistoryPage({
    title,
    total,
    unreadCount,
    entries,
    loading,
    error,
    refreshing,
    onRefresh,
    primaryAction,
    banner,
    footer,
    emptyDescription,
    readStatus = false,
    loadingMore = false,
}: {
    title: string;
    total?: number;
    unreadCount?: number;
    entries: HistoryEntry[];
    loading: boolean;
    error: boolean;
    refreshing: boolean;
    onRefresh: () => void;
    primaryAction?: ReactNode;
    /** Sits between the heading and the list tools. */
    banner?: ReactNode;
    footer?: ReactNode;
    emptyDescription: string;
    readStatus?: boolean;
    loadingMore?: boolean;
}) {
    const [search, setSearch] = useState("");
    const [settledSearch, setSettledSearch] = useState("");
    useEffect(() => {
        const timer = window.setTimeout(() => setSettledSearch(search), 300);
        return () => window.clearTimeout(timer);
    }, [search]);
    const resultsLoading = loading || (refreshing && entries.length === 0);
    const [category, setCategory] = useState("all");
    const [sort, setSort] = useState("newest");
    const [status, setStatus] = useState("all");
    const categories = [...new Set(entries.map((item) => item.category))].sort();
    const supportsRead = readStatus || entries.some((item) => item.unread !== undefined);
    const groups = useMemo(() => {
        const rows = entries
            .filter(
                (item) =>
                    (category === "all" || category === item.category) &&
                    (status === "all" || item.unread) &&
                    matchesCrmSearch(settledSearch, [item.title, item.body, item.category]),
            )
            .sort((a, b) => {
                const left = a.createdAt ? Date.parse(a.createdAt) : 0;
                const right = b.createdAt ? Date.parse(b.createdAt) : 0;
                return (
                    (sort === "newest" ? -1 : 1) *
                    ((Number.isFinite(left) ? left : 0) - (Number.isFinite(right) ? right : 0))
                );
            });
        const days = new Map<string, HistoryEntry[]>();
        for (const item of rows) {
            const key =
                item.createdAt && Number.isFinite(Date.parse(item.createdAt))
                    ? formatDateIso(new Date(item.createdAt))
                    : "undated";
            const group = days.get(key) ?? [];
            group.push(item);
            days.set(key, group);
        }
        return [...days.entries()];
    }, [entries, settledSearch, category, status, sort]);
    const filtered = Boolean(search || category !== "all" || status !== "all");
    const clear = () => {
        setSearch("");
        setSettledSearch("");
        setCategory("all");
        setStatus("all");
        setSort("newest");
    };

    return (
        <div className={styles.page}>
            <PortalSectionNav>
                <PageHeader
                    title={title}
                    summaryLines={historySummary({
                        entries: groups.flatMap(([, entries]) => entries),
                        notifications: readStatus,
                        total,
                        unreadCount,
                        filtered,
                        now: new Date(),
                    })}
                    summaryLoading={loading}
                    summaryPlaceholder={
                        readStatus ? "Loading your notifications…" : "Loading recent updates…"
                    }
                    summaryError={
                        error
                            ? `Couldn't refresh your ${readStatus ? "notifications" : "updates"}. Try again.`
                            : undefined
                    }
                />
            </PortalSectionNav>
            {banner}
            {loading ? (
                <HistoryToolbarSkeleton readStatus={supportsRead} />
            ) : (
                <ResponsiveListToolbar
                    selection={
                        <div className={styles.filters}>
                            <div className={styles.typeSelect}>
                                <ListStatusSelect
                                    label="Type"
                                    value={category}
                                    onChange={setCategory}
                                    options={[
                                        {
                                            value: "all",
                                            label: "All types",
                                            dotClassName: "bg-brand",
                                            count: entries.length,
                                        },
                                        ...categories.map((name) => ({
                                            value: name,
                                            label: name,
                                            dotClassName:
                                                entries.find((item) => item.category === name)
                                                    ?.categoryDotClassName ?? "bg-brand",
                                            count: entries.filter((item) => item.category === name)
                                                .length,
                                        })),
                                    ]}
                                />
                            </div>
                            {supportsRead ? (
                                <ListToolbarSelect
                                    className={styles.readStatus}
                                    label="Read status"
                                    value={status}
                                    onChange={setStatus}
                                    defaultValue="all"
                                    options={[
                                        { value: "all", label: "All notifications" },
                                        { value: "unread", label: "Unread only" },
                                    ]}
                                />
                            ) : null}
                        </div>
                    }
                    search={
                        <ListSearchField
                            fullWidth
                            value={search}
                            onChange={setSearch}
                            debounceMs={0}
                            aria-label={`Search ${title.toLowerCase()}`}
                            placeholder="Search"
                            searchHelp={CRM_SEARCH_HELP.history}
                        />
                    }
                    actions={
                        <>
                            <ListToolbarSelect
                                label="Sort"
                                mobileLabel="Sort"
                                className={styles.sort}
                                value={sort}
                                onChange={setSort}
                                options={[
                                    { value: "newest", label: "Newest first" },
                                    { value: "oldest", label: "Oldest first" },
                                ]}
                            />
                            <Button
                                variant="outline"
                                size="sm"
                                className={`list-control ${styles.refresh}`}
                                aria-label="Refresh"
                                loading={refreshing}
                                onClick={onRefresh}
                            >
                                {!refreshing && <RefreshCw aria-hidden />}
                                <span className="hidden sm:inline">Refresh</span>
                            </Button>
                        </>
                    }
                    primaryAction={primaryAction}
                />
            )}
            {error && !resultsLoading ? (
                <EmptyState
                    icon={Activity}
                    variant="error"
                    heading={readStatus ? "Couldn't load notifications" : "Couldn't load updates"}
                    description="Check your internet and try again."
                >
                    <EmptyStateAction label="Try again" icon={RefreshCw} onClick={onRefresh} />
                </EmptyState>
            ) : null}
            {resultsLoading ? (
                <HistoryResultsSkeleton readStatus={supportsRead} />
            ) : groups.length ? (
                <div className={styles.groups}>
                    {groups.map(([day, rows]) => (
                        <section key={day} aria-labelledby={`history-${day}`}>
                            <div className={styles.groupHeading}>
                                <h2 id={`history-${day}`}>
                                    {day === "undated"
                                        ? "Earlier"
                                        : formatActivityDayLabel(
                                              new Date(rows[0].createdAt!),
                                              new Date(),
                                              { includeYear: true },
                                          )}
                                </h2>
                                <span>
                                    {rows.length}{" "}
                                    {supportsRead
                                        ? rows.length === 1
                                            ? "Notification"
                                            : "Notifications"
                                        : rows.length === 1
                                          ? "Update"
                                          : "Updates"}
                                </span>
                            </div>
                            <ol className={styles.list}>
                                {rows.map((item) => (
                                    <li
                                        key={item.id}
                                        className={styles.row}
                                        data-unread={item.unread || undefined}
                                        data-read={item.unread === false || undefined}
                                        data-linked-card={item.href ? "" : undefined}
                                    >
                                        {item.href ? (
                                            <CardLink
                                                href={item.href}
                                                label={`Open ${item.title}`}
                                            />
                                        ) : null}
                                        <div className={styles.subject}>
                                            <span className={cn(styles.icon, item.iconClassName)}>
                                                <item.Icon
                                                    aria-hidden
                                                    size={20}
                                                    strokeWidth={1.8}
                                                />
                                                {item.unread ? (
                                                    <span className={styles.unreadDot}>
                                                        <span className="sr-only">Unread</span>
                                                    </span>
                                                ) : null}
                                            </span>
                                            <div className={styles.copy}>
                                                <p
                                                    data-card-title
                                                    className={cn(
                                                        styles.title,
                                                        !supportsRead && styles.updateTitle,
                                                    )}
                                                >
                                                    {item.title}
                                                </p>
                                                {item.body ? (
                                                    <p
                                                        className={cn(
                                                            "body-sm text-ink-muted",
                                                            supportsRead && "truncate",
                                                        )}
                                                    >
                                                        {item.body}
                                                    </p>
                                                ) : null}
                                            </div>
                                        </div>
                                        {item.unread === undefined ? (
                                            <div className={styles.badge}>
                                                <Badge variant="neutral">{item.category}</Badge>
                                            </div>
                                        ) : null}
                                        <div className={styles.when}>
                                            {item.createdAt &&
                                            Number.isFinite(Date.parse(item.createdAt)) ? (
                                                <time
                                                    dateTime={item.createdAt}
                                                    title={formatDateIn(new Date(item.createdAt))}
                                                >
                                                    {formatTimeIn(new Date(item.createdAt))}
                                                </time>
                                            ) : (
                                                <span>Date unavailable</span>
                                            )}
                                        </div>
                                        <div className={styles.actions}>
                                            {item.action}
                                            {/* The whole row is the link (CardLink); this only signals it. */}
                                            {item.href ? (
                                                <span
                                                    aria-hidden
                                                    className={cn(
                                                        buttonVariants({
                                                            variant: "outline",
                                                            size: "icon-sm",
                                                        }),
                                                        styles.chevron,
                                                    )}
                                                >
                                                    <ChevronRight />
                                                </span>
                                            ) : null}
                                        </div>
                                    </li>
                                ))}
                            </ol>
                        </section>
                    ))}
                </div>
            ) : !error ? (
                <EmptyState
                    icon={Activity}
                    size="page"
                    variant={filtered ? "filtered" : "default"}
                    heading={
                        filtered
                            ? `No ${readStatus ? "notifications" : "updates"} match these filters`
                            : "You're up to date"
                    }
                    description={
                        filtered
                            ? readStatus
                                ? "Try a different search, type or read status."
                                : "Try a different search or type."
                            : emptyDescription
                    }
                >
                    {filtered ? (
                        <EmptyStateAction label="Clear filters" icon={Search} onClick={clear} />
                    ) : null}
                </EmptyState>
            ) : null}
            {!resultsLoading && loadingMore ? (
                <HistoryResultsSkeleton readStatus={supportsRead} loadingMore />
            ) : null}
            {!resultsLoading && !loadingMore ? footer : null}
        </div>
    );
}
