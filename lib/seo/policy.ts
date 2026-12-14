import { PUBLIC_PAGES } from "./public-pages";

export type SeoEnvironment = Partial<
    Record<
        | "APP_ENV"
        | "NODE_ENV"
        | "NEXT_PUBLIC_SITE_URL"
        | "SEO_PRODUCTION_URL"
        | "SEO_ALLOW_INDEXING"
        | "NEXT_PUBLIC_USE_MOCK_DATA"
        | "VERCEL_ENV"
        | "VERCEL_TARGET_ENV"
        | "CONTEXT",
        string
    >
>;

type AppEnvironment = "local" | "staging" | "preview" | "production" | "unknown";

export const NO_INDEX_HEADER = "noindex, nofollow";
export const NO_INDEX_ROBOTS = { index: false, follow: false } as const;
export const INDEX_ROBOTS = { index: true, follow: true } as const;

const DEPLOYMENT_HOSTS = [
    "vercel.app",
    "netlify.app",
    "pages.dev",
    "workers.dev",
    "onrender.com",
    "web.app",
    "firebaseapp.com",
    "railway.app",
    "fly.dev",
    "azurewebsites.net",
    "amplifyapp.com",
    "github.io",
    "sslip.io",
    "nip.io",
    "ngrok.app",
    "ngrok-free.app",
    "trycloudflare.com",
];

function httpsOrigin(value?: string): string | null {
    // Accept only an HTTPS DNS origin. Reject credentials, ports, path, query and fragment.
    const match = value?.match(/^https:\/\/([a-z\d.-]+)\/?$/i);
    if (!match || match[0] !== value) return null;
    const host = match[1].toLowerCase();
    const labels = host.split(".");
    if (
        host.length > 253 ||
        labels.length < 2 ||
        !labels.every((label) => /^[a-z\d](?:[a-z\d-]{0,61}[a-z\d])?$/.test(label)) ||
        !/^(?:[a-z]{2,63}|xn--[a-z\d-]+)$/.test(labels.at(-1) ?? "") ||
        /\.(?:local|localhost|test|invalid|example|internal|onion)$/.test(host) ||
        /(^|[.-])(?:staging|stage|preview|dev|development|localhost|sandbox|test|qa)([.-]|$)/.test(
            host.replace(/\.[^.]+$/, ""),
        ) ||
        DEPLOYMENT_HOSTS.some((suffix) => host === suffix || host.endsWith(`.${suffix}`))
    ) {
        return null;
    }
    return `https://${host}`;
}

export function getSeoConfig(env: SeoEnvironment = process.env): {
    environment: AppEnvironment;
    productionOrigin: string | null;
} {
    const deployment = env.APP_ENV;
    const environment =
        deployment === "production" ||
        deployment === "staging" ||
        deployment === "preview" ||
        deployment === "local"
            ? deployment
            : "unknown";
    const productionOrigin = httpsOrigin(env.SEO_PRODUCTION_URL);
    const platformEnvironments = [env.VERCEL_ENV, env.VERCEL_TARGET_ENV, env.CONTEXT];
    const canPublish =
        environment === "production" &&
        env.NODE_ENV === "production" &&
        env.SEO_ALLOW_INDEXING === "true" &&
        env.NEXT_PUBLIC_USE_MOCK_DATA !== "true" &&
        platformEnvironments.every((value) => value === undefined || value === "production") &&
        productionOrigin !== null &&
        productionOrigin === httpsOrigin(env.NEXT_PUBLIC_SITE_URL);

    return { environment, productionOrigin: canPublish ? productionOrigin : null };
}

export function isProductionRequest(
    config: ReturnType<typeof getSeoConfig>,
    host: string | null,
    protocol: string | null,
): boolean {
    return (
        protocol === "https" &&
        host !== null &&
        `https://${host.toLowerCase()}` === config.productionOrigin
    );
}

export function isIndexablePage(pathname: string): boolean {
    return Object.values(PUBLIC_PAGES).some((page) => page.path === pathname);
}
