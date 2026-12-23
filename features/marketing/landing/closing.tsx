import Link from "next/link";

import { AppImage } from "@/components/shared/app-image";
import { UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

/** The one closing call to action. No other section on the page carries a sign-up block. */
export function LandingClosing() {
    return (
        <section
            id="register"
            aria-labelledby="closing-title"
            className="relative overflow-clip bg-brand-deep py-20 md:py-28"
        >
            <AppImage
                src="/properties/1.jpg"
                alt=""
                fill
                sizes="100vw"
                className="absolute inset-0 object-cover block-full inline-full"
            />
            <div aria-hidden="true" className="absolute inset-0 bg-brand-ink/80" />

            <div
                className="
                  relative mx-auto flex flex-col items-center gap-6 px-4 text-center inline-full
                  max-inline-3xl
                  md:px-8
                "
            >
                <p className="eyebrow text-highlight">Ready when you are</p>
                <h2 id="closing-title" className="display-3">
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
            </div>
        </section>
    );
}
