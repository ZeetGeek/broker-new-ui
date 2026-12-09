import { HomeEntry } from "@/features/marketing/home-entry";
import { HomeHero } from "@/features/marketing/home-hero";
import { LandingFaq } from "@/features/marketing/landing/faq";
import { LandingFeatures } from "@/features/marketing/landing/features";
import { LandingFooter } from "@/features/marketing/landing/footer";
import { LandingHow } from "@/features/marketing/landing/how";
import { LandingMoreFeatures } from "@/features/marketing/landing/more-features";
import { LandingRegister } from "@/features/marketing/landing/register";
import { LandingScene } from "@/features/marketing/landing/scene";
import { LandingWorkspace } from "@/features/marketing/landing/workspace";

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
