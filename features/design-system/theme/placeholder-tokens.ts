import type { PropertyPlaceholderKind } from "@/lib/media/property-placeholder";

export type PlaceholderKindSpec = {
    kind: PropertyPlaceholderKind;
    name: string;
    /** Property types (labels) that resolve to this illustration. */
    covers: string;
};

export const PLACEHOLDER_KIND_SPECS: PlaceholderKindSpec[] = [
    {
        kind: "apartment",
        name: "Apartment",
        covers: "Apartment, builder floor, penthouse, studio, serviced apartment",
    },
    {
        kind: "house",
        name: "House",
        covers: "Independent house, villa, row house, duplex, farm house. Also the default.",
    },
    {
        kind: "office",
        name: "Office",
        covers: "Office space, coworking, business center, commercial building, hotel",
    },
    { kind: "shop", name: "Shop", covers: "Shop, showroom, retail space, restaurant space" },
    { kind: "warehouse", name: "Warehouse", covers: "Warehouse, godown, cold storage" },
    { kind: "factory", name: "Factory", covers: "Factory, industrial shed" },
    { kind: "plot", name: "Plot", covers: "Residential, commercial, industrial and NA plots" },
    {
        kind: "farmland",
        name: "Farmland",
        covers: "Agricultural land, farm land, orchard, poultry farm",
    },
];

/** Hex values used inside the SVG files. Warm greys from the canvas family; no green. */
export const PLACEHOLDER_PALETTE = [
    { role: "Field", hex: "#F1EFEA" },
    { role: "Ground", hex: "#E4E0D8" },
    { role: "Wall", hex: "#CFCAC0" },
    { role: "Wall, far", hex: "#DDD9D0" },
    { role: "Roof, trees", hex: "#A39D92" },
    { role: "Door, accent", hex: "#7D786E" },
    { role: "Glass, sun", hex: "#F8F7F4" },
] as const;

export const PLACEHOLDER_SIZES = [
    { label: "Card", widthPx: 320 },
    { label: "Form cover", widthPx: 240 },
    { label: "Row thumb", widthPx: 88 },
    { label: "Picker thumb", widthPx: 56 },
] as const;
