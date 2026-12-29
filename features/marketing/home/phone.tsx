import { AppImage } from "@/components/shared/app-image";
import { Check } from "@/components/shared/icons";

import { APP_NAME } from "@/config";

import { Pop, Reveal, RevealItem, RevealList, ScrollRise } from "./reveal";
import { SectionHeader } from "./section-header";

const POINTS = [
    "Opens in your phone's browser, with nothing to install",
    "Add it to your home screen and it opens like an app",
    "Loads fast, even on slow mobile data",
    "Sign in on a computer when you want a bigger screen",
];

/** Phone first. A hand holding a phone; the screen is blank until the app screenshot goes in. */
export function LandingPhone() {
    return (
        <section id="phone" aria-labelledby="phone-title" className="bg-canvas py-14 md:py-24">
            <div className="mx-auto grid items-center gap-12 px-4 inline-full max-inline-7xl md:grid-cols-2 md:gap-16 md:px-8">
                <div className="flex flex-col gap-8">
                    <SectionHeader
                        id="phone-title"
                        eyebrow="On your phone"
                        lead="Your listings and clients,"
                        accent="in your pocket."
                        lede={`${APP_NAME} is built for phones first, including lower-cost Android phones. Check today's viewings between site visits, right where you are.`}
                    />
                    <RevealList
                        tight
                        className="flex flex-col gap-3 border-bs border-border-warm pbs-6"
                    >
                        {POINTS.map((point) => (
                            <RevealItem
                                key={point}
                                className="body flex items-start gap-3 text-ink"
                            >
                                <Pop
                                    className="
                                      mbs-0.5 grid shrink-0 place-items-center rounded-full bg-highlight
                                      text-highlight-ink block-5 inline-5
                                    "
                                >
                                    <Check className="block-3.5 inline-3.5" stroke={3} />
                                </Pop>
                                {point}
                            </RevealItem>
                        ))}
                    </RevealList>
                </div>

                {/* Phone on the left from md up; text stays first on phones. The wrist sits on the
                    section edge and the hand lifts into place with the scroll, so it rises from below.
                    The next section paints over anything that hangs past the edge. */}
                <Reveal className="relative -mbe-14 self-end md:order-first md:-mbe-24">
                    <ScrollRise className="flex justify-center">
                        <AppImage
                            src="/landing/phone-hand-mei.webp"
                            alt={`The ${APP_NAME} dashboard on a phone held in one hand`}
                            width={1000}
                            height={1770}
                            placeholder="empty"
                            fallbackSrc={null}
                            sizes="(min-width: 768px) 360px, 80vw"
                            className="relative block-auto inline-full max-inline-80 md:max-inline-90"
                        />
                    </ScrollRise>
                </Reveal>
            </div>
        </section>
    );
}
