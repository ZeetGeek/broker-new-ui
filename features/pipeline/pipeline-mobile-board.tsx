"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";

import { cn } from "@/lib/utils";

import { EmptyState } from "@/components/empty-state";
import { IconButton } from "@/components/shared/icon-button";
import { ChevronLeft, ChevronRight } from "@/components/shared/icons";
import { Button } from "@/components/ui/button";

import type { DealCardHandlers } from "@/features/pipeline/deal-card";
import { DraggableDealCard } from "@/features/pipeline/draggable-deal-card";
import { PipelineDndShell } from "@/features/pipeline/pipeline-dnd-shell";
import { PipelineStageHeader } from "@/features/pipeline/pipeline-stage-header";
import { DEAL_STAGE_META } from "@/features/pipeline/stage-meta";
import { DEAL_STAGE_ORDER, type DealItem, type DealStage } from "@/features/pipeline/types";
import { applyStageOrder, usePipelineDnd } from "@/features/pipeline/use-pipeline-dnd";

import styles from "./pipeline-mobile-board.module.css";

/** Column offsets are relative to the positioned rail, not its parent's page inset. */
function stageOffset(rail: HTMLElement, lane: HTMLElement) {
    return lane.offsetLeft - Number.parseFloat(getComputedStyle(rail).paddingInlineStart || "0");
}

/**
 * One lane is the full screen width, so dnd-kit's default edge speed skips
 * several stages before a finger can react. Slower lets the broker watch the
 * stage name change and let go on the one they want.
 */
const PHONE_AUTO_SCROLL = { acceleration: 4 };

/** The lane whose start is closest to the rail's current scroll position. */
function nearestLane(rail: HTMLElement): HTMLElement | null {
    return Array.from(
        rail.querySelectorAll<HTMLElement>("[data-stage]"),
    ).reduce<HTMLElement | null>(
        (best, lane) =>
            !best ||
            Math.abs(stageOffset(rail, lane) - rail.scrollLeft) <
                Math.abs(stageOffset(rail, best) - rail.scrollLeft)
                ? lane
                : best,
        null,
    );
}

/**
 * Swipe between stages; the page handles vertical scrolling at the cards' natural height.
 *
 * Hold a card to pick it up (same hold-to-drag as the tablet board), then drag it
 * toward the left or right edge: the rail scrolls to the neighbouring stage and
 * the card drops there. Dragging up or down reorders within the stage.
 */
export function PipelineMobileBoard({
    active,
    onChange,
    dealsByStage,
    allLiveDeals,
    handlers,
    busyId,
    pendingDealId,
    pinnedDealIds,
    onDropDeal,
    stageLimits,
    onLoadMore,
    stageFilter = "",
}: {
    active: DealStage;
    onChange: (stage: DealStage) => void;
    dealsByStage: Record<DealStage, DealItem[]>;
    allLiveDeals: DealItem[];
    handlers: DealCardHandlers;
    busyId: string | null;
    pendingDealId?: string;
    pinnedDealIds: string[];
    onDropDeal: (dealId: string, stage: DealStage) => void;
    stageLimits: Record<DealStage, number>;
    onLoadMore: (stage: DealStage) => void;
    stageFilter?: DealStage | "";
}) {
    const id = useId();
    const railRef = useRef<HTMLDivElement>(null);
    const syncedStage = useRef<DealStage | null>(null);
    const activeRef = useRef(active);
    const scrollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const stages = stageFilter ? [stageFilter] : DEAL_STAGE_ORDER;
    // The stage under the finger, read every scroll frame so the name keeps up
    // with the slide. The page itself only switches once scrolling settles.
    const [liveStage, setLiveStage] = useState<DealStage | null>(null);
    const [lastActive, setLastActive] = useState(active);
    if (lastActive !== active) {
        // The page caught up (or a tab changed it): follow the page again.
        setLastActive(active);
        setLiveStage(null);
    }
    const shownStage = liveStage && stages.includes(liveStage) ? liveStage : active;
    const index = Math.max(0, stages.indexOf(shownStage));
    const liveFrame = useRef<number | null>(null);
    const dnd = usePipelineDnd({ deals: allLiveDeals, pinnedDealIds, onDrop: onDropDeal });
    const isDragging = dnd.activeId != null;
    const wasDragging = useRef(false);
    /** Last stage the card hovered; where the drop went, so the rail settles there. */
    const lastOverStage = useRef<DealStage | null>(null);

    useLayoutEffect(() => {
        activeRef.current = active;
    }, [active]);

    useLayoutEffect(() => {
        const rail = railRef.current;
        if (!rail) return;
        const alignStage = () => {
            const lane = rail.querySelector<HTMLElement>(`[data-stage="${activeRef.current}"]`);
            if (lane) rail.scrollLeft = stageOffset(rail, lane);
        };
        window.addEventListener("resize", alignStage);
        return () => {
            window.removeEventListener("resize", alignStage);
            if (scrollTimer.current) clearTimeout(scrollTimer.current);
            if (liveFrame.current != null) cancelAnimationFrame(liveFrame.current);
        };
    }, []);

    useLayoutEffect(() => {
        const rail = railRef.current;
        if (syncedStage.current === active && !stageFilter) return;
        syncedStage.current = active;
        const lane = rail?.querySelector<HTMLElement>(`[data-stage="${active}"]`);
        if (rail && lane) rail.scrollLeft = stageOffset(rail, lane);
    }, [active, stageFilter]);

    function navigate(nextIndex: number) {
        const stage = stages[nextIndex];
        const rail = railRef.current;
        const lane = rail?.querySelector<HTMLElement>(`[data-stage="${stage}"]`);
        if (!stage || !rail || !lane) return;
        setLiveStage(stage);
        rail.scrollTo({
            left: stageOffset(rail, lane),
            behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
                ? "instant"
                : "smooth",
        });
    }

    useEffect(() => {
        if (dnd.overStage) lastOverStage.current = dnd.overStage;
    }, [dnd.overStage]);

    // Snap is off while dragging so edge auto-scroll can move the rail freely.
    // Once the card is dropped, settle on the stage it landed in (or, if it
    // was let go outside every stage, whichever the rail ended nearest).
    useEffect(() => {
        if (isDragging) {
            wasDragging.current = true;
            lastOverStage.current = null;
            return;
        }
        if (!wasDragging.current) return;
        wasDragging.current = false;
        const rail = railRef.current;
        const target = lastOverStage.current;
        lastOverStage.current = null;
        const lane =
            (target && rail?.querySelector<HTMLElement>(`[data-stage="${target}"]`)) ||
            (rail && nearestLane(rail));
        if (!rail || !lane) return;
        rail.scrollTo({ left: stageOffset(rail, lane), behavior: "instant" });
        const stage = lane.dataset.stage as DealStage | undefined;
        if (stage && stage !== activeRef.current) {
            syncedStage.current = stage;
            onChange(stage);
        }
    }, [isDragging, onChange]);

    return (
        <PipelineDndShell
            dnd={dnd}
            allLiveDeals={allLiveDeals}
            handlers={handlers}
            pinnedDealIds={pinnedDealIds}
            autoScroll={PHONE_AUTO_SCROLL}
        >
            <div className={styles.board}>
                {stages.length > 1 ? (
                    <nav className={styles.stageNav} aria-label="Pipeline stages">
                        <IconButton
                            size="md"
                            appearance="outline"
                            aria-label="Previous stage"
                            disabled={index === 0}
                            onClick={() => navigate(index - 1)}
                        >
                            <ChevronLeft aria-hidden size={18} />
                        </IconButton>
                        <span
                            className={styles.stageName}
                            role="status"
                            aria-live="polite"
                            aria-atomic="true"
                        >
                            <span
                                aria-hidden
                                className={cn(
                                    "shrink-0 rounded-full block-2 inline-2",
                                    DEAL_STAGE_META[stages[index]].dotClass,
                                )}
                            />
                            {DEAL_STAGE_META[stages[index]].label}
                        </span>
                        <IconButton
                            size="md"
                            appearance="outline"
                            aria-label="Next stage"
                            disabled={index === stages.length - 1}
                            onClick={() => navigate(index + 1)}
                        >
                            <ChevronRight aria-hidden size={18} />
                        </IconButton>
                    </nav>
                ) : null}
                <p id={`${id}-hint`} className="sr-only">
                    Swipe left or right to browse stages, or focus the board and use the left and
                    right arrow keys. Scroll down the page to see more deals. Open a deal for its
                    full details. Touch and hold a deal, then drag it to an edge to move it to
                    another stage.
                </p>
                <div
                    ref={railRef}
                    className={styles.rail}
                    data-dragging={isDragging || undefined}
                    role="region"
                    aria-label="Pipeline stages"
                    aria-describedby={`${id}-hint`}
                    tabIndex={0}
                    onKeyDown={(event) => {
                        if (event.target !== event.currentTarget) return;
                        if (event.key === "ArrowRight" && index < stages.length - 1) {
                            event.preventDefault();
                            navigate(index + 1);
                        } else if (event.key === "ArrowLeft" && index > 0) {
                            event.preventDefault();
                            navigate(index - 1);
                        }
                    }}
                    onScroll={() => {
                        if (liveFrame.current == null) {
                            liveFrame.current = requestAnimationFrame(() => {
                                liveFrame.current = null;
                                const rail = railRef.current;
                                const stage = rail
                                    ? (nearestLane(rail)?.dataset.stage as DealStage | undefined)
                                    : undefined;
                                if (stage) setLiveStage(stage);
                            });
                        }
                        if (scrollTimer.current) clearTimeout(scrollTimer.current);
                        scrollTimer.current = setTimeout(() => {
                            const rail = railRef.current;
                            if (!rail) return;
                            const nearest = nearestLane(rail);
                            const stage = nearest?.dataset.stage as DealStage | undefined;
                            if (stage && stage !== activeRef.current) {
                                syncedStage.current = stage;
                                onChange(stage);
                            }
                        }, 120);
                    }}
                >
                    {stages.map((stage) => (
                        <MobileStageLane
                            key={stage}
                            id={id}
                            stage={stage}
                            deals={applyStageOrder(dealsByStage[stage], dnd.stageOrder[stage])}
                            handlers={handlers}
                            busyId={busyId}
                            pendingDealId={pendingDealId}
                            pinnedDealIds={pinnedDealIds}
                            isDropTarget={dnd.overStage === stage}
                            visibleLimit={stageLimits[stage]}
                            onLoadMore={() => onLoadMore(stage)}
                        />
                    ))}
                </div>
            </div>
        </PipelineDndShell>
    );
}

function MobileStageLane({
    id,
    stage,
    deals,
    handlers,
    busyId,
    pendingDealId,
    pinnedDealIds,
    isDropTarget,
    visibleLimit,
    onLoadMore,
}: {
    id: string;
    stage: DealStage;
    deals: DealItem[];
    handlers: DealCardHandlers;
    busyId: string | null;
    pendingDealId?: string;
    pinnedDealIds: string[];
    isDropTarget: boolean;
    visibleLimit: number;
    onLoadMore: () => void;
}) {
    const { setNodeRef, isOver } = useDroppable({ id: stage });
    const meta = DEAL_STAGE_META[stage];
    const highlighted = isDropTarget || isOver;
    // Same pin-first order the drag hook reads indices from.
    const orderedDeals = [...deals].sort(
        (a, b) => Number(pinnedDealIds.includes(b.id)) - Number(pinnedDealIds.includes(a.id)),
    );
    const visibleDeals = orderedDeals.slice(0, visibleLimit);
    // A dropped card needs a destination node even past the first batch.
    const pendingDeal = orderedDeals.find((deal) => deal.id === pendingDealId);
    if (pendingDeal && !visibleDeals.some((deal) => deal.id === pendingDeal.id)) {
        visibleDeals.push(pendingDeal);
    }
    const remaining = deals.length - visibleDeals.length;

    return (
        <section
            ref={setNodeRef}
            id={`${id}-column-${stage}`}
            data-stage={stage}
            className={cn(
                styles.column,
                "transition-colors duration-160",
                highlighted ? "border-dashed border-brand bg-brand-soft/40" : meta.columnClass,
            )}
            aria-labelledby={`${id}-${stage}`}
        >
            <PipelineStageHeader stage={stage} deals={deals} labelId={`${id}-${stage}`} />
            <div className={styles.deals} role="region" aria-label={`${meta.label} deals`}>
                {deals.length ? (
                    <SortableContext
                        items={visibleDeals.map((deal) => deal.id)}
                        strategy={verticalListSortingStrategy}
                    >
                        {visibleDeals.map((deal) => (
                            <DraggableDealCard
                                key={deal.id}
                                deal={deal}
                                handlers={handlers}
                                isBusy={busyId === deal.id}
                                isPinned={pinnedDealIds.includes(deal.id)}
                            />
                        ))}
                        {remaining > 0 ? (
                            <Button
                                variant="outline"
                                className={styles.loadMore}
                                onClick={onLoadMore}
                            >
                                Load more <span className="tabular">({remaining})</span>
                            </Button>
                        ) : null}
                    </SortableContext>
                ) : highlighted ? (
                    <p className="body-sm rounded-card border border-dashed border-brand px-3 py-8 text-center text-brand-text">
                        Drop here
                    </p>
                ) : (
                    <EmptyState
                        size="card"
                        className="flex-none!"
                        visualClassName={meta.emptyIconClass}
                        icon={meta.icon}
                        heading="No deals here yet"
                        description={meta.emptyHint + "."}
                    />
                )}
            </div>
        </section>
    );
}
