import { buildRobots } from "@/lib/seo/discovery";
import { getProductionOrigin } from "@/lib/seo/request";

export const dynamic = "force-dynamic";

export default async function robots() {
    return buildRobots(await getProductionOrigin());
}
