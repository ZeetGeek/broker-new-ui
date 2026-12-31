/**
 * The India (Mumbai) story world for the Hindi video. Every person, number and building name is made
 * up; landmarks are well-known public places so the areas feel real. Prices are in rupees.
 *
 * Seeded before recording: owners, supporting listings, supporting clients and their deals.
 * Created on camera (not seeded): the Powai flat (scene 5) and Neha Kapoor (scene 6).
 *
 * Phone numbers: India has no range reserved for fiction, so these use an obviously artificial
 * 90000 001xx pattern. They are never dialled on camera.
 */
import type { OwnerInput } from "../flows/owner.ts";
import type { ListingInput } from "../flows/listing.ts";
import type { ClientInput } from "../flows/client.ts";

const P = (name: string) => `public/property/${name}.png`;
const MUMBAI = { state: "Maharashtra", city: "Mumbai" } as const;

export const OWNERS: OwnerInput[] = [
    { name: "Rajesh Mehta", mobile: "9000000101", city: "Mumbai", area: "Powai" },
    { name: "Sunita Iyer", mobile: "9000000102", city: "Mumbai", area: "Andheri West" },
    { name: "Farhan Shaikh", mobile: "9000000103", city: "Mumbai", area: "Bandra West" },
    { name: "Kavita Joshi", mobile: "9000000104", city: "Mumbai", area: "Malad West" },
    { name: "Vikram Desai", mobile: "9000000105", city: "Mumbai", area: "Chembur" },
];

/** The listing built on camera in scene 5 (the Hindi script's "पवई वाला फ़्लैट"). */
export const POWAI_FLAT: ListingInput = {
    ...MUMBAI,
    listingFor: "Sell",
    propertyType: "Apartment",
    locality: "Powai",
    pin: "400076",
    project: "Lakeview Residency",
    street: "Adi Shankaracharya Marg",
    landmark: "Near Powai Lake",
    bhk: 2,
    baths: 2,
    title: "Powai lake-view 2BHK",
    floor: 11,
    totalFloors: 22,
    description:
        "Bright 2BHK on the 11th floor with an open view of Powai Lake. Covered parking, gym and pool in the society, five minutes from the Hiranandani market.",
    ageYears: 8,
    condition: "Ready to move",
    areaSqft: 950,
    carpetSqft: 720,
    price: 18_500_000,
    commissionPct: 2,
    furnishing: "Semi-furnished",
    amenities: ["AC installed", "Wooden flooring"],
    photos: [
        P("06-high-rise-apartment-building"),
        P("01-modern-apartment-living-room"),
        P("03-modular-kitchen"),
        P("04-master-bedroom"),
        P("12-bathroom"),
        P("13-balcony-with-garden-view"),
    ],
    owner: "Rajesh Mehta",
};

export const LISTINGS: ListingInput[] = [
    {
        ...MUMBAI,
        listingFor: "Sell",
        propertyType: "Apartment",
        locality: "Andheri West",
        pin: "400053",
        project: "Lokhandwala Heights",
        street: "4th Cross Road, Lokhandwala",
        landmark: "Near Lokhandwala Market",
        bhk: 2,
        baths: 2,
        title: "Lokhandwala 2BHK",
        floor: 9,
        totalFloors: 14,
        description:
            "Well-kept 2BHK in a quiet lane off Lokhandwala market, with a modular kitchen, two balconies and reserved parking.",
        ageYears: 12,
        condition: "Ready to move",
        areaSqft: 900,
        carpetSqft: 680,
        price: 16_500_000,
        commissionPct: 2,
        furnishing: "Semi-furnished",
        amenities: ["AC installed"],
        photos: [
            P("06-high-rise-apartment-building"),
            P("10-living-and-dining-open-plan"),
            P("03-modular-kitchen"),
            P("04-master-bedroom"),
        ],
        owner: "Sunita Iyer",
    },
    {
        ...MUMBAI,
        listingFor: "Sell",
        propertyType: "Apartment",
        locality: "Bandra West",
        pin: "400050",
        project: "Sea Breeze Apartments",
        street: "Pali Mala Road",
        landmark: "Near Pali Market",
        bhk: 3,
        baths: 3,
        title: "Bandra sea-breeze 3BHK",
        floor: 12,
        totalFloors: 18,
        description:
            "Spacious 3BHK near Pali Hill with a sea-facing living room, wooden flooring and two covered parking spots.",
        ageYears: 10,
        condition: "Ready to move",
        areaSqft: 1450,
        carpetSqft: 1100,
        price: 42_000_000,
        commissionPct: 1.5,
        furnishing: "Fully furnished",
        amenities: ["AC installed", "Wooden flooring", "High ceiling"],
        photos: [
            P("01-modern-apartment-living-room"),
            P("10-living-and-dining-open-plan"),
            P("13-balcony-with-garden-view"),
            P("12-bathroom"),
        ],
        owner: "Farhan Shaikh",
    },
    {
        ...MUMBAI,
        listingFor: "Rent",
        propertyType: "Apartment",
        locality: "Powai",
        pin: "400076",
        project: "Garden View Towers",
        street: "Central Avenue",
        landmark: "Near Powai Lake",
        bhk: 2,
        baths: 2,
        title: "Powai furnished 2BHK on rent",
        floor: 7,
        totalFloors: 16,
        description:
            "Fully furnished 2BHK ready for a family or working couple. Society gym and pool, walking distance to offices and the market.",
        ageYears: 9,
        condition: "Ready to move",
        areaSqft: 1000,
        carpetSqft: 760,
        rent: 75_000,
        rentCommission: 75_000,
        furnishing: "Fully furnished",
        amenities: ["AC installed", "Wooden flooring"],
        photos: [
            P("06-high-rise-apartment-building"),
            P("01-modern-apartment-living-room"),
            P("04-master-bedroom"),
            P("13-balcony-with-garden-view"),
        ],
        owner: "Rajesh Mehta",
    },
    {
        ...MUMBAI,
        listingFor: "Sell",
        propertyType: "Penthouse",
        locality: "Chembur",
        pin: "400071",
        project: "Skyline Crest",
        street: "Sion Trombay Road",
        landmark: "Near Diamond Garden",
        bhk: 4,
        baths: 4,
        title: "Chembur penthouse",
        floor: 20,
        totalFloors: 20,
        description:
            "Top-floor 4BHK penthouse with a private terrace, city views on three sides and a double-height living room.",
        ageYears: 4,
        condition: "Ready to move",
        areaSqft: 2600,
        carpetSqft: 2000,
        price: 55_000_000,
        commissionPct: 1.5,
        furnishing: "Semi-furnished",
        amenities: ["Private terrace", "High ceiling", "Study room"],
        photos: [
            P("07-penthouse-terrace-with-city-view"),
            P("14-staircase-in-a-duplex"),
            P("10-living-and-dining-open-plan"),
            P("04-master-bedroom"),
        ],
        owner: "Vikram Desai",
    },
    {
        ...MUMBAI,
        listingFor: "Sell",
        propertyType: "Apartment",
        locality: "Malad West",
        pin: "400064",
        project: "Link View Residency",
        street: "New Link Road",
        landmark: "Near Malad Metro Station",
        bhk: 1,
        baths: 1,
        title: "Malad 1BHK starter home",
        floor: 5,
        totalFloors: 12,
        description:
            "Compact 1BHK in a newer society on Link Road, close to the metro, schools and malls. Good first home.",
        ageYears: 5,
        condition: "Ready to move",
        areaSqft: 600,
        carpetSqft: 430,
        price: 8_500_000,
        commissionPct: 2,
        furnishing: "Unfurnished",
        amenities: ["AC installed"],
        photos: [
            P("06-high-rise-apartment-building"),
            P("01-modern-apartment-living-room"),
            P("03-modular-kitchen"),
            P("12-bathroom"),
        ],
        owner: "Kavita Joshi",
    },
    {
        ...MUMBAI,
        listingFor: "Rent",
        propertyType: "Apartment",
        locality: "Andheri East",
        pin: "400069",
        project: "Metro Square",
        street: "Sahar Road",
        landmark: "Near Chakala Metro Station",
        bhk: 1,
        baths: 1,
        title: "Andheri East 1BHK near metro",
        floor: 3,
        totalFloors: 8,
        description:
            "Semi-furnished 1BHK two minutes from the metro, ideal for airport and office commuters. Lift, power backup and security.",
        ageYears: 7,
        condition: "Ready to move",
        areaSqft: 550,
        carpetSqft: 400,
        rent: 42_000,
        rentCommission: 42_000,
        furnishing: "Semi-furnished",
        amenities: ["AC installed"],
        photos: [
            P("06-high-rise-apartment-building"),
            P("01-modern-apartment-living-room"),
            P("04-master-bedroom"),
            P("12-bathroom"),
        ],
        owner: "Sunita Iyer",
    },
];

/** Neha, added on camera in scene 6. */
export const NEHA: ClientInput = {
    name: "Neha Kapoor",
    mobile: "9000000120",
    lookingFor: "Buy",
    city: "Mumbai",
    areas: ["Powai"],
    buyBudget: [17_000_000, 19_500_000],
};

export const CLIENTS: ClientInput[] = [
    {
        name: "Arjun Malhotra",
        mobile: "9000000111",
        lookingFor: "Buy",
        city: "Mumbai",
        areas: ["Andheri West"],
        buyBudget: [15_000_000, 18_000_000],
    },
    {
        name: "Karan Singh",
        mobile: "9000000112",
        lookingFor: "Buy",
        city: "Mumbai",
        areas: ["Malad West"],
        buyBudget: [7_500_000, 9_000_000],
    },
    {
        name: "Rohan Verma",
        mobile: "9000000113",
        lookingFor: "Rent",
        city: "Mumbai",
        areas: ["Powai"],
        rentBudget: [65_000, 80_000],
    },
    {
        name: "Meera Pillai",
        mobile: "9000000114",
        lookingFor: "Buy",
        city: "Mumbai",
        areas: ["Chembur"],
        buyBudget: [50_000_000, 60_000_000],
    },
    {
        name: "Pooja Gupta",
        mobile: "9000000115",
        lookingFor: "Rent",
        city: "Mumbai",
        areas: ["Andheri East"],
        rentBudget: [35_000, 45_000],
    },
    {
        name: "Ananya Rao",
        mobile: "9000000116",
        lookingFor: "Buy",
        city: "Mumbai",
        areas: ["Bandra West"],
        buyBudget: [38_000_000, 45_000_000],
    },
    {
        name: "Siddharth Jain",
        mobile: "9000000117",
        lookingFor: "Buy",
        city: "Mumbai",
        areas: ["Andheri West"],
        buyBudget: [14_000_000, 17_000_000],
    },
    {
        name: "Fatima Khan",
        mobile: "9000000118",
        lookingFor: "Buy",
        city: "Mumbai",
        areas: ["Malad West"],
        buyBudget: [8_000_000, 9_500_000],
    },
];

/** Deals: client → listing, and the stage each should end up in before recording. */
export const DEALS: {
    client: string;
    listing: string;
    stage: "New" | "Contacted" | "Site visit" | "Negotiation" | "Sold" | "Rented" | "Lost";
}[] = [
    { client: "Arjun Malhotra", listing: "Lokhandwala 2BHK", stage: "Site visit" },
    { client: "Siddharth Jain", listing: "Lokhandwala 2BHK", stage: "New" },
    { client: "Karan Singh", listing: "Malad 1BHK starter home", stage: "Sold" },
    { client: "Fatima Khan", listing: "Malad 1BHK starter home", stage: "Lost" },
    { client: "Rohan Verma", listing: "Powai furnished 2BHK on rent", stage: "New" },
    { client: "Meera Pillai", listing: "Chembur penthouse", stage: "Negotiation" },
    { client: "Ananya Rao", listing: "Bandra sea-breeze 3BHK", stage: "Site visit" },
    { client: "Pooja Gupta", listing: "Andheri East 1BHK near metro", stage: "Rented" },
];

/** Extra inputs used when moving each deal to its stage. Notes are Hinglish, as brokers write them. */
export const STAGE_EXTRAS: Record<string, Record<string, unknown>> = {
    "Rohan Verma": {
        note: "Floor plan aur photos bhej diye. Agle hafte dekhna chahta hai.",
    },
    "Arjun Malhotra": {
        visit: {
            day: "today",
            time: "11:00 AM",
            remind: "1 hour before",
            notes: "Society gate pe milna.",
        },
    },
    "Ananya Rao": { visit: { day: "today", time: "3:00 PM", remind: "30 minutes before" } },
    "Meera Pillai": { offer: 53_000_000 },
    "Karan Singh": { finalPrice: "listed" },
    "Pooja Gupta": { finalPrice: "listed" },
    "Fatima Khan": { lostReason: "Bought somewhere else" },
};

/** On-camera offer for Neha in scene 9 (₹1.82 Cr against the ₹1.85 Cr ask). */
export const NEHA_OFFER = 18_200_000;

/**
 * Seeded tasks, Hinglish as brokers type them: `day` is days from today. The time words stay English
 * ("9am due 10am") because that is what the task box reads; a start and due time make it overdue
 * once past, so the dashboard has follow-ups to show.
 */
export const TASKS: { day: number; text: string }[] = [
    { day: 0, text: "Arjun ko Lokhandwala visit confirm karna 9am due 10am" },
    { day: 0, text: "Meera ji ko penthouse ka counter offer batana 11am due 12pm" },
    { day: 0, text: "Ananya ke saath Bandra visit ke baad call 6pm" },
    { day: 1, text: "Karan ki registration ke documents check karna 11am" },
    { day: 2, text: "Siddharth ko Lokhandwala flat ke photos bhejna 10am" },
    { day: 3, text: "Rohan ke liye Powai rent options shortlist karna 9am" },
];
