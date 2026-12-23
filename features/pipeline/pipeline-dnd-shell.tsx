"use client";

import { type ComponentProps, type ReactNode, useMemo } from "react";

import {
    type Announcements,
    closestCorners,
    defaultDropAnimationSideEffects,
    DndContext,
    DragOverlay,
} from "@dnd-kit/core";
import { useReducedMotion } from "motion/react";

import { DealCard, type DealCardHandlers } from "@/features/pipeline/deal-card";
import { DEAL_STAGE_META } from "@/features/pipeline/stage-meta";
import {
    DEAL_STAGE_ORDER,
    type DealItem,
    type DealStage,
    isLiveStage,
} from "@/features/pipeline/types";
import type { usePipelineDnd } from "@/features/pipeline/use-pipeline-dnd";

/**
 * The card settles into its new slot instead of vanishing from under the
 * pointer. 220ms on the project's standard ease — docs/MOTION.md — while the
 * placeholder it leaves behind fades out as the overlay lands on it.
 */
const DROP_ANIMATION = {
    duration: 220,
    easing: "cubic-bezier(0.22, 1, 0.36, 1)",
    sideEffects: defaultDropAnimationSideEffects({
        styles: { active: { opacity: "0.4" } },
    }),
};

/** Same drop, no travel. docs/MOTION.md §5: degrade to instant, never broken. */
const DROP_ANIMATION_REDUCED = { ...DROP_ANIMATION, duration: 0 };

/** Screen-reader copy for a deal: client and property, never the raw id. */
function dealLabel(deals: DealItem[], id: string | number): string {
    const deal = deals.find((item) => item.id === String(id));
    return deal ? `${deal.buyer.name}, ${deal.property.title}` : "deal";
}

/** Where a pointer sits: a column, or the column of the card under it. */
function stageLabel(deals: DealItem[], id: string | number | undefined): string | null {
    if (id == null) return null;
    if ((DEAL_STAGE_ORDER as readonly string[]).includes(String(id))) {
        return DEAL_STAGE_META[id as DealStage].label;
    }
    const deal = deals.find((item) => item.id === String(id));
    return deal && isLiveStage(deal.status) ? DEAL_STAGE_META[deal.status].label : null;
}

/**
 * Drag context shared by the desktop/tablet board and the phone board: sensors,
 * screen-reader announcements, and the floating copy that follows the finger.
 * Each board owns its `usePipelineDnd` state so it can read `activeId`.
 */
export function PipelineDndShell({
    dnd,
    allLiveDeals,
    handlers,
    pinnedDealIds,
    autoScroll,
    children,
}: {
    dnd: ReturnType<typeof usePipelineDnd>;
    allLiveDeals: DealItem[];
    handlers: DealCardHandlers;
    pinnedDealIds: string[];
    /** Edge auto-scroll tuning; dnd-kit's default when omitted. */
    autoScroll?: ComponentProps<typeof DndContext>["autoScroll"];
    children: ReactNode;
}) {
    // dnd-kit animates the drop from JS, so CSS media queries never reach it.
    // Motion's hook follows the root <MotionConfig reducedMotion="user">.
    const reduceMotion = useReducedMotion() ?? false;

    const announcements = useMemo<Announcements>(
        () => ({
            onDragStart: ({ active }) => `Picked up ${dealLabel(allLiveDeals, active.id)}.`,
            onDragOver: ({ active, over }) => {
                const stage = stageLabel(allLiveDeals, over?.id);
                return stage
                    ? `${dealLabel(allLiveDeals, active.id)} is over ${stage}.`
                    : `${dealLabel(allLiveDeals, active.id)} is not over a stage.`;
            },
            onDragEnd: ({ active, over }) => {
                const stage = stageLabel(allLiveDeals, over?.id);
                return stage
                    ? `Dropped ${dealLabel(allLiveDeals, active.id)} in ${stage}.`
                    : `${dealLabel(allLiveDeals, active.id)} was dropped. It stays where it was.`;
            },
            onDragCancel: ({ active }) =>
                `Moving ${dealLabel(allLiveDeals, active.id)} was cancelled. It stays where it was.`,
        }),
        [allLiveDeals],
    );

    return (
        <DndContext
            sensors={dnd.sensors}
            collisionDetection={closestCorners}
            onDragStart={dnd.handleDragStart}
            onDragOver={dnd.handleDragOver}
            onDragEnd={dnd.handleDragEnd}
            onDragCancel={dnd.handleDragCancel}
            accessibility={{ announcements }}
            autoScroll={autoScroll}
        >
            {children}

            {/* The overlay copy is what actually follows the pointer — it is
                outside the column's overflow, so a card dragged past a column
                edge is never clipped. */}
            <DragOverlay dropAnimation={reduceMotion ? DROP_ANIMATION_REDUCED : DROP_ANIMATION}>
                {dnd.activeDeal ? (
                    <div className="rotate-2 cursor-grabbing shadow-lg">
                        <DealCard
                            deal={dnd.activeDeal}
                            handlers={handlers}
                            isPinned={pinnedDealIds.includes(dnd.activeDeal.id)}
                        />
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
