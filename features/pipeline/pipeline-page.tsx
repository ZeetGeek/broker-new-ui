"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";

import { hasUpcomingVisit, pipelineApi, sortDeals } from "@/lib/api/pipeline";
import { usePathname, useRouter, useSearchParams } from "@/lib/navigation";
import { PREF_KEYS } from "@/lib/prefs/keys";
import { readPrefJson } from "@/lib/prefs/storage";
import { EMPTY_PROPERTY_CRITERIA } from "@/lib/properties/list-criteria";
import {
    pipelineStageFromQuery,
    pipelineViewFromQuery,
} from "@/lib/properties/pipeline-stage-query";
import { StageOperationGate } from "@/lib/properties/stage-operation-gate";
import { saveWorkflowDealOffer, saveWorkflowDealStage } from "@/lib/workflows/deal-actions";
import { notifyWorkflowSaved, subscribeWorkflowSaved } from "@/lib/workflows/refresh";
import { getDealWithVisit, listDealsWithVisits } from "@/lib/workflows/visit-deal-sync";
import { usePersistedJson } from "@/hooks/use-persisted-json";

import { EmptyStateAction } from "@/components/empty-state";
import { PortalSectionNav } from "@/components/layout/portal-section-nav";
import toast, { showAppToast } from "@/components/shared/app-toast";
import { EmptyState } from "@/components/shared/empty-state";
import { AlertCircle, RefreshCw } from "@/components/shared/icons";
import { WindowVirtualGrid } from "@/components/shared/window-virtual-grid";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent } from "@/components/ui/tabs";

import { FEATURE_PLATFORM_OWNER } from "@/config";
import { useVisitsLive } from "@/features/new-site-visits/use-visits";
import { DealCard, type DealCardHandlers } from "@/features/pipeline/deal-card";
import { DealDetailModal } from "@/features/pipeline/deal-detail-modal";
import { dealLoadErrorMessage } from "@/features/pipeline/deal-load-error";
import { DealNoteModal } from "@/features/pipeline/deal-note-modal";
import { LogCallModal } from "@/features/pipeline/log-call-modal";
import { MakeOfferModal } from "@/features/pipeline/make-offer-modal";
import { PipelineBoard } from "@/features/pipeline/pipeline-board";
import {
    PipelineDoneEmpty,
    PipelineFilteredEmpty,
    PipelineFirstRunEmpty,
    PipelineOutcomeEmpty,
} from "@/features/pipeline/pipeline-empty";
import { PipelineIntro } from "@/features/pipeline/pipeline-intro";
import { PipelineMobileBoard } from "@/features/pipeline/pipeline-mobile-board";
import { PipelineOutcomeTabs } from "@/features/pipeline/pipeline-outcome-tabs";
import { PipelineBoardSkeleton } from "@/features/pipeline/pipeline-skeleton";
import { PipelineToolbar } from "@/features/pipeline/pipeline-toolbar";
import {
    findDealForMove,
    markSoldBlockedReason,
    type SaleConfirmMode,
    saleConfirmMode,
} from "@/features/pipeline/sale-mode";
import { DEAL_STAGE_META, offerAwaitingOwner } from "@/features/pipeline/stage-meta";
import {
    type StageMoveDetails,
    type StageMoveRequest,
    StageNoteModal,
} from "@/features/pipeline/stage-note-modal";
import {
    DEAL_STAGE_ORDER,
    type DealDetail,
    type DealItem,
    type DealsFilters,
    type DealsSummary,
    type DealStage,
    type DealStatus,
    type DealsView,
    DEFAULT_DEALS_FILTERS,
    effectiveDealSort,
    hasActiveDealsFilters,
    isLiveStage,
} from "@/features/pipeline/types";
import { VisitWorkflow } from "@/features/workflows/visit-workflow";

import skeletonStyles from "./pipeline-skeleton.module.css";

const PIPELINE_BATCH_SIZE = 6;

const BOARD_MEDIA_QUERY = "(min-width: 48rem)";

function subscribeBoardLayout(onChange: () => void) {
    const media = window.matchMedia(BOARD_MEDIA_QUERY);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
}

function desktopBoardSnapshot() {
    return window.matchMedia(BOARD_MEDIA_QUERY).matches;
}

function serverBoardSnapshot() {
    return false;
}

const DONE_GRID_BREAKPOINTS = [
    { minWidth: 640, columns: 2 },
    { minWidth: 1024, columns: 3 },
    { minWidth: 1280, columns: 4 },
];

type PipelinePrefs = {
    filters: DealsFilters;
    view: DealsView;
    mobileStage: DealStage;
    pinnedDealIds: string[];
};

const DEFAULT_PIPELINE_PREFS: PipelinePrefs = {
    filters: DEFAULT_DEALS_FILTERS,
    view: "board",
    mobileStage: "new",
    pinnedDealIds: [],
};

/** Shortest gap between two refreshes caused by the window regaining focus. */
const FOCUS_REFRESH_MS = 30_000;

function isDealStage(value: unknown): value is DealStage {
    return value === "new" || value === "contacted" || value === "visit" || value === "negotiation";
}

function isPipelinePrefs(value: unknown): value is PipelinePrefs {
    if (typeof value !== "object" || value === null) return false;
    const v = value as Partial<PipelinePrefs>;
    const filters = v.filters as DealsFilters | undefined;
    return (
        typeof filters === "object" &&
        filters !== null &&
        typeof filters.q === "string" &&
        (v.view === "all" ||
            v.view === "board" ||
            v.view === "sold" ||
            v.view === "lost" ||
            v.view === "done") &&
        isDealStage(v.mobileStage) &&
        Array.isArray(v.pinnedDealIds)
    );
}

function pinSort(pinnedDealIds: string[]) {
    return (a: DealItem, b: DealItem) => {
        const aPin = pinnedDealIds.includes(a.id) ? 0 : 1;
        const bPin = pinnedDealIds.includes(b.id) ? 0 : 1;
        return aPin - bPin;
    };
}

/**
 * The search lives in the address, as on My listings, so reload, Back and a
 * shared link keep it. Written without a navigation, like My listings.
 */
function writeSearchToUrl(q: string) {
    const url = new URL(window.location.href);
    if (q) url.searchParams.set("q", q);
    else url.searchParams.delete("q");
    window.history.replaceState(null, "", `${url.pathname}${url.search}`);
}

/**
 * Leaving a deal opened from its own link (`/broker/pipeline/:id`) goes back
 * to the board's address without a navigation. `router.replace` would load a
 * different page file, remount the board and drop whatever the modal just
 * started (the confirm, visit scheduler or offer form).
 */
function leaveDealUrl() {
    const { pathname, search } = window.location;
    if (pathname === "/broker/pipeline") return;
    window.history.replaceState(null, "", `/broker/pipeline${search}`);
}

/** Owner listings wait for the owner once the owner portal is live. */
function saleModeFor(deal: DealItem): SaleConfirmMode {
    return saleConfirmMode({
        isBrokerListing: Boolean(deal.property.isBrokerListing),
        ownerPortalOn: FEATURE_PLATFORM_OWNER,
    });
}

export function PipelinePage({ initialLeadId }: { initialLeadId?: string }) {
    useVisitsLive(null, 0);
    // Phones mount just their selected-stage list, without hidden drag cards/images.
    const desktopBoard = useSyncExternalStore(
        subscribeBoardLayout,
        desktopBoardSnapshot,
        serverBoardSnapshot,
    );
    const router = useRouter();
    const pathname = usePathname();
    const searchParams = useSearchParams();
    const urlStage = pipelineStageFromQuery(searchParams.get("stage"));
    const linkedView = pipelineViewFromQuery(searchParams.get("view"));
    const urlSearch = searchParams.get("q");
    const [prefs, setPrefs] = usePersistedJson<PipelinePrefs>(
        PREF_KEYS.broker.pipeline.prefs,
        DEFAULT_PIPELINE_PREFS,
        { isValid: isPipelinePrefs },
    );
    const filters = useMemo(() => {
        if (linkedView) return DEFAULT_PIPELINE_PREFS.filters;
        // A stage saved by an older build may not exist any more: drop just that.
        const stored = isDealStage(prefs.filters.stage)
            ? prefs.filters
            : { ...prefs.filters, stage: "" as const };
        const saved = urlStage ? { ...stored, stage: urlStage } : stored;
        // The address wins over the saved search.
        return urlSearch != null && urlSearch !== saved.q ? { ...saved, q: urlSearch } : saved;
    }, [prefs.filters, urlStage, linkedView, urlSearch]);
    // Once per visit: a search in the address is saved; a clean address gets
    // the saved search, the same way My listings restores its filters.
    const searchRestored = useRef(false);
    useEffect(() => {
        if (searchRestored.current || linkedView) return;
        searchRestored.current = true;
        // Read storage directly: the first render may still hold the defaults.
        const savedSearch = readPrefJson(
            PREF_KEYS.broker.pipeline.prefs,
            DEFAULT_PIPELINE_PREFS,
            isPipelinePrefs,
        ).filters.q;
        if (urlSearch == null) {
            if (savedSearch) writeSearchToUrl(savedSearch);
        } else if (urlSearch !== savedSearch) {
            setPrefs((previous) => ({
                ...previous,
                filters: { ...previous.filters, q: urlSearch },
            }));
        }
    }, [linkedView, urlSearch, setPrefs]);
    // "done" is the old combined Finished tab, still in some saved prefs.
    const view: DealsView =
        linkedView ?? (urlStage || (prefs.view as string) === "done" ? "board" : prefs.view);
    const mobileStage = urlStage ?? prefs.mobileStage;
    const { pinnedDealIds } = prefs;
    useEffect(() => {
        if (!linkedView) return;
        const timer = window.setTimeout(() => {
            setPrefs((previous) => ({
                ...previous,
                filters: { ...DEFAULT_PIPELINE_PREFS.filters },
                view: linkedView,
            }));
            const query = new URLSearchParams(searchParams.toString());
            query.delete("view");
            query.delete("q");
            router.replace(`${pathname}${query.size ? `?${query}` : ""}`, { scroll: false });
        }, 0);
        return () => window.clearTimeout(timer);
    }, [linkedView, setPrefs, searchParams, router, pathname]);
    const [stageLimits, setStageLimits] = useState<Record<DealStage, number>>({
        new: PIPELINE_BATCH_SIZE,
        contacted: PIPELINE_BATCH_SIZE,
        visit: PIPELINE_BATCH_SIZE,
        negotiation: PIPELINE_BATCH_SIZE,
    });
    const loadMoreStage = useCallback((stage: DealStage) => {
        setStageLimits((limits) => ({ ...limits, [stage]: limits[stage] + PIPELINE_BATCH_SIZE }));
    }, []);

    useEffect(() => {
        if (!urlStage) return;
        const timer = window.setTimeout(
            () =>
                setPrefs((previous) => ({
                    ...previous,
                    // Only the stage comes from the link; the broker's saved
                    // search and filters stay as they were.
                    filters: { ...previous.filters, stage: urlStage },
                    view: "board",
                    mobileStage: urlStage,
                })),
            0,
        );
        return () => window.clearTimeout(timer);
    }, [urlStage, setPrefs]);

    const setFilters = useCallback(
        (next: DealsFilters | ((prev: DealsFilters) => DealsFilters)) => {
            const resolved = typeof next === "function" ? next(filters) : next;
            setPrefs((prev) => ({ ...prev, filters: resolved }));
            if (resolved.q !== filters.q) writeSearchToUrl(resolved.q);
        },
        [filters, setPrefs],
    );

    const setMobileStage = useCallback(
        (next: DealStage) => {
            setPrefs((prev) => ({
                ...prev,
                mobileStage: next,
                filters:
                    urlStage || filters.stage ? { ...prev.filters, stage: next } : prev.filters,
            }));
            if (urlStage) {
                const query = new URLSearchParams(searchParams.toString());
                query.set("stage", next === "visit" ? "site_visit" : next);
                router.replace(`${pathname}?${query}`);
            }
        },
        [setPrefs, urlStage, filters.stage, searchParams, router, pathname],
    );

    // The search box waits for a pause in typing before it updates the filters.
    const searchTerm = filters.q.trim();

    const [deals, setDeals] = useState<DealItem[] | null>(null);
    const [summary, setSummary] = useState<DealsSummary | null>(null);
    /**
     * Whether the deals on screen were loaded with a search or filter. Empty
     * states follow this, not the controls — otherwise clearing filters shows
     * "No deals yet" for an instant while the unfiltered list is loading.
     */
    const [loadedWithFilters, setLoadedWithFilters] = useState(false);
    // Sorting happens on the device (see liveDeals / outcomeDeals), so a new
    // sort never refetches every deal.
    const requestKey = JSON.stringify([
        searchTerm,
        filters.stage,
        filters.dealType,
        filters.locality,
        filters.propertyFilters ?? null,
        filters.ownerId,
        filters.clientId,
    ]);
    // A new search or filter starts every column at its first batch again.
    const [limitsKey, setLimitsKey] = useState(requestKey);
    if (limitsKey !== requestKey) {
        setLimitsKey(requestKey);
        setStageLimits({
            new: PIPELINE_BATCH_SIZE,
            contacted: PIPELINE_BATCH_SIZE,
            visit: PIPELINE_BATCH_SIZE,
            negotiation: PIPELINE_BATCH_SIZE,
        });
    }
    /** `requestKey` of the deals on screen. Differs while a filter change loads. */
    const [loadedKey, setLoadedKey] = useState<string | null>(null);
    const [isFetching, setIsFetching] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [busyId, setBusyId] = useState<string | null>(null);
    /**
     * Failure of an action taken on the board itself (drag, call log, undo).
     * Inline and persistent — errors never go in a toast (docs/MESSAGES.md).
     */
    const [actionError, setActionError] = useState<string | null>(null);
    /** Save failures inside the modals, shown there so typed input survives. */
    const [moveError, setMoveError] = useState<string | null>(null);
    const [offerError, setOfferError] = useState<string | null>(null);
    const [noteError, setNoteError] = useState<string | null>(null);
    const [revision, setRevision] = useState(0);

    const [moveRequest, setMoveRequest] = useState<StageMoveRequest | null>(null);
    const [visitDeal, setVisitDeal] = useState<DealItem | null>(null);
    const [isSavingMove, setIsSavingMove] = useState(false);
    const [offerDealId, setOfferDealId] = useState<string | null>(null);
    const [offerMoveId, setOfferMoveId] = useState<string | null>(null);
    const [offerFallback, setOfferFallback] = useState<DealItem | null>(null);
    const [isSavingOffer, setIsSavingOffer] = useState(false);
    const [viewDealId, setViewDealId] = useState<string | null>(null);
    const [viewDetail, setViewDetail] = useState<DealDetail | null>(null);
    const [isLoadingView, setIsLoadingView] = useState(false);
    const [viewError, setViewError] = useState<string | null>(null);
    const [noteDealId, setNoteDealId] = useState<string | null>(null);
    const [noteFallback, setNoteFallback] = useState<DealItem | null>(null);
    const [isSavingNote, setIsSavingNote] = useState(false);
    const [callDealId, setCallDealId] = useState<string | null>(null);
    const [isLoggingCall, setIsLoggingCall] = useState(false);
    const [callError, setCallError] = useState<string | null>(null);
    const [stageGate] = useState(() => new StageOperationGate());
    const mounted = useRef(true);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
        };
    }, []);
    useEffect(() => {
        let cancelled = false;
        const controller = new AbortController();

        const timer = window.setTimeout(() => {
            if (cancelled) return;

            setIsFetching(true);
            setError(null);
            const requestRevision = stageGate.revision;
            const request: DealsFilters = {
                q: searchTerm,
                stage: filters.stage,
                sort: DEFAULT_DEALS_FILTERS.sort,
                dealType: filters.dealType,
                locality: filters.locality,
                ownerName: "",
                ownerId: filters.ownerId,
                clientId: filters.clientId,
                propertyFilters: filters.propertyFilters,
            };

            void listDealsWithVisits(request, controller.signal)
                .then((next) => {
                    if (cancelled || stageGate.revision !== requestRevision) return;
                    setDeals(next.items);
                    setSummary(next.summary);
                    setLoadedWithFilters(hasActiveDealsFilters(request));
                    setLoadedKey(requestKey);
                })
                .catch(() => {
                    if (!cancelled && stageGate.revision === requestRevision) {
                        setError("Couldn't load your deals. Check your internet and try again.");
                    }
                })
                .finally(() => {
                    if (!cancelled && stageGate.revision === requestRevision) setIsFetching(false);
                });
        }, 0);

        return () => {
            cancelled = true;
            controller.abort();
            window.clearTimeout(timer);
        };
    }, [
        searchTerm,
        filters.stage,
        filters.dealType,
        filters.locality,
        filters.propertyFilters,
        filters.ownerId,
        filters.clientId,
        requestKey,
        revision,
        stageGate,
    ]);

    const openVisitSchedule = useCallback(
        (deal: DealItem) => {
            if (stageGate.begin(deal.id) == null) return;
            setVisitDeal(deal);
        },
        [stageGate],
    );

    const openOfferRecord = useCallback((deal: DealItem) => {
        // The API refuses a second offer while the owner hasn't answered the first.
        if (offerAwaitingOwner(deal)) {
            setActionError(
                "This offer is waiting for the owner's answer. You can send a new one after they reply.",
            );
            return;
        }
        setOfferError(null);
        setOfferFallback(deal);
        setOfferMoveId(deal.status !== "negotiation" ? deal.id : null);
        setOfferDealId(deal.id);
    }, []);

    const requestMove = useCallback(
        (dealId: string, status: DealStatus, successMessage: string) => {
            // Snapshot the deal: the detail modal closes right after this call.
            const deal = findDealForMove(deals, viewDetail, dealId) ?? undefined;
            // A live deal entering Site visit or Negotiation books a visit or an
            // offer. Putting a finished deal back on the board is a plain move.
            const fromBoard = deal != null && isLiveStage(deal.status);
            if (status === "visit" && deal && fromBoard) {
                openVisitSchedule(deal);
                return;
            }
            if (status === "negotiation" && deal && fromBoard) {
                openOfferRecord(deal);
                return;
            }
            if (status === "closed" && deal) {
                const blocked = markSoldBlockedReason(deal, saleModeFor(deal));
                if (blocked) {
                    setActionError(blocked);
                    return;
                }
            }
            setMoveError(null);
            setMoveRequest({ dealId, status, successMessage, deal });
        },
        [deals, viewDetail, openVisitSchedule, openOfferRecord],
    );

    /** Latest detail request. An older, slower response must not replace a newer deal. */
    const viewRequest = useRef(0);
    /** A deal is opening. A background refresh then waits: it would orphan the load. */
    const viewLoading = useRef(false);
    /**
     * Opens a deal, or with `background` refreshes the open one in place: the
     * deal stays on screen (and a half-typed note with it) until the new copy
     * arrives, and a failed refresh keeps what's showing.
     */
    const openLeadView = useCallback((dealId: string, options?: { background?: boolean }) => {
        const background = options?.background ?? false;
        if (background && viewLoading.current) return;
        const request = ++viewRequest.current;
        if (!background) {
            viewLoading.current = true;
            setViewDealId(dealId);
            setViewDetail(null);
            setViewError(null);
            setIsLoadingView(true);
        }

        void getDealWithVisit(dealId)
            .then((detail) => {
                if (request === viewRequest.current) setViewDetail(detail);
            })
            .catch((loadError) => {
                if (request !== viewRequest.current || background) return;
                setViewError(dealLoadErrorMessage(loadError));
            })
            .finally(() => {
                if (request === viewRequest.current && !background) {
                    viewLoading.current = false;
                    setIsLoadingView(false);
                }
            });
    }, []);

    useEffect(() => {
        if (!initialLeadId) return;
        const timer = window.setTimeout(() => openLeadView(initialLeadId), 0);
        return () => window.clearTimeout(timer);
    }, [initialLeadId, openLeadView]);

    useEffect(() => {
        const refresh = (kind: string) => {
            if (!["contact", "visit", "property", "deal"].includes(kind)) return;
            setRevision((value) => value + 1);
            if (viewDealId) openLeadView(viewDealId, { background: true });
        };
        const unsubscribe = subscribeWorkflowSaved(refresh);
        // Coming back from WhatsApp or the dialer refreshes, but not more than
        // once in FOCUS_REFRESH_MS: each refresh reloads every deal.
        let lastFocusRefresh = Date.now();
        const focus = () => {
            if (Date.now() - lastFocusRefresh < FOCUS_REFRESH_MS) return;
            lastFocusRefresh = Date.now();
            refresh("visit");
        };
        window.addEventListener("focus", focus);
        return () => {
            unsubscribe();
            window.removeEventListener("focus", focus);
        };
    }, [openLeadView, viewDealId]);

    const applyLocalStage = useCallback(
        (dealId: string, status: DealStatus) => {
            setDeals((prev) =>
                (prev ?? []).map((deal) =>
                    deal.id === dealId
                        ? {
                              ...deal,
                              status,
                              stageEnteredAt: new Date().toISOString(),
                              resolvedAt:
                                  status === "closed" || status === "lost"
                                      ? new Date().toISOString()
                                      : null,
                          }
                        : deal,
                ),
            );
        },
        [setDeals],
    );

    const moveOptimistically = useCallback(
        (dealId: string, status: DealStage) => {
            const current = (deals ?? []).find((deal) => deal.id === dealId);
            if (!current || current.status === status) return;
            if (status === "visit") {
                openVisitSchedule(current);
                return;
            }
            if (status === "negotiation") {
                openOfferRecord(current);
                return;
            }
            // While the owner hasn't answered an offer, the deal can only be
            // marked lost (the server refuses any other move).
            if (offerAwaitingOwner(current)) {
                setActionError(
                    "This offer is waiting for the owner's answer. Wait for their reply, or mark the deal lost.",
                );
                return;
            }
            // A drop that would cancel a booked visit asks first, like the
            // "Move to" menu does. Undo can't bring the visit back.
            if (current.status === "visit" && hasUpcomingVisit(current)) {
                requestMove(
                    dealId,
                    status,
                    `Moved to ${DEAL_STAGE_META[status].label.toLowerCase()}`,
                );
                return;
            }
            const version = stageGate.begin(dealId);
            if (version == null) return;
            setBusyId(dealId);

            const previous = current.status;
            setActionError(null);
            applyLocalStage(dealId, status);

            void saveWorkflowDealStage(current, status, "", {}, FEATURE_PLATFORM_OWNER)
                .then(() => {
                    if (!mounted.current) return;
                    showAppToast(
                        {
                            variant: "success",
                            title: `Moved to ${DEAL_STAGE_META[status].label.toLowerCase()}`,
                            action: {
                                label: "Undo",
                                onClick: () => {
                                    if (!mounted.current) return;
                                    if (stageGate.begin(dealId, version) == null) {
                                        setActionError(
                                            "Couldn't undo. This deal changed or is still saving. Check its current stage.",
                                        );
                                        return;
                                    }
                                    if (previous === "visit") {
                                        stageGate.end();
                                        openVisitSchedule({ ...current, status });
                                        return;
                                    }
                                    if (previous === "negotiation") {
                                        stageGate.end();
                                        openOfferRecord({ ...current, status });
                                        return;
                                    }
                                    setBusyId(dealId);
                                    // Keep the confirmed stage visible until Undo actually saves.
                                    void saveWorkflowDealStage(
                                        { ...current, status },
                                        previous,
                                        "",
                                        {},
                                        FEATURE_PLATFORM_OWNER,
                                    )
                                        .then(() => {
                                            if (mounted.current) applyLocalStage(dealId, previous);
                                        })
                                        .catch(() => {
                                            if (mounted.current)
                                                setActionError(
                                                    "Couldn't undo the move. The board now shows the saved stage.",
                                                );
                                        })
                                        .finally(() => {
                                            stageGate.end();
                                            if (mounted.current) {
                                                setBusyId(null);
                                                setRevision((value) => value + 1);
                                            }
                                        });
                                },
                            },
                        },
                        { duration: 5_000 },
                    );
                })
                .catch((moveError) => {
                    if (!mounted.current) return;
                    setDeals(
                        (items) =>
                            items?.map((item) => (item.id === dealId ? current : item)) ?? null,
                    );
                    setActionError(
                        moveError instanceof Error
                            ? moveError.message
                            : "Couldn't move this deal. It's back where it was. Try again.",
                    );
                })
                .finally(() => {
                    stageGate.end();
                    if (mounted.current) {
                        setBusyId(null);
                        setRevision((value) => value + 1);
                    }
                });
        },
        [
            applyLocalStage,
            deals,
            stageGate,
            openVisitSchedule,
            openOfferRecord,
            requestMove,
            setDeals,
        ],
    );

    const handleConfirmMove = useCallback(
        async (note: string, details: StageMoveDetails = {}) => {
            if (!moveRequest) return;
            if (stageGate.begin(moveRequest.dealId) == null) return;

            const deal = findDealForMove(deals, moveRequest.deal ?? null, moveRequest.dealId);

            setIsSavingMove(true);
            setBusyId(moveRequest.dealId);
            try {
                setMoveError(null);
                if (!deal) throw new Error("Reload this deal before changing its stage.");
                const result = await saveWorkflowDealStage(
                    moveRequest.deal ?? deal,
                    moveRequest.status,
                    note,
                    details,
                    FEATURE_PLATFORM_OWNER,
                );
                setMoveRequest(null);
                toast.success(
                    result === "owner"
                        ? "Sent to the owner to confirm"
                        : moveRequest.status === "closed"
                          ? details.closedAs === "rent" ||
                            (!details.closedAs && deal.property.isRent)
                              ? "Marked as rented"
                              : "Marked as sold"
                          : moveRequest.successMessage,
                );
            } catch (saveError) {
                setMoveError(
                    saveError instanceof Error
                        ? saveError.message
                        : "Couldn't save that. Your note is still here. Try again.",
                );
            } finally {
                stageGate.end();
                setIsSavingMove(false);
                setBusyId(null);
                setRevision((value) => value + 1);
            }
        },
        [deals, moveRequest, stageGate],
    );

    const handleConfirmOffer = useCallback(
        async (offerAmount: number, notes: string) => {
            if (!offerDealId) return;
            if (stageGate.begin(offerDealId) == null) return;

            setIsSavingOffer(true);
            setBusyId(offerDealId);
            try {
                setOfferError(null);
                await saveWorkflowDealOffer(offerDealId, offerAmount, notes);
                notifyWorkflowSaved("deal");
                // Show the saved amount immediately; the refresh below reconciles
                // the server's stage, history and summary counts.
                setDeals(
                    (previous) =>
                        previous?.map((deal) =>
                            deal.id === offerDealId
                                ? {
                                      ...deal,
                                      status: "negotiation",
                                      stageEnteredAt:
                                          deal.status === "negotiation"
                                              ? deal.stageEnteredAt
                                              : new Date().toISOString(),
                                      offerAmountInr: offerAmount,
                                  }
                                : deal,
                        ) ?? null,
                );
                setOfferDealId(null);
                setOfferMoveId(null);
                setOfferFallback(null);
                toast.message("offer-saved");
            } catch (saveError) {
                setOfferError(
                    saveError instanceof Error
                        ? saveError.message
                        : "Couldn't save the offer. Your amount is still here. Try again.",
                );
            } finally {
                stageGate.end();
                setIsSavingOffer(false);
                setBusyId(null);
                setRevision((value) => value + 1);
            }
        },
        [offerDealId, stageGate, setDeals],
    );

    const handleConfirmNote = useCallback(
        async (note: string) => {
            if (!noteDealId) return;
            const current = (deals ?? []).find((deal) => deal.id === noteDealId) ?? noteFallback;
            if (!current) return;
            if (stageGate.begin(noteDealId) == null) return;

            setIsSavingNote(true);
            setBusyId(noteDealId);
            try {
                setNoteError(null);
                await pipelineApi.setNote(noteDealId, current.status, note);
                setNoteDealId(null);
                setNoteFallback(null);
                toast.message("note-saved");
            } catch (saveError) {
                setNoteError(
                    saveError instanceof Error
                        ? saveError.message
                        : "Couldn't save the note. Your text is still here. Try again.",
                );
            } finally {
                stageGate.end();
                setIsSavingNote(false);
                setBusyId(null);
                setRevision((value) => value + 1);
            }
        },
        [deals, noteDealId, noteFallback, stageGate],
    );

    const handleConfirmCall = useCallback(
        async (note: string) => {
            if (!callDealId) return;
            if (stageGate.begin(callDealId) == null) return;

            setIsLoggingCall(true);
            setBusyId(callDealId);
            try {
                setCallError(null);
                await pipelineApi.logContact(callDealId, note);
                setCallDealId(null);
                toast.message("call-logged");
            } catch (logError) {
                setCallError(
                    logError instanceof Error
                        ? logError.message
                        : "Couldn't log that call. Your note is still here. Try again.",
                );
            } finally {
                stageGate.end();
                setIsLoggingCall(false);
                setBusyId(null);
                setRevision((value) => value + 1);
            }
        },
        [callDealId, stageGate],
    );

    const handlers = useMemo<DealCardHandlers>(
        () => ({
            onView: (dealId) => {
                openLeadView(dealId);
            },
            onAdvance: (dealId, stage) => {
                requestMove(
                    dealId,
                    stage,
                    `Moved to ${DEAL_STAGE_META[stage].label.toLowerCase()}`,
                );
            },
            onLogContact: (dealId) => {
                setCallError(null);
                setCallDealId(dealId);
            },
            onClose: (dealId) => {
                requestMove(dealId, "closed", "Marked as sold");
            },
            onLose: (dealId) => {
                requestMove(dealId, "lost", "Marked as lost");
            },
            onReopen: (dealId, stage) => {
                requestMove(dealId, stage, "Back on the board");
            },
            onMakeOffer: (dealId) => {
                const deal = deals?.find((item) => item.id === dealId);
                if (deal) openOfferRecord(deal);
            },
            onPin: (dealId) => {
                toast.message(
                    pinnedDealIds.includes(dealId) ? "property-unpinned" : "property-pinned",
                );
                setPrefs((prev) => ({
                    ...prev,
                    pinnedDealIds: prev.pinnedDealIds.includes(dealId)
                        ? prev.pinnedDealIds.filter((id) => id !== dealId)
                        : [...prev.pinnedDealIds, dealId],
                }));
            },
            onNote: (dealId) => {
                setNoteError(null);
                setNoteFallback(null);
                setNoteDealId(dealId);
            },
        }),
        [openLeadView, requestMove, setPrefs, deals, openOfferRecord, pinnedDealIds],
    );

    const handlePatch = useCallback(
        (patch: Partial<DealsFilters>) => {
            setFilters((prev) => ({ ...prev, ...patch }));
        },
        [setFilters],
    );

    const handleClearSearch = useCallback(() => {
        setFilters((prev) => ({
            ...prev,
            q: "",
            dealType: "",
            locality: "",
            ownerName: "",
            ownerId: "",
            clientId: "",
            stage: "",
            propertyFilters: { ...EMPTY_PROPERTY_CRITERIA },
        }));
        setPrefs((prev) => ({ ...prev, view: "board" }));
        if (searchParams.has("stage")) {
            const query = new URLSearchParams(searchParams.toString());
            query.delete("stage");
            // setFilters has just taken the search out of the address.
            query.delete("q");
            router.replace(`${pathname}${query.size ? `?${query}` : ""}`);
        }
    }, [setFilters, setPrefs, searchParams, router, pathname]);

    const clearStage = () => {
        setFilters((previous) => ({ ...previous, stage: "" }));
        const query = new URLSearchParams(searchParams.toString());
        query.delete("stage");
        router.replace(`${pathname}${query.size ? `?${query}` : ""}`, { scroll: false });
    };

    // Keep the drop destination visible while its form is open, even if an older
    // server response arrives. Dismissing the form simply removes this preview.
    const filteredDeals = useMemo(
        () =>
            visitDeal || offerMoveId
                ? (deals ?? []).map((deal) =>
                      deal.id === visitDeal?.id
                          ? { ...deal, status: "visit" as const }
                          : deal.id === offerMoveId
                            ? { ...deal, status: "negotiation" as const }
                            : deal,
                  )
                : (deals ?? []),
        [deals, visitDeal, offerMoveId],
    );

    const liveDeals = useMemo(() => {
        const live = filteredDeals.filter((deal) => isLiveStage(deal.status));
        return sortDeals(live, filters.sort).sort(pinSort(pinnedDealIds));
    }, [filteredDeals, pinnedDealIds, filters.sort]);

    const outcomeDeals = useMemo(() => {
        if (view === "board") return [];
        const status = view === "sold" ? "closed" : view === "lost" ? "lost" : null;
        // A board-only sort (next visit, longest without contact) means nothing
        // here; re-sort locally rather than refetching on every tab switch.
        return sortDeals(
            status ? filteredDeals.filter((deal) => deal.status === status) : filteredDeals,
            effectiveDealSort(filters.sort, view),
        ).sort(pinSort(pinnedDealIds));
    }, [filteredDeals, view, pinnedDealIds, filters.sort]);

    const dealsByStage = useMemo(() => {
        const grouped = Object.fromEntries(
            DEAL_STAGE_ORDER.map((stage) => [stage, [] as DealItem[]]),
        ) as Record<DealStage, DealItem[]>;

        for (const deal of liveDeals) {
            if (isLiveStage(deal.status)) grouped[deal.status].push(deal);
        }

        return grouped;
    }, [liveDeals]);

    const moveDeal =
        moveRequest != null
            ? findDealForMove(deals, moveRequest.deal ?? null, moveRequest.dealId)
            : null;

    const offerDeal =
        offerDealId != null
            ? ((deals ?? []).find((deal) => deal.id === offerDealId) ?? offerFallback)
            : null;

    const noteDeal =
        noteDealId != null
            ? ((deals ?? []).find((deal) => deal.id === noteDealId) ?? noteFallback)
            : null;

    const isFirstLoad = deals === null;
    // Describes the deals on screen, so a pending clear never flashes first-run copy.
    const hasSearch = loadedWithFilters;
    // Changed search or filters: the previous deals stay on screen, dimmed,
    // until the new ones arrive (same as My listings).
    const isStale = !isFirstLoad && loadedKey !== requestKey;
    const visibleDealCount = view === "board" ? liveDeals.length : outcomeDeals.length;
    const showingPreviousResults = isStale && visibleDealCount > 0;
    // Placeholders only when there is nothing on screen to keep.
    const resultsLoading = (isFirstLoad && isFetching) || (isStale && !showingPreviousResults);
    const isFirstRun =
        !hasSearch &&
        summary != null &&
        summary.liveTotal + summary.closedCount + summary.lostCount === 0;

    function renderDealCard(deal: DealItem) {
        return (
            <DealCard
                deal={deal}
                handlers={handlers}
                isBusy={busyId === deal.id}
                isPinned={pinnedDealIds.includes(deal.id)}
            />
        );
    }

    const selectView = (value: string) => {
        if (value !== "all" && value !== "board" && value !== "sold" && value !== "lost") return;
        const active = value !== "board";
        if (active && searchParams.has("stage")) {
            const query = new URLSearchParams(searchParams.toString());
            query.delete("stage");
            router.replace(`${pathname}${query.size ? `?${query}` : ""}`);
        }
        setPrefs((prev) => ({
            ...prev,
            view: value,
            filters: active ? { ...prev.filters, stage: "" } : prev.filters,
        }));
    };

    return (
        <Tabs value={view} className="gap-4 min-inline-0 md:gap-5" onValueChange={selectView}>
            <PortalSectionNav>
                <PipelineIntro
                    deals={view === "board" ? liveDeals : outcomeDeals}
                    view={view}
                    hasActiveFilters={hasSearch}
                    // The count belongs to the previous search until the new deals arrive.
                    isLoading={(isFirstLoad && isFetching) || isStale}
                    hasError={error != null}
                />
            </PortalSectionNav>
            {filters.stage ? (
                <div className="body-sm flex flex-wrap items-center gap-3 text-ink-muted">
                    <span>Showing {DEAL_STAGE_META[filters.stage].label} deals</span>
                    <button
                        type="button"
                        onClick={clearStage}
                        className="font-medium text-brand underline"
                    >
                        Show all stages
                    </button>
                </div>
            ) : null}
            <PipelineToolbar
                filters={filters}
                view={view}
                onPatch={handlePatch}
                leading={
                    <PipelineOutcomeTabs
                        onChange={selectView}
                        view={view}
                        isLoading={isFirstLoad && isFetching}
                        counts={{
                            all:
                                summary != null
                                    ? summary.liveTotal + summary.closedCount + summary.lostCount
                                    : null,
                            board: summary?.liveTotal ?? null,
                            sold: summary?.closedCount ?? null,
                            lost: summary?.lostCount ?? null,
                        }}
                    />
                }
            />

            {error && !isFirstLoad ? (
                <div role="alert" className="body-sm flex flex-wrap items-center gap-3 text-danger">
                    <p>{error}</p>
                    <Button variant="outline" onClick={() => setRevision((value) => value + 1)}>
                        Try again
                    </Button>
                </div>
            ) : null}

            {actionError ? (
                <div
                    role="alert"
                    className="
                      body-sm flex items-start justify-between gap-3 rounded-card border
                      border-danger/30 bg-danger-soft px-4 py-3 text-danger
                    "
                >
                    <span>{actionError}</span>
                    <button
                        type="button"
                        onClick={() => setActionError(null)}
                        className="shrink-0 font-medium underline"
                    >
                        Dismiss
                    </button>
                </div>
            ) : null}

            <TabsContent
                key={view}
                value={view}
                aria-busy={!error && (resultsLoading || isFetching)}
                className={
                    showingPreviousResults && !error ? "pointer-events-none opacity-60" : undefined
                }
            >
                {isFetching && !isFirstLoad && !resultsLoading && !showingPreviousResults ? (
                    <span role="status" className="sr-only">
                        Updating your deals…
                    </span>
                ) : null}
                {error && isStale ? (
                    <EmptyState
                        size="page"
                        variant="error"
                        icon={AlertCircle}
                        heading="Couldn't load these deals"
                        description="Check your internet and try again."
                    />
                ) : resultsLoading ? (
                    <PipelineBoardSkeleton view={view} mobileStage={mobileStage} />
                ) : isFirstLoad && error ? (
                    <EmptyState
                        size="page"
                        variant="error"
                        icon={AlertCircle}
                        heading="Couldn't load your pipeline"
                        description="Check your internet and try again."
                    >
                        <EmptyStateAction
                            label="Try again"
                            icon={RefreshCw}
                            onClick={() => setRevision((value) => value + 1)}
                        />
                    </EmptyState>
                ) : isFirstRun && (view === "board" || view === "all") ? (
                    <PipelineFirstRunEmpty />
                ) : view !== "board" ? (
                    outcomeDeals.length === 0 ? (
                        hasSearch ? (
                            <PipelineFilteredEmpty onClear={handleClearSearch} />
                        ) : view === "all" ? (
                            <PipelineFirstRunEmpty />
                        ) : (
                            <PipelineOutcomeEmpty outcome={view} />
                        )
                    ) : (
                        <div className={skeletonStyles.resultsReveal}>
                            <WindowVirtualGrid
                                items={outcomeDeals}
                                getKey={(deal) => deal.id}
                                estimateRowHeight={360}
                                gridClassName="grid grid-cols-1 inline-full sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
                                gap="card-grid"
                                breakpoints={DONE_GRID_BREAKPOINTS}
                                ariaLabel={
                                    view === "all"
                                        ? "All deals"
                                        : view === "sold"
                                          ? "Completed deals"
                                          : "Lost deals"
                                }
                                renderItem={renderDealCard}
                            />
                        </div>
                    )
                ) : liveDeals.length === 0 ? (
                    hasSearch ? (
                        <PipelineFilteredEmpty onClear={handleClearSearch} />
                    ) : (
                        <PipelineDoneEmpty />
                    )
                ) : (
                    <div className={skeletonStyles.resultsReveal}>
                        {desktopBoard ? (
                            <PipelineBoard
                                dealsByStage={dealsByStage}
                                allLiveDeals={liveDeals}
                                handlers={handlers}
                                busyId={busyId}
                                pendingDealId={visitDeal?.id ?? offerMoveId ?? undefined}
                                pinnedDealIds={pinnedDealIds}
                                onDropDeal={moveOptimistically}
                                stageLimits={stageLimits}
                                onLoadMore={loadMoreStage}
                            />
                        ) : (
                            <PipelineMobileBoard
                                stageFilter={filters.stage}
                                active={mobileStage}
                                onChange={setMobileStage}
                                dealsByStage={dealsByStage}
                                allLiveDeals={liveDeals}
                                handlers={handlers}
                                busyId={busyId}
                                pendingDealId={visitDeal?.id ?? offerMoveId ?? undefined}
                                pinnedDealIds={pinnedDealIds}
                                onDropDeal={moveOptimistically}
                                stageLimits={stageLimits}
                                onLoadMore={loadMoreStage}
                            />
                        )}
                    </div>
                )}
            </TabsContent>

            {visitDeal ? (
                <VisitWorkflow
                    key={visitDeal.id}
                    lockedLeadId={visitDeal.id}
                    target={{
                        kind: "visit",
                        mode: "schedule",
                        intent: {
                            leadId: visitDeal.id,
                            clientId: visitDeal.buyer.id,
                            propertyId: visitDeal.property.id,
                        },
                    }}
                    onClose={() => {
                        // Retire reads that started before the booking finished.
                        stageGate.end();
                        setVisitDeal(null);
                        setRevision((value) => value + 1);
                    }}
                    onSaved={() => applyLocalStage(visitDeal.id, "visit")}
                />
            ) : null}

            <StageNoteModal
                open={moveRequest != null}
                deal={moveDeal}
                saleMode={moveDeal ? saleModeFor(moveDeal) : "immediate"}
                request={moveRequest}
                isSaving={isSavingMove}
                submitError={moveError}
                onConfirm={(note, details) => {
                    void handleConfirmMove(note, details);
                }}
                onCancel={() => {
                    if (!isSavingMove) setMoveRequest(null);
                }}
            />

            <MakeOfferModal
                open={offerDealId != null}
                deal={offerDeal}
                isSaving={isSavingOffer}
                submitError={offerError}
                onConfirm={(offerAmount, notes) => {
                    void handleConfirmOffer(offerAmount, notes);
                }}
                onCancel={() => {
                    if (!isSavingOffer) {
                        setOfferDealId(null);
                        setOfferMoveId(null);
                        setOfferFallback(null);
                    }
                }}
            />

            <LogCallModal
                open={callDealId != null}
                deal={(deals ?? []).find((deal) => deal.id === callDealId) ?? null}
                isSaving={isLoggingCall}
                submitError={callError}
                onConfirm={(note) => {
                    void handleConfirmCall(note);
                }}
                onCancel={() => {
                    if (!isLoggingCall) setCallDealId(null);
                }}
            />
            <DealNoteModal
                open={noteDealId != null}
                deal={noteDeal}
                isSaving={isSavingNote}
                submitError={noteError}
                onConfirm={(note) => {
                    void handleConfirmNote(note);
                }}
                onCancel={() => {
                    if (!isSavingNote) {
                        setNoteDealId(null);
                        setNoteFallback(null);
                    }
                }}
            />

            <DealDetailModal
                open={viewDealId != null}
                deal={viewDetail}
                isLoading={isLoadingView}
                error={viewError}
                onRetry={() => {
                    if (viewDealId) openLeadView(viewDealId);
                }}
                isBusy={busyId != null || isSavingMove}
                onSaveNote={
                    // Finished and lost deals are locked; put one back on the board to edit it.
                    viewDetail && isLiveStage(viewDetail.status)
                        ? async (note) => {
                              const deal = viewDetail;
                              const version = stageGate.begin(deal.id);
                              if (version == null)
                                  throw new Error(
                                      "Another change is still saving. Try again in a moment.",
                                  );
                              setBusyId(deal.id);
                              try {
                                  await pipelineApi.setNote(deal.id, deal.status, note);
                                  setViewDetail((current) =>
                                      current?.id === deal.id ? { ...current, note } : current,
                                  );
                                  setDeals(
                                      (current) =>
                                          current?.map((item) =>
                                              item.id === deal.id ? { ...item, note } : item,
                                          ) ?? null,
                                  );
                                  toast.message("note-saved");
                              } finally {
                                  stageGate.end();
                                  setBusyId(null);
                                  setRevision((current) => current + 1);
                              }
                              const refreshRevision = stageGate.revision;
                              // Refresh activity without treating a failed read as a failed save.
                              // With the booked visit, so "Scheduled visit" doesn't drop out.
                              void getDealWithVisit(deal.id)
                                  .then((latest) => {
                                      if (stageGate.revision === refreshRevision)
                                          setViewDetail((current) =>
                                              current?.id === deal.id ? latest : current,
                                          );
                                  })
                                  .catch(() => {});
                          }
                        : undefined
                }
                onMakeOffer={
                    viewDetail &&
                    isLiveStage(viewDetail.status) &&
                    !viewDetail.property.isSold &&
                    !offerAwaitingOwner(viewDetail)
                        ? () => {
                              openOfferRecord(viewDetail);
                              setViewDealId(null);
                              setViewDetail(null);
                              setViewError(null);
                              if (initialLeadId) leaveDealUrl();
                          }
                        : undefined
                }
                onStageAction={(status) => {
                    if (!viewDetail || busyId != null || isSavingMove) return;
                    requestMove(
                        viewDetail.id,
                        status,
                        status === "closed"
                            ? "Marked as sold"
                            : `Moved to ${DEAL_STAGE_META[status as DealStage].label.toLowerCase()}`,
                    );
                    setViewDealId(null);
                    setViewDetail(null);
                    setViewError(null);
                    if (initialLeadId) leaveDealUrl();
                }}
                onClose={() => {
                    setViewDealId(null);
                    setViewDetail(null);
                    setViewError(null);
                    if (initialLeadId) leaveDealUrl();
                }}
            />
        </Tabs>
    );
}
