import { pageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_PAGES } from "@/lib/seo/public-pages";
import { getProductionOrigin } from "@/lib/seo/request";

import { HomeStructuredData } from "@/components/seo/home-structured-data";

import { HomeEntry } from "@/features/marketing/home-entry";
import { HomeHero } from "@/features/marketing/home-hero";

export async function generateMetadata() {
    const origin = await getProductionOrigin();
    return pageMetadata({ ...PUBLIC_PAGES.home, origin, indexable: true });
}

export default async function Page() {
    const origin = await getProductionOrigin();

    return (
        <div className="bg-canvas block-svh">
            {origin && <HomeStructuredData origin={origin} />}
            <HomeEntry>
                <HomeHero />
            </HomeEntry>
        </div>
    );
}
