/**
 * The US (Austin) story world. Every person and number is made up; phone numbers use the 555-01xx
 * range reserved for fiction.
 *
 * Seeded before recording: owners, supporting listings, supporting clients and their deals.
 * Created on camera (not seeded): the Maple Street house (scene 5) and Sarah Mitchell (scene 6).
 */
import type { OwnerInput } from "../flows/owner.ts";
import type { ListingInput } from "../flows/listing.ts";
import type { ClientInput } from "../flows/client.ts";

const P = (name: string) => `public/property/${name}.png`;

export const OWNERS: OwnerInput[] = [
    { name: "David Chen", mobile: "5125550101", city: "Austin", area: "Hyde Park" },
    { name: "Linda Brooks", mobile: "5125550102", city: "Austin", area: "Zilker" },
    { name: "Marcus Reed", mobile: "5125550103", city: "Austin", area: "Mueller" },
    { name: "Priya Nair", mobile: "5125550104", city: "Austin", area: "East Austin" },
    { name: "Tom Alvarez", mobile: "5125550105", city: "Austin", area: "Travis Heights" },
];

/** The listing built on camera in scene 5. */
export const MAPLE_STREET: ListingInput = {
    listingFor: "Sell",
    propertyType: "Independent house",
    locality: "Hyde Park",
    pin: "78751",
    project: "Hyde Park",
    street: "4512 Maple Street",
    landmark: "Near Shipe Park",
    bhk: 3,
    baths: 2,
    title: "Maple Street family home",
    description:
        "A bright three-bedroom family home on a quiet, tree-lined street in Hyde Park. Updated kitchen, wood floors, and a big backyard with room to grow.",
    ageYears: 18,
    condition: "Ready to move",
    areaSqft: 1900,
    carpetSqft: 1750,
    price: 689000,
    commissionPct: 3,
    furnishing: "Unfurnished",
    amenities: ["Wooden flooring", "Private garden", "Study room"],
    photos: [
        P("02-villa-front-exterior"),
        P("10-living-and-dining-open-plan"),
        P("03-modular-kitchen"),
        P("04-master-bedroom"),
        P("12-bathroom"),
        P("13-balcony-with-garden-view"),
    ],
    owner: "David Chen",
};

export const LISTINGS: ListingInput[] = [
    {
        listingFor: "Sell",
        propertyType: "Independent house",
        locality: "Zilker",
        pin: "78704",
        project: "Barton Hills",
        street: "2207 Kinney Avenue",
        landmark: "Near Zilker Park",
        bhk: 3,
        baths: 2,
        title: "Zilker bungalow",
        description:
            "Bright 1950s bungalow two blocks from Zilker Park, with a big shaded backyard and an updated kitchen.",
        ageYears: 12,
        condition: "Ready to move",
        areaSqft: 1650,
        carpetSqft: 1500,
        price: 725000,
        commissionPct: 3,
        furnishing: "Unfurnished",
        amenities: ["Wooden flooring", "Private garden"],
        photos: [
            P("15-farmhouse-with-pool"),
            P("10-living-and-dining-open-plan"),
            P("03-modular-kitchen"),
            P("04-master-bedroom"),
        ],
        owner: "Linda Brooks",
    },
    {
        listingFor: "Sell",
        propertyType: "Row house",
        locality: "Mueller",
        pin: "78723",
        project: "Mueller",
        street: "1910 Aldrich Street",
        landmark: "Near Mueller Lake Park",
        bhk: 3,
        baths: 3,
        title: "Mueller townhome",
        description:
            "Three-story townhome steps from Mueller Lake Park, with a rooftop deck, open kitchen and a two-car garage.",
        ageYears: 6,
        condition: "Ready to move",
        areaSqft: 1820,
        carpetSqft: 1700,
        price: 540000,
        commissionPct: 3,
        furnishing: "Semi-furnished",
        amenities: ["Wooden flooring", "High ceiling"],
        photos: [
            P("11-row-house-townhouse"),
            P("10-living-and-dining-open-plan"),
            P("04-master-bedroom"),
            P("12-bathroom"),
        ],
        owner: "Marcus Reed",
    },
    {
        listingFor: "Rent",
        propertyType: "Apartment",
        locality: "East Austin",
        pin: "78702",
        project: "East Cesar Chavez",
        street: "1100 East 5th Street",
        landmark: "Near Plaza Saltillo",
        bhk: 2,
        baths: 2,
        title: "East Austin modern condo",
        floor: 4,
        totalFloors: 6,
        description:
            "Light-filled two-bedroom condo near Plaza Saltillo, with floor-to-ceiling windows, a balcony and covered parking.",
        ageYears: 4,
        condition: "Ready to move",
        areaSqft: 1080,
        carpetSqft: 1000,
        rent: 2400,
        rentCommission: 1200,
        furnishing: "Fully furnished",
        amenities: ["AC installed", "High ceiling"],
        photos: [
            P("06-high-rise-apartment-building"),
            P("01-modern-apartment-living-room"),
            P("13-balcony-with-garden-view"),
            P("12-bathroom"),
        ],
        owner: "Priya Nair",
    },
    {
        listingFor: "Sell",
        propertyType: "Villa",
        locality: "Hyde Park",
        pin: "78751",
        project: "Hyde Park",
        street: "4307 Avenue D",
        landmark: "Near Shipe Park",
        bhk: 4,
        baths: 3,
        title: "Hyde Park craftsman",
        description:
            "Restored 1920s craftsman with a deep front porch, original built-ins, a modern kitchen and a detached studio.",
        ageYears: 30,
        condition: "Ready to move",
        areaSqft: 2400,
        carpetSqft: 2250,
        price: 865000,
        commissionPct: 2.5,
        furnishing: "Unfurnished",
        amenities: ["Wooden flooring", "Study room", "Private garden"],
        photos: [
            P("02-villa-front-exterior"),
            P("01-modern-apartment-living-room"),
            P("14-staircase-in-a-duplex"),
            P("03-modular-kitchen"),
        ],
        owner: "Tom Alvarez",
    },
    {
        listingFor: "Sell",
        propertyType: "Duplex",
        locality: "Travis Heights",
        pin: "78704",
        project: "Travis Heights",
        street: "1203 Kenwood Avenue",
        landmark: "Near Big Stacy Park",
        bhk: 4,
        baths: 4,
        title: "Travis Heights duplex",
        floor: 1,
        totalFloors: 2,
        description:
            "Modern duplex on a hilltop lot with downtown views, two private yards and a shared pool.",
        ageYears: 3,
        condition: "Ready to move",
        areaSqft: 3100,
        carpetSqft: 2900,
        price: 1150000,
        commissionPct: 3,
        furnishing: "Semi-furnished",
        amenities: ["Private terrace", "High ceiling"],
        photos: [
            P("07-penthouse-terrace-with-city-view"),
            P("14-staircase-in-a-duplex"),
            P("10-living-and-dining-open-plan"),
            P("04-master-bedroom"),
        ],
        owner: "Linda Brooks",
    },
    {
        listingFor: "Rent",
        propertyType: "Apartment",
        locality: "Mueller",
        pin: "78723",
        project: "Mueller",
        street: "4600 Mueller Boulevard",
        landmark: "Near Thinkery",
        bhk: 1,
        baths: 1,
        title: "Mueller loft",
        floor: 3,
        totalFloors: 5,
        description:
            "Open one-bedroom loft above the Mueller shops, with high ceilings, big windows and a gym in the building.",
        ageYears: 5,
        condition: "Ready to move",
        areaSqft: 820,
        carpetSqft: 760,
        rent: 3100,
        rentCommission: 1500,
        furnishing: "Fully furnished",
        amenities: ["AC installed", "High ceiling"],
        photos: [
            P("06-high-rise-apartment-building"),
            P("01-modern-apartment-living-room"),
            P("04-master-bedroom"),
            P("12-bathroom"),
        ],
        owner: "Marcus Reed",
    },
];

/** Sarah, added on camera in scene 6. */
export const SARAH: ClientInput = {
    name: "Sarah Mitchell",
    mobile: "5125550120",
    lookingFor: "Buy",
    city: "Austin",
    areas: ["Hyde Park"],
    buyBudget: [650000, 720000],
};

export const CLIENTS: ClientInput[] = [
    {
        name: "Emily Carter",
        mobile: "5125550111",
        lookingFor: "Buy",
        city: "Austin",
        areas: ["Zilker"],
        buyBudget: [650000, 750000],
    },
    {
        name: "James Wilson",
        mobile: "5125550112",
        lookingFor: "Buy",
        city: "Austin",
        areas: ["Mueller"],
        buyBudget: [500000, 575000],
    },
    {
        name: "Olivia Martinez",
        mobile: "5125550113",
        lookingFor: "Rent",
        city: "Austin",
        areas: ["East Austin"],
        rentBudget: [2000, 2600],
    },
    {
        name: "Daniel Kim",
        mobile: "5125550114",
        lookingFor: "Buy",
        city: "Austin",
        areas: ["Hyde Park"],
        buyBudget: [800000, 900000],
    },
    {
        name: "Hannah Lee",
        mobile: "5125550115",
        lookingFor: "Rent",
        city: "Austin",
        areas: ["Mueller"],
        rentBudget: [2800, 3300],
    },
    {
        name: "Michael Brown",
        mobile: "5125550116",
        lookingFor: "Buy",
        city: "Austin",
        areas: ["Travis Heights"],
        buyBudget: [1000000, 1200000],
    },
    {
        name: "Sophia Patel",
        mobile: "5125550117",
        lookingFor: "Buy",
        city: "Austin",
        areas: ["Zilker"],
        buyBudget: [600000, 760000],
    },
    {
        name: "Ryan Thompson",
        mobile: "5125550118",
        lookingFor: "Buy",
        city: "Austin",
        areas: ["Mueller"],
        buyBudget: [450000, 560000],
    },
];

/** Deals: client → listing, and the stage each should end up in before recording. */
export const DEALS: {
    client: string;
    listing: string;
    stage: "New" | "Contacted" | "Site visit" | "Negotiation" | "Sold" | "Rented" | "Lost";
}[] = [
    { client: "Emily Carter", listing: "Zilker bungalow", stage: "Site visit" },
    { client: "Sophia Patel", listing: "Zilker bungalow", stage: "New" },
    { client: "James Wilson", listing: "Mueller townhome", stage: "Sold" },
    { client: "Ryan Thompson", listing: "Mueller townhome", stage: "Lost" },
    { client: "Olivia Martinez", listing: "East Austin modern condo", stage: "New" },
    { client: "Daniel Kim", listing: "Hyde Park craftsman", stage: "Negotiation" },
    { client: "Michael Brown", listing: "Travis Heights duplex", stage: "Site visit" },
    { client: "Hannah Lee", listing: "Mueller loft", stage: "Rented" },
];

/** Extra inputs used when moving each deal to its stage. */
export const STAGE_EXTRAS: Record<string, Record<string, unknown>> = {
    "Olivia Martinez": {
        note: "Sent her the floor plan and photos. She'd like to see it next week.",
    },
    "Emily Carter": {
        visit: {
            day: "today",
            time: "11:00 AM",
            remind: "1 hour before",
            notes: "Meet at the front porch.",
        },
    },
    "Michael Brown": { visit: { day: "today", time: "3:00 PM", remind: "30 minutes before" } },
    "Daniel Kim": { offer: 840000 },
    "James Wilson": { finalPrice: "listed" },
    "Hannah Lee": { finalPrice: "listed" },
    "Ryan Thompson": { lostReason: "Bought somewhere else" },
};

/** Seeded tasks: `day` is days from today. "9am due 10am" gives a start and a due time (overdue once past). */
export const TASKS: { day: number; text: string }[] = [
    { day: 0, text: "Call Emily to confirm the Zilker showing 10am" },
    { day: 0, text: "Send Daniel the inspection report 12pm" },
    { day: 0, text: "Check in with Michael after the duplex showing 7pm" },
    { day: 1, text: "Call Daniel about the counteroffer 11am" },
    { day: 2, text: "Follow up with Sophia on the Zilker bungalow 10am" },
    { day: 3, text: "Prep the Hyde Park open house 9am" },
];
