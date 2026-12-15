import { z } from "zod";

import { type Currency, getActiveCurrency, usesIndianNumbering } from "@/lib/format/currency";
import { formatPrice } from "@/lib/format/price";
import { isValidPostalCode, POSTAL_CODE_MESSAGE } from "@/lib/validation/postal-code";

export const propertyCategorySchema = z.enum([
    "residential",
    "commercial",
    "industrial",
    "land",
    "agricultural",
]);

export const propertyTypeSchema = z.enum([
    "apartment",
    "villa",
    "independent_house",
    "builder_floor",
    "penthouse",
    "farmhouse",
    "flat",
    "shop",
    "office",
    "showroom",
    "warehouse",
    "factory",
    "plot",
    "agricultural",
    "row_house",
    "duplex",
    "studio",
    "serviced_apartment",
    "one_rk",
    "office_space",
    "coworking_space",
    "retail_space",
    "restaurant_space",
    "hotel_resort",
    "commercial_building",
    "business_center",
    "godown",
    "industrial_shed",
    "cold_storage",
    "residential_plot",
    "commercial_plot",
    "industrial_plot",
    "na_plot",
    "farm_land",
    "agricultural_land",
    "orchard",
    "poultry_farm",
]);

export const furnishingSchema = z.enum(["furnished", "semi", "unfurnished"]);

export const facingSchema = z.enum([
    "north",
    "east",
    "south",
    "west",
    "north_east",
    "north_west",
    "south_east",
    "south_west",
]);

export const parkingSchema = z.enum(["none", "1", "2", "3plus"]);

export type PropertyCategory = z.infer<typeof propertyCategorySchema>;
export type PropertyType = z.infer<typeof propertyTypeSchema>;
export type PropertyFacing = z.infer<typeof facingSchema>;
export type PropertyParking = z.infer<typeof parkingSchema>;

export const PROPERTY_TYPES_BY_CATEGORY: Record<PropertyCategory, PropertyType[]> = {
    residential: [
        "apartment",
        "villa",
        "independent_house",
        "builder_floor",
        "penthouse",
        "farmhouse",
        "flat",
        "row_house",
        "duplex",
        "studio",
        "serviced_apartment",
        "one_rk",
    ],
    commercial: [
        "shop",
        "office",
        "showroom",
        "office_space",
        "coworking_space",
        "retail_space",
        "restaurant_space",
        "hotel_resort",
        "commercial_building",
        "business_center",
    ],
    industrial: ["warehouse", "factory", "godown", "industrial_shed", "cold_storage"],
    land: [
        "plot",
        "residential_plot",
        "commercial_plot",
        "industrial_plot",
        "na_plot",
        "farm_land",
    ],
    agricultural: ["agricultural", "agricultural_land", "orchard", "poultry_farm"],
};

export const RESIDENTIAL_PROPERTY_TYPES = new Set<PropertyType>(
    PROPERTY_TYPES_BY_CATEGORY.residential,
);

export function categoryForPropertyType(propertyType: PropertyType): PropertyCategory {
    for (const [category, types] of Object.entries(PROPERTY_TYPES_BY_CATEGORY) as [
        PropertyCategory,
        PropertyType[],
    ][]) {
        if (types.includes(propertyType)) return category;
    }
    return "residential";
}

export function needsBhk(propertyType: PropertyType): boolean {
    return RESIDENTIAL_PROPERTY_TYPES.has(propertyType);
}

const optionalCount = (label: string, max: number) =>
    z
        .number()
        .int(`Enter ${label} as a whole number`)
        .min(0, `Enter 0 or more for ${label}`)
        .max(max, `Enter ${label} up to ${max}`)
        .nullable();

/** Photos a single listing can carry. */
export const MAX_LISTING_PHOTOS = 10;

/** Largest accepted upload per photo, in megabytes. */
export const MAX_PHOTO_SIZE_MB = 5;

/**
 * Plausible price bounds in the market currency — below the floor a price is
 * almost certainly a typo. INR: ₹1 L – ₹100 Cr sale, ₹1,000 – ₹1 Cr rent.
 */
function priceBounds(currency: Currency) {
    return usesIndianNumbering(currency)
        ? { minSale: 100_000, maxSale: 1_000_000_000, minRent: 1_000, maxRent: 10_000_000 }
        : { minSale: 1_000, maxSale: 10_000_000_000, minRent: 50, maxRent: 10_000_000 };
}

export const propertyFormSchema = z
    .object({
        transactionType: z.enum(["sale", "rent", "both"]),
        category: propertyCategorySchema,
        propertyType: propertyTypeSchema,
        bhk: z.number().int().min(0).max(10),
        title: z
            .string()
            .trim()
            .min(1, "Enter a title for this listing")
            .max(120, "Keep the title under 120 characters"),
        locality: z
            .string()
            .trim()
            .min(1, "Enter the property's locality")
            .max(80, "Keep the locality under 80 characters"),
        city: z
            .string()
            .trim()
            .min(1, "Enter the city")
            .max(80, "Keep the city under 80 characters"),
        address: z.string().trim().max(200, "Keep the address under 200 characters"),
        pinCode: z
            .string()
            .trim()
            .refine((value) => value === "" || isValidPostalCode(value), {
                message: POSTAL_CODE_MESSAGE,
            }),
        saleAmountInr: z.number().nullable(),
        rentAmountInr: z.number().nullable(),
        areaSqft: z
            .number({ message: "Enter the area in sq.ft." })
            .positive("Enter the area in sq.ft.")
            .max(1_000_000, "Enter area up to 10,00,000 sq.ft."),
        furnishing: furnishingSchema,
        // Drafts may have no photos; publish requires ≥1 via superRefine below.
        imageSrcs: z
            .array(z.string().min(1))
            .max(MAX_LISTING_PHOTOS, `Add up to ${MAX_LISTING_PHOTOS} photos`),
        bathrooms: optionalCount("bathrooms", 20),
        balconies: optionalCount("balconies", 20),
        floorNumber: optionalCount("the floor", 200),
        totalFloors: optionalCount("total floors", 200),
        facing: facingSchema.nullable(),
        parking: parkingSchema,
        maintenanceInr: z
            .number()
            .min(0, "Enter 0 or more for maintenance")
            .max(1_000_000, "Enter a smaller maintenance amount")
            .nullable(),
        availableFrom: z.string().nullable(),
        description: z.string().trim().max(2000, "Keep the description under 2000 characters"),
        amenities: z.array(z.string().trim().min(1)),
        publish: z.boolean(),
    })
    .superRefine((data, ctx) => {
        const allowed = PROPERTY_TYPES_BY_CATEGORY[data.category];
        if (!allowed.includes(data.propertyType)) {
            ctx.addIssue({
                code: "custom",
                path: ["propertyType"],
                message: "Pick a subtype that matches this category",
            });
        }

        if (needsBhk(data.propertyType) && data.bhk < 1) {
            ctx.addIssue({
                code: "custom",
                path: ["bhk"],
                message: "Pick a BHK for this property type",
            });
        }

        const needsSale = data.transactionType === "sale" || data.transactionType === "both";
        const needsRent = data.transactionType === "rent" || data.transactionType === "both";
        const bounds = priceBounds(getActiveCurrency());
        const saleRangeMessage = `Enter a price between ${formatPrice(bounds.minSale)} and ${formatPrice(bounds.maxSale)}`;

        if (needsSale) {
            const sale = data.saleAmountInr;
            if (sale == null || sale <= 0) {
                ctx.addIssue({
                    code: "custom",
                    path: ["saleAmountInr"],
                    message: saleRangeMessage,
                });
            } else if (sale < bounds.minSale || sale > bounds.maxSale) {
                ctx.addIssue({
                    code: "custom",
                    path: ["saleAmountInr"],
                    message: saleRangeMessage,
                });
            }
        }
        if (needsRent) {
            const rent = data.rentAmountInr;
            if (rent == null || rent <= 0) {
                ctx.addIssue({
                    code: "custom",
                    path: ["rentAmountInr"],
                    message: "Enter the monthly rent",
                });
            } else if (rent < bounds.minRent || rent > bounds.maxRent) {
                ctx.addIssue({
                    code: "custom",
                    path: ["rentAmountInr"],
                    message: `Enter a monthly rent between ${formatPrice(bounds.minRent)} and ${formatPrice(bounds.maxRent)}`,
                });
            }
        }

        if (
            data.floorNumber != null &&
            data.totalFloors != null &&
            data.floorNumber > data.totalFloors
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["floorNumber"],
                message: "Floor can't be higher than total floors",
            });
        }

        if (
            data.publish &&
            data.description.trim().length > 0 &&
            data.description.trim().length < 20
        ) {
            ctx.addIssue({
                code: "custom",
                path: ["description"],
                message: "Add at least 20 characters, or leave blank",
            });
        }

        if (data.publish && data.imageSrcs.length < 1) {
            ctx.addIssue({
                code: "custom",
                path: ["imageSrcs"],
                message: "Add at least 1 photo to publish",
            });
        }
    });

export type PropertyFormValues = z.infer<typeof propertyFormSchema>;

export type PropertyFormStep = "details" | "photos";

export const PROPERTY_FORM_STEPS: PropertyFormStep[] = ["details", "photos"];

export const PROPERTY_FORM_STEP_LABELS: Record<PropertyFormStep, string> = {
    details: "Listing",
    photos: "Photos",
};

export const PROPERTY_FORM_STEP_FIELDS: Record<PropertyFormStep, (keyof PropertyFormValues)[]> = {
    details: [
        "transactionType",
        "category",
        "propertyType",
        "bhk",
        "title",
        "locality",
        "city",
        "address",
        "pinCode",
        "areaSqft",
        "saleAmountInr",
        "rentAmountInr",
        "furnishing",
        "bathrooms",
        "balconies",
        "floorNumber",
        "totalFloors",
        "facing",
        "parking",
        "maintenanceInr",
        "availableFrom",
        "description",
        "amenities",
    ],
    photos: ["imageSrcs", "publish"],
};

export const DEFAULT_PROPERTY_FORM_VALUES: PropertyFormValues = {
    transactionType: "sale",
    category: "residential",
    propertyType: "apartment",
    bhk: 2,
    title: "",
    locality: "",
    city: "",
    address: "",
    pinCode: "",
    saleAmountInr: null,
    rentAmountInr: null,
    areaSqft: 1050,
    furnishing: "semi",
    imageSrcs: [],
    bathrooms: null,
    balconies: null,
    floorNumber: null,
    totalFloors: null,
    facing: null,
    parking: "1",
    maintenanceInr: null,
    availableFrom: null,
    description: "",
    amenities: ["lift", "power_backup", "covered_parking"],
    publish: true,
};

export const PROPERTY_PHOTO_OPTIONS = [
    "/properties/1.jpg",
    "/properties/2.jpg",
    "/properties/3.jpg",
    "/properties/4.jpg",
    "/properties/5.jpg",
    "/properties/6.jpg",
] as const;

export const PROPERTY_CATEGORY_OPTIONS: {
    value: PropertyCategory;
    label: string;
}[] = [
    { value: "residential", label: "Residential" },
    { value: "commercial", label: "Commercial" },
    { value: "industrial", label: "Industrial" },
    { value: "land", label: "Land" },
    { value: "agricultural", label: "Agricultural" },
];

export const PROPERTY_TYPE_OPTIONS: {
    value: PropertyType;
    label: string;
    category: PropertyCategory;
}[] = [
    { value: "apartment", label: "Apartment", category: "residential" },
    { value: "villa", label: "Villa", category: "residential" },
    { value: "independent_house", label: "Independent house", category: "residential" },
    { value: "builder_floor", label: "Builder floor", category: "residential" },
    { value: "penthouse", label: "Penthouse", category: "residential" },
    { value: "farmhouse", label: "Farm house", category: "residential" },
    { value: "flat", label: "Flat", category: "residential" },
    { value: "shop", label: "Shop", category: "commercial" },
    { value: "office", label: "Office", category: "commercial" },
    { value: "showroom", label: "Showroom", category: "commercial" },
    { value: "warehouse", label: "Warehouse", category: "industrial" },
    { value: "factory", label: "Factory", category: "industrial" },
    { value: "plot", label: "Plot", category: "land" },
    { value: "agricultural", label: "Agricultural", category: "agricultural" },
    { value: "row_house", label: "Row house", category: "residential" },
    { value: "duplex", label: "Duplex", category: "residential" },
    { value: "studio", label: "Studio", category: "residential" },
    { value: "serviced_apartment", label: "Serviced apartment", category: "residential" },
    { value: "one_rk", label: "1 RK", category: "residential" },
    { value: "office_space", label: "Office space", category: "commercial" },
    { value: "coworking_space", label: "Co-working space", category: "commercial" },
    { value: "retail_space", label: "Retail space", category: "commercial" },
    { value: "restaurant_space", label: "Restaurant space", category: "commercial" },
    { value: "hotel_resort", label: "Hotel / resort", category: "commercial" },
    { value: "commercial_building", label: "Commercial building", category: "commercial" },
    { value: "business_center", label: "Business center", category: "commercial" },
    { value: "godown", label: "Godown", category: "industrial" },
    { value: "industrial_shed", label: "Industrial shed", category: "industrial" },
    { value: "cold_storage", label: "Cold storage", category: "industrial" },
    { value: "residential_plot", label: "Residential plot", category: "land" },
    { value: "commercial_plot", label: "Commercial plot", category: "land" },
    { value: "industrial_plot", label: "Industrial plot", category: "land" },
    { value: "na_plot", label: "NA plot", category: "land" },
    { value: "farm_land", label: "Farm land", category: "land" },
    { value: "agricultural_land", label: "Agricultural land", category: "agricultural" },
    { value: "orchard", label: "Orchard", category: "agricultural" },
    { value: "poultry_farm", label: "Poultry farm", category: "agricultural" },
];

export const PROPERTY_TYPE_LABELS: Record<PropertyType, string> = Object.fromEntries(
    PROPERTY_TYPE_OPTIONS.map((option) => [option.value, option.label]),
) as Record<PropertyType, string>;

export const PROPERTY_BHK_OPTIONS = [
    { value: 1, label: "1 BHK" },
    { value: 2, label: "2 BHK" },
    { value: 3, label: "3 BHK" },
    { value: 4, label: "4 BHK" },
    { value: 5, label: "5+ BHK" },
] as const;

export const PROPERTY_FACING_OPTIONS: { value: PropertyFacing; label: string }[] = [
    { value: "north", label: "North" },
    { value: "east", label: "East" },
    { value: "south", label: "South" },
    { value: "west", label: "West" },
    { value: "north_east", label: "North-east" },
    { value: "north_west", label: "North-west" },
    { value: "south_east", label: "South-east" },
    { value: "south_west", label: "South-west" },
];

export const PROPERTY_PARKING_OPTIONS: { value: PropertyParking; label: string }[] = [
    { value: "none", label: "None" },
    { value: "1", label: "1" },
    { value: "2", label: "2" },
    { value: "3plus", label: "3+" },
];

export const PROPERTY_AMENITY_OPTIONS: { value: string; label: string }[] = [
    { value: "lift", label: "Lift" },
    { value: "power_backup", label: "Power backup" },
    { value: "covered_parking", label: "Covered parking" },
    { value: "gated_community", label: "Gated community" },
    { value: "security", label: "CCTV / security" },
    { value: "gym", label: "Gym" },
    { value: "swimming_pool", label: "Swimming pool" },
    { value: "play_area", label: "Children's play area" },
    { value: "garden", label: "Park / garden" },
    { value: "clubhouse", label: "Clubhouse" },
    { value: "water_supply", label: "24x7 water supply" },
    { value: "ev_charging", label: "EV charging" },
    { value: "parking", label: "Parking" },
];

export function amenityLabel(value: string): string {
    return (
        PROPERTY_AMENITY_OPTIONS.find((option) => option.value === value)?.label ??
        value.replace(/_/g, " ").replace(/\b\w/g, (char) => char.toUpperCase())
    );
}
