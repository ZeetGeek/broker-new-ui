import { APP_NAME } from "@/config";

import { SectionHeader } from "./section-header";
import { SlipsShowcase } from "./slips-showcase";

/** "Where deals slip" — everyday problems, each set beside its fix. */
export function LandingSlips() {
    return (
        <section id="slips" aria-labelledby="slips-title" className="bg-canvas py-14 md:py-32">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SlipsShowcase
                    header={
                        <SectionHeader
                            id="slips-title"
                            eyebrow="Where deals slip"
                            lead="Small slips cost deals."
                            accent="Each one has a fix."
                            lede={`Six everyday gaps that cost brokers clients, and how ${APP_NAME} closes each one.`}
                        />
                    }
                />
            </div>
        </section>
    );
}
