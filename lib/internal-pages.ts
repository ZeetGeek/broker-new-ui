/**
 * Pages for the team only: the design system and the old landing page. They work on a
 * developer's computer and on staging or preview deployments, and answer "page not
 * found" on the live site.
 */
const INTERNAL_PATHS = ["/design-system", "/landing-backup"];

type InternalPagesEnv = Partial<Record<"NODE_ENV" | "APP_ENV" | "ENABLE_INTERNAL_PAGES", string>>;

export function isInternalPath(pathname: string): boolean {
    return INTERNAL_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`));
}

/**
 * True off the live site: in development, on a deployment marked `APP_ENV` staging,
 * preview or local, or when `ENABLE_INTERNAL_PAGES=true` opts a deployment in. A
 * production build with no such marker is treated as live, so the pages stay hidden.
 */
export function internalPagesAvailable(env: InternalPagesEnv = process.env): boolean {
    return (
        env.NODE_ENV !== "production" ||
        env.APP_ENV === "staging" ||
        env.APP_ENV === "preview" ||
        env.APP_ENV === "local" ||
        env.ENABLE_INTERNAL_PAGES === "true"
    );
}
