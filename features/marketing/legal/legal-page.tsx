import Link from "next/link";

import { ArrowLeft } from "@/components/shared/icons";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";

/** One numbered part of a legal page: paragraphs, then an optional list. */
export type LegalSection = {
    title: string;
    body: string[];
    points?: string[];
};

type LegalPageProps = {
    title: string;
    /** One or two plain sentences on what the page covers. */
    intro: string;
    /** Shown as written, e.g. "24 December 2026". */
    updated: string;
    sections: LegalSection[];
};

const FOOTER_LINKS = [
    { label: "Home", href: "/" },
    { label: "Terms", href: "/terms" },
    { label: "Privacy", href: "/privacy" },
];

const FOOTER_LINK = `
  touch-target body-sm flex items-center rounded-control px-3 text-ink-muted underline-offset-4
  min-block-11
  hover:text-ink hover:underline
`;

/** The shared layout for the Terms and Privacy pages: plain text, easy to read on a phone. */
export function LegalPage({ title, intro, updated, sections }: LegalPageProps) {
    return (
        <div className="flex flex-col bg-canvas text-ink min-block-screen">
            <header className="border-be border-border-warm">
                <div className="mx-auto flex items-center justify-between gap-4 px-4 py-3 inline-full max-inline-3xl md:px-8">
                    <Logo className="touch-target min-block-11" />
                    <Button
                        variant="ghost"
                        nativeButton={false}
                        render={<Link href="/" prefetch={false} />}
                        className="min-block-11"
                    >
                        <ArrowLeft aria-hidden="true" />
                        Back to home
                    </Button>
                </div>
            </header>

            <main className="mx-auto flex-1 px-4 py-10 inline-full max-inline-3xl md:px-8 md:py-16">
                <div className="flex flex-col gap-4">
                    <p className="eyebrow">Last updated {updated}</p>
                    <h1 className="display-2 text-balance">{title}</h1>
                    <p className="body-lg text-ink-muted">{intro}</p>
                </div>

                <div className="mbs-10 flex flex-col gap-10 md:mbs-12">
                    {sections.map(({ title: heading, body, points }, i) => (
                        <section key={heading} className="flex flex-col gap-3">
                            <h2 className="h4 text-ink">
                                {i + 1}. {heading}
                            </h2>
                            {body.map((paragraph) => (
                                <p key={paragraph} className="body text-ink-muted">
                                    {paragraph}
                                </p>
                            ))}
                            {points && (
                                <ul className="body flex list-disc flex-col gap-2 ps-5 text-ink-muted">
                                    {points.map((point) => (
                                        <li key={point}>{point}</li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    ))}

                    <section className="flex flex-col gap-3 border-bs border-border-warm pbs-8">
                        <h2 className="h4 text-ink">Questions</h2>
                        <p className="body text-ink-muted">
                            Write to us at{" "}
                            <a
                                href={`mailto:${SUPPORT_EMAIL}`}
                                className="font-medium text-brand-text underline underline-offset-4"
                            >
                                {SUPPORT_EMAIL}
                            </a>{" "}
                            and we will reply as soon as we can.
                        </p>
                    </section>
                </div>
            </main>

            <footer className="border-bs border-border-warm">
                <div className="mx-auto flex flex-col items-center gap-2 p-4 inline-full max-inline-3xl sm:flex-row sm:justify-between md:px-8">
                    <p className="body-sm text-ink-muted">
                        © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
                    </p>
                    <nav aria-label="Footer" className="flex items-center gap-1">
                        {FOOTER_LINKS.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                prefetch={false}
                                className={FOOTER_LINK}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>
                </div>
            </footer>
        </div>
    );
}
