import { getCountryCurrency } from "@/lib/geo/country-currency";
import { getRequestCountryIso2 } from "@/lib/geo/request-country";
import { pageMetadata } from "@/lib/seo/metadata";
import { PUBLIC_PAGES } from "@/lib/seo/public-pages";
import { getProductionOrigin } from "@/lib/seo/request";

import { HomeStructuredData } from "@/components/seo/home-structured-data";

import { LandingAudience } from "@/features/marketing/home/audience";
import { LandingCompare } from "@/features/marketing/home/compare";
import { LandingDay } from "@/features/marketing/home/day";
import { LandingFaq } from "@/features/marketing/home/faq";
import { LANDING_FAQS } from "@/features/marketing/home/faq-data";
import { LandingFooter } from "@/features/marketing/home/footer";
import { LandingHero } from "@/features/marketing/home/hero";
import { LandingPhone } from "@/features/marketing/home/phone";
import { LandingPricing } from "@/features/marketing/home/pricing";
import { LandingPrivacy } from "@/features/marketing/home/privacy";
import { LandingProof } from "@/features/marketing/home/proof";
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
            <div data-landing className="bg-canvas">
                {origin && <HomeStructuredData origin={origin} faqs={LANDING_FAQS} />}
                <HomeEntry>
                    {/* Above the footer, which can pin underneath and be uncovered on scroll. */}
                    <div className="relative z-10 bg-canvas">
                        <LandingHero />
                        <main className="overflow-x-clip bg-canvas text-ink [&_section[id]]:scroll-mbs-20">
                            <LandingAudience />
                            <LandingDay />
                            {/* The promise the hero makes, shown straight after the features. */}
                            <LandingPrivacy />
                            <LandingCompare />
                            <LandingPhone />
                            <LandingSteps />
                            <LandingPricing />
                            {/* Shows only once there is a real broker quote. Canvas, so it joins the FAQ block. */}
                            <LandingProof />
                            <LandingFaq />
                            {/* Last ask before the footer, now that the closing section is gone. */}
                            <LandingTryCta />
                        </main>
                    </div>
                    <LandingFooter />
                </HomeEntry>
            </div>
        </LandingCurrencyProvider>
    );
}
