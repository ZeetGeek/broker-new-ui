/**
 * Company details quoted by the Terms of Service and Privacy Policy.
 *
 * Every value in square brackets is a placeholder that has not been decided yet.
 * Replace it with the real value before launch; the pages show the brackets until then
 * so a missing detail is never hidden.
 */
export const LEGAL = {
    companyName: "[COMPANY LEGAL NAME]",
    registeredAddress: "[REGISTERED ADDRESS]",
    /** Named Privacy and Grievance Contact (required in India). */
    privacyContactName: "[CONTACT PERSON'S NAME]",
    /** City whose courts decide disputes under the Terms. */
    courtsCity: "[CITY]",
    /** Country where Ogently records are stored. */
    dataCountry: "[COUNTRY]",
    hostingProvider: "[HOSTING PROVIDER]",
    emailProvider: "[EMAIL PROVIDER]",
    /** Decided: Razorpay (AGENTS.md, "Plans and pricing"). */
    paymentProvider: "Razorpay",
    /** Floor for the liability cap in the Terms, section 8. */
    liabilityFloor: "[₹5,000]",
    /** Days after closing an account that records stay so the broker can ask for a copy. */
    closedAccountGraceDays: "[30 days]",
    backupDays: "[90 days]",
    taxRecordYears: "[8 years]",
    supportMessageYears: "[2 years]",
    securityLogMonths: "[12 months]",
} as const;
