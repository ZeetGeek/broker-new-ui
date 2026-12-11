import { notFound } from "next/navigation";

import { formatAreaSqft } from "@/lib/format/area";
import { pageMetadata } from "@/lib/seo/metadata";
import { getProductionOrigin } from "@/lib/seo/request";
import { getSharedProperty } from "@/lib/seo/shared-property";

import { PublicPropertyPage } from "@/features/properties/public-property/public-property-page";

export async function generateMetadata({ params }: PageProps<"/property/[id]">) {
    const { id } = await params;
    const [property, origin] = await Promise.all([getSharedProperty(id), getProductionOrigin()]);
    if (!property) notFound();

    const { item, sold } = property;
    const location = [...new Set([item.city, item.state, item.country].filter(Boolean))].join(", ");
    const status = sold
        ? "Sold"
        : { sale: "For sale", rent: "For rent", both: "For sale and rent" }[item.transactionType];
    const description = [
        status,
        `${item.propertyTypeLabel}${location ? ` in ${location}` : ""}`,
        item.areaSqft > 0 ? formatAreaSqft(item.areaSqft) : null,
    ]
        .filter(Boolean)
        .join(" · ");
    return pageMetadata({
        origin,
        path: `/property/${encodeURIComponent(id)}`,
        title: property.listingTitle || `${item.configLabel}${location ? ` in ${location}` : ""}`,
        description:
            description.length > 160 ? `${description.slice(0, 159).trimEnd()}…` : description,
    });
}

export default async function Page({ params }: PageProps<"/property/[id]">) {
    const { id } = await params;
    const property = await getSharedProperty(id);
    if (!property) notFound();

    return <PublicPropertyPage property={property} />;
}
