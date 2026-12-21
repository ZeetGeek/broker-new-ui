import type { Metadata } from "next";

import { signupPortal } from "@/lib/auth/launch-policy";
import { getRequestCountryIso2 } from "@/lib/geo/request-country";

import { readPortal } from "@/features/auth/portal";
import { RegisterWizard } from "@/features/auth/register-wizard";

export const metadata: Metadata = { title: "Create an account" };

function normalizeReferralCode(value: string | undefined): string {
    return (value ?? "").trim().toUpperCase();
}

export default async function Page({
    searchParams,
}: {
    searchParams: Promise<{
        portal?: string;
        role?: string;
        ref?: string;
        step?: string;
        country?: string;
    }>;
}) {
    const [{ portal, role, ref, step, country }, geoCountryIso2] = await Promise.all([
        searchParams,
        getRequestCountryIso2(),
    ]);
    const chosenPortal = signupPortal(readPortal(portal) ?? readPortal(role));

    return (
        <RegisterWizard
            initialPortal={chosenPortal}
            initialStep={chosenPortal && step === "account" ? "account" : "role"}
            initialReferralCode={normalizeReferralCode(ref)}
            initialCountryIso2={/^[A-Za-z]{2}$/.test(country ?? "") ? country : undefined}
            geoCountryIso2={geoCountryIso2}
        />
    );
}
