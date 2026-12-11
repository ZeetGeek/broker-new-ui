import { headers } from "next/headers";

import { getSeoConfig, isProductionRequest } from "./policy";

/** Derive publication from the request as well as deployment configuration. */
export async function getProductionOrigin(): Promise<string | null> {
    const requestHeaders = await headers();
    const config = getSeoConfig();
    return isProductionRequest(
        config,
        requestHeaders.get("host"),
        requestHeaders.get("x-forwarded-proto"),
    )
        ? config.productionOrigin
        : null;
}
