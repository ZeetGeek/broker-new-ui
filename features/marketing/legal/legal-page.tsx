import Link from "next/link";

import { cn } from "@/lib/utils";

import { ArrowLeft } from "@/components/shared/icons";
import { Logo } from "@/components/shared/logo";
import { Button } from "@/components/ui/button";

import { APP_NAME } from "@/config";
import { SUPPORT_EMAIL } from "@/config/constants";

/** One piece of a legal section, rendered in order. */
export type LegalBlock =
    /** A paragraph. `lead` is a bold run-in label, e.g. "Free trial." */
    | { kind: "p"; text: string; lead?: string }
    | { kind: "list"; items: string[] }
    /** A sub-heading inside a section. */
    | { kind: "h3"; text: string }
    | { kind: "table"; caption: string; head: string[]; rows: string[][] }
    /** Lines of an address block; the first lines in `strong` are bold. */
    | { kind: "address"; lines: { text: string; strong?: boolean }[] };

/** One numbered part of a legal page. */
export type LegalSection = {
    title: string;
    blocks: LegalBlock[];
};

type LegalPageProps = {
    /** Which page this is; its footer link is marked as current. */
    current: "/terms" | "/privacy";
    title: string;
    /** One or two plain sentences on what the page covers. */
    intro: string;
    /** Shown as written, e.g. "28 December 2026". */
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

const FOOTER_LINK_CURRENT = "font-semibold text-brand-text hover:text-brand-text";

/** A table on wide screens; a stack of labelled rows on phones, so nothing scrolls sideways. */
function LegalTable({ caption, head, rows }: Extract<LegalBlock, { kind: "table" }>) {
    return (
        <>
            <table className="body hidden border-collapse text-start text-ink-muted inline-full md:table">
                <caption className="sr-only">{caption}</caption>
                <thead>
                    <tr className="border-be border-border-warm">
                        {head.map((cell) => (
                            <th
                                key={cell}
                                scope="col"
                                className="body-sm py-3 pe-4 text-start font-semibold text-ink"
                            >
                                {cell}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map((row) => (
                        <tr key={row[0]} className="border-be border-border-warm align-top">
                            {row.map((cell, i) =>
                                i === 0 ? (
                                    <th
                                        key={i}
                                        scope="row"
                                        className="py-3 pe-4 text-start font-medium text-ink"
                                    >
                                        {cell}
                                    </th>
                                ) : (
                                    <td key={i} className="py-3 pe-4">
                                        {cell}
                                    </td>
                                ),
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>

            <ul aria-label={caption} className="flex flex-col md:hidden">
                {rows.map((row) => (
                    <li
                        key={row[0]}
                        className="flex flex-col gap-1 border-be border-border-warm py-3 first:pbs-0"
                    >
                        <p className="body font-medium text-ink">{row[0]}</p>
                        <dl className="flex flex-col gap-1">
                            {row.slice(1).map((cell, i) => (
                                <div key={head[i + 1]} className="flex flex-col">
                                    <dt className="body-xs text-ink-muted">{head[i + 1]}</dt>
                                    <dd className="body text-ink-muted">{cell}</dd>
                                </div>
                            ))}
                        </dl>
                    </li>
                ))}
            </ul>
        </>
    );
}

function Block({ block }: { block: LegalBlock }) {
    switch (block.kind) {
        case "p":
            return (
                <p className="body text-ink-muted">
                    {block.lead && (
                        <strong className="font-semibold text-ink">{block.lead} </strong>
                    )}
                    {block.text}
                </p>
            );
        case "list":
            return (
                <ul className="body flex list-disc flex-col gap-2 ps-5 text-ink-muted">
                    {block.items.map((item) => (
                        <li key={item}>{item}</li>
                    ))}
                </ul>
            );
        case "h3":
            return <h3 className="h6 mbs-2 text-ink">{block.text}</h3>;
        case "table":
            return <LegalTable {...block} />;
        case "address":
            return (
                <address className="body flex flex-col text-ink-muted not-italic">
                    {block.lines.map((line) =>
                        line.strong ? (
                            <strong key={line.text} className="font-semibold text-ink">
                                {line.text}
                            </strong>
                        ) : (
                            <span key={line.text}>{line.text}</span>
                        ),
                    )}
                </address>
            );
    }
}

/** The shared layout for the Terms and Privacy pages: plain text, easy to read on a phone. */
export function LegalPage({ current, title, intro, updated, sections }: LegalPageProps) {
    return (
        <div className="flex flex-col bg-canvas text-ink min-block-screen">
            <header className="border-be border-border-warm">
                <div className="mx-auto flex items-center justify-between gap-4 px-4 py-3 inline-full max-inline-3xl md:px-8">
                    <Logo className="touch-target min-block-11" />
                    <Button
                        variant="link"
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
                    {sections.map(({ title: heading, blocks }, i) => (
                        <section key={heading} className="flex flex-col gap-3">
                            <h2 className="h4 text-ink">
                                {i + 1}. {heading}
                            </h2>
                            {blocks.map((block, j) => (
                                <Block key={j} block={block} />
                            ))}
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
                                aria-current={link.href === current ? "page" : undefined}
                                className={cn(
                                    FOOTER_LINK,
                                    link.href === current && FOOTER_LINK_CURRENT,
                                )}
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
