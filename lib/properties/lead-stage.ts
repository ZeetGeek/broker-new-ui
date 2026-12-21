/**
 * Rules for a client's deal on one property, shared by every screen that
 * lists a property's clients or lets the broker remove one.
 *
 * Stage names arrive in two spellings: the API's (`closed_won`, `closed_lost`)
 * and the design-mode fixtures' (`closed`, `lost`). Both are handled here.
 */

const FINISHED_STAGES = new Set(["closed_won", "closed_lost", "closed", "lost"]);

/**
 * Still being worked: New through Offer made. Won and lost deals are history —
 * they stay in the Pipeline but are not shown as a property's clients.
 * A missing stage (no deal yet) counts as active.
 */
export function isActiveLeadStage(stage: string | null | undefined): boolean {
    return !stage || !FINISHED_STAGES.has(stage);
}

/** Stages at which a client's deal can still be unlinked from its property. */
const UNLINKABLE_STAGES = new Set(["new", "contacted"]);

/**
 * A deal at New or Contacted can be unlinked from its property — unlinking
 * deletes it. From site visit on (site visit, negotiation, offer made, won,
 * lost) it is pipeline history and stays. A missing stage means nothing is on
 * record yet, so it can be unlinked too. The backend enforces the same rule.
 */
export function canUnlinkLeadStage(stage: string | null | undefined): boolean {
    return !stage || UNLINKABLE_STAGES.has(stage);
}

export function isLostLeadStage(stage: string | null | undefined): boolean {
    return stage === "closed_lost" || stage === "lost";
}

export function isWonLeadStage(stage: string | null | undefined): boolean {
    return stage === "closed_won" || stage === "closed";
}
