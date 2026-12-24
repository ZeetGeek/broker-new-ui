import Link from "next/link";

import { AppImage } from "@/components/shared/app-image";
import { UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

import { ArtBadge } from "./art-badge";
import { LANDING_ART, PHOTO_FALLBACK } from "./images";
import { ParallaxLayer, Reveal } from "./reveal";

/** The one closing call to action, over a full-width photo. */
export function LandingClosing() {
    const photo = LANDING_ART.closing.src ?? PHOTO_FALLBACK.closing;

    return (
        <section
            id="register"
            aria-labelledby="closing-title"
            className="relative isolate overflow-clip bg-brand-ink pbs-16 pbe-12 md:py-40"
        >
            <ParallaxLayer className="-z-10">
                <AppImage
                    src={photo}
                    alt=""
                    fill
                    sizes="100vw"
                    className="object-cover grayscale"
                />
            </ParallaxLayer>
            {/* Greyscale photo + one even green tint: a clean duotone on any photo. */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 bg-brand-ink/75" />
            <div
                aria-hidden="true"
                className="absolute inset-x-0 inset-be-0 -z-10 bg-linear-to-t from-brand-ink to-transparent block-1/3"
            />

            <ArtBadge art={LANDING_ART.closing} className="absolute inset-s-4 inset-bs-4" />

            <Reveal className="mx-auto flex flex-col items-center gap-5 px-4 text-center inline-full max-inline-3xl md:gap-6 md:px-8">
                <p className="eyebrow text-highlight">Ready when you are</p>
                <h2 id="closing-title" className="display-1 text-balance">
                    <span className="text-canvas">Bring your first listing.</span>{" "}
                    <span className="text-highlight">We keep the rest in order.</span>
                </h2>
                <p className="body-lg text-canvas/85 max-inline-md">
                    Create your broker account, add a property and book your first site visit.
                </p>
                <Link
                    href="/register?portal=broker"
                    className={buttonVariants({ size: "lg", variant: "highlight" })}
                >
                    <UserPlus aria-hidden="true" data-icon="inline-start" />
                    Create broker account
                </Link>
            </Reveal>
        </section>
    );
}
