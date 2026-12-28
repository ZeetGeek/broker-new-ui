import { pageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_PAGES } from "@/lib/seo/public-pages";
import { getProductionOrigin } from "@/lib/seo/request";

import { TermsPage } from "@/features/marketing/legal/terms";

export async function generateMetadata() {
    const origin = await getProductionOrigin();
    return pageMetadata({ ...PUBLIC_PAGES.terms, origin, indexable: true });
}

export default function Page() {
    return <TermsPage />;
}
