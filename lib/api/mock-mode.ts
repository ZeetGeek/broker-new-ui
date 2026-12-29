import type { UserProfile } from "@/lib/api/profile";
import type { AuthUser, UserMarket } from "@/lib/auth/session";
import { DEMO_BROKER, DEMO_MARKET, DEMO_REGION } from "@/lib/testing/demo/market";
import { getTestLabSettings, isSampleDataEnabled, isTestSampleMode } from "@/lib/testing/test-lab";

export const MOCK_ACCESS_TOKEN = "design-mock-access-token";

export function isMockMode(): boolean {
    return isSampleDataEnabled();
}

const lab = getTestLabSettings();
const sample = isTestSampleMode();
const newAccount = sample && lab.account === "new";
const emptyWorkspace = sample && lab.volume === "empty";
const incomplete = sample && (lab.account === "incomplete" || newAccount);

/**
 * Broker samples are the demo account: Miami, priced in dollars. The owner
 * portal's samples (Phase 2, behind its flag) are still written in rupees, so
 * that portal keeps the India market.
 */
const ownerPortal = sample && lab.portal === "owner";
const INDIA_MARKET: UserMarket = {
    id: "country-in",
    name: "India",
    iso2: "IN",
    emoji: "🇮🇳",
    currency: { code: "INR", symbol: "₹", name: "Indian Rupee", decimalDigits: 2 },
};
const region = ownerPortal
    ? { country: INDIA_MARKET.name, state: "Maharashtra", city: "Mumbai" }
    : DEMO_REGION;

export const MOCK_AUTH_USER: AuthUser = {
    id: sample ? `test-lab-${lab.portal}-${lab.accountType}` : "user_design_broker",
    email: DEMO_BROKER.email,
    role: sample ? lab.portal : "broker",
    fullName: DEMO_BROKER.fullName,
    phone: DEMO_BROKER.phone,
    city: region.city,
    accountType: sample ? lab.accountType : "individual",
    orgName: sample && lab.accountType === "organization" ? "Sample Property Group" : null,
    avatarUrl: DEMO_BROKER.avatarUrl,
    authProvider: "email",
    isEmailVerified: !(sample && lab.account === "unverified"),
    createdAt: new Date(Date.now() - (newAccount ? 0 : 90 * 86_400_000)).toISOString(),
    country: ownerPortal ? INDIA_MARKET : DEMO_MARKET,
};

/** Complete enough that owner-listings is not blocked on RERA / service areas. */
export const MOCK_PROFILE: UserProfile = {
    id: MOCK_AUTH_USER.id,
    email: DEMO_BROKER.email,
    phone: DEMO_BROKER.phoneNational,
    role: MOCK_AUTH_USER.role,
    fullName: DEMO_BROKER.fullName,
    city: region.city,
    state: region.state,
    country: region.country,
    accountType: MOCK_AUTH_USER.accountType ?? "individual",
    orgName: MOCK_AUTH_USER.orgName,
    avatarUrl: DEMO_BROKER.avatarUrl,
    authProvider: "email",
    isEmailVerified: MOCK_AUTH_USER.isEmailVerified ?? true,
    profileType: sample ? lab.portal : "broker",
    accountLabel:
        sample && lab.accountType === "organization"
            ? lab.portal === "owner"
                ? "Builder company"
                : "Broker agency"
            : sample && lab.portal === "owner"
              ? "Independent owner"
              : "Independent broker",
    verified: false,
    licenseNumber: incomplete ? null : DEMO_BROKER.licenseNumber,
    reraState: region.state,
    experienceYears: 6,
    clientsServed: emptyWorkspace ? 0 : 24,
    notifications: {
        unreadCount: emptyWorkspace ? 0 : 4,
        whatsapp: true,
        sms: false,
        email: true,
    },
    broker: {
        id: "broker_design",
        experienceYears: 6,
        specializations: ["Residential", "Resale"],
        serviceAreas: incomplete ? [] : [...DEMO_BROKER.serviceAreas],
        licenseNumber: incomplete ? null : DEMO_BROKER.licenseNumber,
        reraState: region.state,
        bio: DEMO_BROKER.bio,
        publicSlug: DEMO_BROKER.publicSlug,
        verified: false,
        dealsClosed: emptyWorkspace ? 0 : 8,
        avgDaysToClose: 22,
    },
};

export function paginateItems<T>(items: T[], page: number, limit: number) {
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / Math.max(1, limit)));
    const safePage = Math.min(Math.max(1, page), totalPages);
    const start = (safePage - 1) * limit;
    return {
        items: items.slice(start, start + limit),
        total,
        page: safePage,
        totalPages,
        nextCursor: safePage < totalPages ? String(safePage + 1) : null,
    };
}
