import type { Metadata } from "next";

import { getCountryCurrency } from "@/lib/geo/country-currency";
import { getRequestCountryIso2 } from "@/lib/geo/request-country";

import { HomeHero } from "@/features/marketing/home-hero";
import { LandingFaq } from "@/features/marketing/landing/faq";
import { LandingFeatures } from "@/features/marketing/landing/features";
import { LandingFooter } from "@/features/marketing/landing/footer";
import { LandingHow } from "@/features/marketing/landing/how";
import { LandingCurrencyProvider } from "@/features/marketing/landing/landing-currency";
import { LandingMoreFeatures } from "@/features/marketing/landing/more-features";
import { LandingRegister } from "@/features/marketing/landing/register";
import { LandingScene } from "@/features/marketing/landing/scene";
import { LandingSlips } from "@/features/marketing/landing/slips";
import { LandingTour } from "@/features/marketing/landing/tour";

/**
 * Backup of the previous landing page (Dec 2026), kept for reference while
 * the home page is rebuilt from scratch. Not indexed, no signed-in redirect.
 */
export const metadata: Metadata = {
    title: "Landing backup",
    robots: { index: false, follow: false },
};

export default async function Page() {
    const geoCountryIso2 = await getRequestCountryIso2();
    const serverCurrency = await getCountryCurrency(geoCountryIso2);

    return (
        <LandingCurrencyProvider serverCurrency={serverCurrency} geoCountryIso2={geoCountryIso2}>
            <div className="bg-canvas">
                <HomeHero />
                <main
                    className="lp"
                    style={{
                        background: "var(--color-canvas)",
                        color: "var(--color-ink)",
                        fontFamily: "var(--font-sans), 'DM Sans', system-ui, sans-serif",
                        lineHeight: 1.55,
                        fontSize: 16,
                        overflowX: "clip",
                    }}
                >
                    <LandingFeatures />
                    <LandingSlips />
                    <LandingScene />
                    <LandingTour />
                    <LandingMoreFeatures />
                    <LandingHow withCta />
                    <LandingFaq />
                    <LandingRegister />
                </main>
                <LandingFooter />
            </div>
        </LandingCurrencyProvider>
    );
}
