import { demoConfigLabel, demoListing } from "@/lib/testing/demo/listings";
import { demoClient, demoOwner } from "@/lib/testing/demo/people";
import { testData } from "@/lib/testing/test-data";

/** Sample visits for the visit workflow's read-only "Sample visit" view. */
export type PreviewVisitPhase = "upcoming" | "running" | "needs_update";

export type PreviewVisit = {
    id: string;
    time: string;
    end: string;
    client: string;
    property: string;
    location: string;
    phase: PreviewVisitPhase;
    outcome?: "attended" | "notAttended";
    /** Preview only: minutes until an upcoming visit starts. */
    startsInMinutes?: number;
    coverImage: string;
    owner: string;
    amountInr: number;
    isRent: boolean;
    commissionPercent?: number | null;
    commissionAmountInr?: number | null;
};

type Slot = Pick<PreviewVisit, "id" | "time" | "end" | "phase" | "startsInMinutes">;

/** One sample visit: a demo client at a demo listing, in the given slot. */
function sampleVisit(slot: Slot, clientId: string, listingId: string): PreviewVisit {
    const listing = demoListing(listingId);
    const isRent = listing.saleAmountInr == null;
    return {
        ...slot,
        client: demoClient(clientId).name,
        owner: demoOwner(listing.ownerId).name,
        property: `${demoConfigLabel(listing)} · ${listing.society}`,
        location: `${listing.locality}, ${listing.city}`,
        coverImage: listing.photos[0]!,
        amountInr: (isRent ? listing.rentAmountInr : listing.saleAmountInr) ?? 0,
        isRent,
        commissionPercent: isRent ? undefined : listing.commissionPercent,
        commissionAmountInr: isRent ? listing.commissionAmountInr : undefined,
    };
}

export const MOCK_VISITS: PreviewVisit[] = testData([
    sampleVisit(
        { id: "visit-1", time: "9:00 AM", end: "9:45 AM", phase: "needs_update" },
        "cl_004",
        "own_004",
    ),
    sampleVisit(
        { id: "visit-4", time: "10:00 AM", end: "10:45 AM", phase: "needs_update" },
        "cl_006",
        "own_010",
    ),
    sampleVisit(
        { id: "visit-2", time: "11:00 AM", end: "11:45 AM", phase: "running" },
        "cl_003",
        "own_003",
    ),
    sampleVisit(
        {
            id: "visit-5",
            time: "12:30 PM",
            end: "1:15 PM",
            phase: "upcoming",
            startsInMinutes: 60,
        },
        "cl_005",
        "own_012",
    ),
    sampleVisit(
        {
            id: "visit-6",
            time: "2:00 PM",
            end: "2:45 PM",
            phase: "upcoming",
            startsInMinutes: 150,
        },
        "cl_011",
        "own_005",
    ),
    sampleVisit(
        {
            id: "visit-3",
            time: "3:30 PM",
            end: "4:15 PM",
            phase: "upcoming",
            startsInMinutes: 240,
        },
        "cl_007",
        "own_006",
    ),
    sampleVisit(
        {
            id: "visit-7",
            time: "5:00 PM",
            end: "5:45 PM",
            phase: "upcoming",
            startsInMinutes: 330,
        },
        "cl_002",
        "own_002",
    ),
    sampleVisit(
        {
            id: "visit-8",
            time: "6:00 PM",
            end: "6:45 PM",
            phase: "upcoming",
            startsInMinutes: 390,
        },
        "cl_009",
        "own_009",
    ),
]);
