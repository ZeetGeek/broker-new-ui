import { APP_NAME } from "@/config/index";

/** Company details quoted by the Terms of Service and Privacy Policy. */
export const LEGAL = {
    /** Legal name of the company that runs the product. */
    companyName: APP_NAME,
    /** Decided: Razorpay (AGENTS.md, "Plans and pricing"). */
    paymentProvider: "Razorpay",
    /** Days after closing an account that records stay so the broker can ask for a copy. */
    closedAccountGraceDays: "30 days",
    backupDays: "90 days",
    taxRecordYears: "8 years",
    supportMessageYears: "2 years",
    securityLogMonths: "12 months",
} as const;
