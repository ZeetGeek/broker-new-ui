export const API_URL = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") || "https://localhost";

export const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL?.replace(/\/$/, "") || API_URL;

/**
 * Local UI-design mode. When true, pages use the fixture sets in `features/`
 * instead of the remote API — so screens can be designed without a valid login
 * token. Turn off (`false` or unset) to talk to the real backend again.
 */
export const USE_MOCK_DATA =
    process.env.NEXT_PUBLIC_USE_MOCK_DATA === "true" &&
    // Sample data never reaches a production build (live or staging) through
    // this flag alone. A deployed preview must also opt in to the Test lab.
    (process.env.NODE_ENV !== "production" || process.env.NEXT_PUBLIC_ENABLE_TEST_LAB === "true");

/**
 * Broker-only sample analytics, development only. Off by default so the
 * property analytics tab shows live figures; set to `true` to design with samples.
 */
export const PREVIEW_PROPERTY_ANALYTICS =
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_PREVIEW_PROPERTY_ANALYTICS === "true";

/**
 * Broker attention-card samples only, development only. Off by default; set to
 * `true` to preview the card with samples while the rest of analytics stays live.
 */
export const PREVIEW_PROPERTY_ATTENTION =
    process.env.NODE_ENV !== "production" &&
    process.env.NEXT_PUBLIC_PREVIEW_PROPERTY_ATTENTION === "true";

export const APP_NAME = process.env.NEXT_PUBLIC_APP_NAME || "Ogently";

/**
 * Owner accounts and marketplace workflows are deferred for the broker-only launch.
 * Enable explicitly with `true` for the later owner phase. NEXT_PUBLIC settings
 * are baked into the client bundle: changing this requires a fresh build.
 */
export const FEATURE_PLATFORM_OWNER = process.env.NEXT_PUBLIC_FEATURE_PLATFORM_OWNER === "true";

export const SITE_URL =
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "http://localhost:3000";

/**
 * Google Tag Manager container (`GTM-…`), which loads GA4. Unset or malformed
 * means no analytics at all, so set it only in the live site's environment.
 * Baked in at build time: changing it requires a fresh build.
 */
export const GTM_ID = process.env.NEXT_PUBLIC_GTM_ID?.trim().match(/^GTM-[A-Z0-9]+$/)?.[0] ?? null;

/** RERA / identity verification UI is temporarily hidden. Keep implementation for later. */
export const FEATURE_RERA_VERIFICATION = false;

/** Public profile URL controls are temporarily hidden; keep their code and saved values. */
export const FEATURE_PUBLIC_PROFILE_URL = false;

/** Saved-property UI and actions are temporarily hidden throughout the broker portal. */
export const FEATURE_SAVED_PROPERTIES = false;

/** Referral code on sign up is hidden until the referral module ships; keep the code. */
export const FEATURE_REFERRALS = false;

/** Notification channel toggles on My profile are temporarily hidden; keep the component for later. */
export const FEATURE_NOTIFICATION_PREFERENCES = false;
