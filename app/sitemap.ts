import { buildSitemap } from "@/lib/seo/discovery";
import { getProductionOrigin } from "@/lib/seo/request";

export const dynamic = "force-dynamic";

export default async function sitemap() {
    return buildSitemap(await getProductionOrigin());
}
