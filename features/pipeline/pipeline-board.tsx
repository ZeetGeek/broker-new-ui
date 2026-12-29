"use client";

import { useEffect, useRef, useState } from "react";

import type { DealCardHandlers } from "@/features/pipeline/deal-card";
import { PipelineColumn } from "@/features/pipeline/pipeline-column";
import { PipelineDndShell } from "@/features/pipeline/pipeline-dnd-shell";
import { DEAL_STAGE_ORDER, type DealItem, type DealStage } from "@/features/pipeline/types";
import { applyStageOrder, usePipelineDnd } from "@/features/pipeline/use-pipeline-dnd";

import styles from "./pipeline-board.module.css";

export function PipelineBoard({
    dealsByStage,
    allLiveDeals,
    handlers,
    busyId,
    pendingDealId,
    pinnedDealIds,
    onDropDeal,
    stageLimits,
    onLoadMore,
}: {
    dealsByStage: Record<DealStage, DealItem[]>;
    allLiveDeals: DealItem[];
    handlers: DealCardHandlers;
    busyId: string | null;
    pendingDealId?: string;
    pinnedDealIds: string[];
    onDropDeal: (dealId: string, stage: DealStage) => void;
    stageLimits: Record<DealStage, number>;
    onLoadMore: (stage: DealStage) => void;
}) {
    const railRef = useRef<HTMLDivElement>(null);
    const [hasMoreRight, setHasMoreRight] = useState(false);

    useEffect(() => {
        const rail = railRef.current;
        if (!rail) return;
        const updateEdge = () => {
            setHasMoreRight(rail.scrollWidth - rail.clientWidth - rail.scrollLeft > 2);
        };
        // Columns reach the bottom of the screen instead of stopping at their
        // tallest card and leaving a blank band under the board. A floor only:
        // a board taller than the screen keeps its natural height and scrolls.
        const main = rail.closest("main");
        const fillViewport = () => {
            const top = rail.getBoundingClientRect().top + window.scrollY;
            const bottomGap = main ? Number.parseFloat(getComputedStyle(main).paddingBlockEnd) : 0;
            const fill = Math.max(0, Math.floor(window.innerHeight - top - bottomGap));
            rail.style.setProperty("--rail-fill", `${fill}px`);
        };
        const update = () => {
            updateEdge();
            fillViewport();
        };
        update();
        const observer = new ResizeObserver(update);
        observer.observe(rail);
        if (main) observer.observe(main);
        for (const column of rail.children) observer.observe(column);
        rail.addEventListener("scroll", updateEdge, { passive: true });
        window.addEventListener("resize", fillViewport);
        return () => {
            observer.disconnect();
            rail.removeEventListener("scroll", updateEdge);
            window.removeEventListener("resize", fillViewport);
        };
    }, []);

    const dnd = usePipelineDnd({
        deals: allLiveDeals,
        pinnedDealIds,
        onDrop: onDropDeal,
    });

    return (
        <PipelineDndShell
            dnd={dnd}
            allLiveDeals={allLiveDeals}
            handlers={handlers}
            pinnedDealIds={pinnedDealIds}
        >
            <div className={styles.viewport} data-more-right={hasMoreRight || undefined}>
                <div
                    ref={railRef}
                    className={styles.rail}
                    data-dragging={dnd.activeId != null || undefined}
                    role="region"
                    aria-label="Pipeline stages"
                    tabIndex={0}
                >
                    {DEAL_STAGE_ORDER.map((stage) => (
                        <PipelineColumn
                            key={stage}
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
