import { APP_NAME } from "@/config/index";

import { SlipsShowcase } from "./slips-showcase";

/** "Where deals slip" — four everyday slips, each paired with the fix in the app. */
export function LandingSlips() {
    return (
        <section id="slips" aria-labelledby="slips-title" className="bg-surface py-16 md:py-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <header className="mbe-10 grid items-end gap-4 md:mbe-12 lg:grid-cols-12 lg:gap-8">
                    <div className="flex flex-col gap-3 lg:col-span-7">
                        <p className="eyebrow">Where deals slip</p>
                        <h2 id="slips-title" className="display-3">
                            <span className="text-ink">Small slips cost deals.</span>{" "}
                            <span className="text-brand">Each one has a fix.</span>
                        </h2>
                    </div>
                    <p className="body-lg text-ink-muted lg:col-span-5">
                        Four everyday gaps that cost brokers clients, and how {APP_NAME} closes each
                        one.
                    </p>
                </header>

                <SlipsShowcase />
            </div>
        </section>
    );
}
