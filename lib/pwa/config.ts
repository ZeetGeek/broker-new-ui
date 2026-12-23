/**
 * PWA constants shared by the manifest, the root viewport and the install sheet.
 * Colours mirror tokens in app/globals.css (manifest JSON cannot read CSS vars):
 * canvas #EFEAE0 behind the splash, and the same cream for the status bar so
 * the installed app's header blends into the system bar.
 */
export const PWA_BACKGROUND_COLOR = "#EFEAE0";
export const PWA_THEME_COLOR = "#EFEAE0";

/** Installed app opens straight into the broker workspace; AuthGuard sends signed-out users to login. */
export const PWA_START_URL = "/broker/dashboard?source=pwa";

/** How long "Not now" keeps the install sheet away. */
export const PWA_PROMPT_SNOOZE_DAYS = 7;

/** Wait before offering install, so the sheet never covers the first paint. */
export const PWA_PROMPT_DELAY_MS = 2500;

export const PWA_PROMPT_SNOOZE_KEY = "ogently.pwa-install.snoozed-until";

/** Routes where an install sheet would interrupt a task or a design review. */
export const PWA_PROMPT_EXCLUDED_PREFIXES = [
    "/design-system",
    "/login",
    "/register",
    "/forgot-password",
    "/verify-pending",
    "/owner-unavailable",
    "/auth",
    "/offline",
] as const;
