import { getCountryCurrency } from "@/lib/geo/country-currency";
import { getRequestCountryIso2 } from "@/lib/geo/request-country";
import { pageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_PAGES } from "@/lib/seo/public-pages";
import { getProductionOrigin } from "@/lib/seo/request";

import { HomeStructuredData } from "@/components/seo/home-structured-data";

import { HomeEntry } from "@/features/marketing/home-entry";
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

export async function generateMetadata() {
    const origin = await getProductionOrigin();
    return pageMetadata({ ...PUBLIC_PAGES.home, origin, indexable: true });
}

export default async function Page() {
    const [origin, geoCountryIso2] = await Promise.all([
        getProductionOrigin(),
        getRequestCountryIso2(),
    ]);
    const serverCurrency = await getCountryCurrency(geoCountryIso2);

    return (
        <LandingCurrencyProvider serverCurrency={serverCurrency} geoCountryIso2={geoCountryIso2}>
            <div className="bg-canvas">
                {origin && <HomeStructuredData origin={origin} />}
                <HomeEntry>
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
                        <LandingHow />
                        <LandingFaq />
                        <LandingRegister />
                    </main>
                    <LandingFooter />
                </HomeEntry>
            </div>
        </LandingCurrencyProvider>
    );
}
