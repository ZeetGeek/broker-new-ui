import type { Metadata } from "next";

import { APP_NAME } from "@/config/index";
import { HomeEntry } from "@/features/marketing/home-entry";
import { HomeHero } from "@/features/marketing/home-hero";
import { LandingFaq } from "@/features/marketing/landing/faq";
import { LandingFeatures } from "@/features/marketing/landing/features";
import { LandingFooter } from "@/features/marketing/landing/footer";
import { LandingHow } from "@/features/marketing/landing/how";
import { LandingMoreFeatures } from "@/features/marketing/landing/more-features";
import { LandingRegister } from "@/features/marketing/landing/register";
import { LandingScene } from "@/features/marketing/landing/scene";
import { LandingSlips } from "@/features/marketing/landing/slips";
import { LandingWorkspace } from "@/features/marketing/landing/workspace";

export const metadata: Metadata = {
    title: { absolute: `${APP_NAME} · Listings, clients and site visits for brokers` },
    description:
        "Property listings, client records, site visits and deals in one place on your phone. Built for real estate brokers.",
};

export default function Page() {
    return (
        <div className="bg-canvas">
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
                    <LandingWorkspace />
                    <LandingMoreFeatures />
                    <LandingHow />
                    <LandingFaq />
                    <LandingRegister />
                </main>
                <LandingFooter />
            </HomeEntry>
        </div>
    );
}
