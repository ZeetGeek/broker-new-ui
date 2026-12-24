import { getCountryCurrency } from "@/lib/geo/country-currency";
import { getRequestCountryIso2 } from "@/lib/geo/request-country";
import { pageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_PAGES } from "@/lib/seo/public-pages";
import { getProductionOrigin } from "@/lib/seo/request";

import { HomeStructuredData } from "@/components/seo/home-structured-data";

import { LandingAudience } from "@/features/marketing/home/audience";
import { LandingClosing } from "@/features/marketing/home/closing";
import { LandingDay } from "@/features/marketing/home/day";
import { LandingFaq } from "@/features/marketing/home/faq";
import { LandingFooter } from "@/features/marketing/home/footer";
import { LandingHero } from "@/features/marketing/home/hero";
import { LandingSlips } from "@/features/marketing/home/slips";
import { LandingSteps } from "@/features/marketing/home/steps";
import { LandingTryCta } from "@/features/marketing/home/try-cta";
import { HomeEntry } from "@/features/marketing/home-entry";
import { LandingCurrencyProvider } from "@/features/marketing/landing/landing-currency";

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
                    <LandingHero />
                    <main className="overflow-x-clip bg-canvas text-ink">
                        <LandingSlips />
                        <LandingDay />
                        <LandingTryCta />
                        <LandingSteps />
                        <LandingAudience />
                        <LandingFaq />
                        <LandingClosing />
                    </main>
                    <LandingFooter />
                </HomeEntry>
            </div>
        </LandingCurrencyProvider>
    );
}
