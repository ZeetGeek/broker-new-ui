import { pageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_PAGES } from "@/lib/seo/public-pages";
import { getProductionOrigin } from "@/lib/seo/request";

import { PrivacyPage } from "@/features/marketing/legal/privacy";

export async function generateMetadata() {
    const origin = await getProductionOrigin();
    return pageMetadata({ ...PUBLIC_PAGES.privacy, origin, indexable: true });
}

export default function Page() {
    return <PrivacyPage />;
}
