import type { ReactNode } from "react";
import Link from "next/link";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";

import { cn } from "@/lib/utils";

import { IconButtonFace } from "@/components/shared/icon-button-face";
import { type AppIcon, Camera, ChevronDown, ListChecks, MapPin } from "@/components/shared/icons";
import { Accordion, AccordionContent, AccordionItem } from "@/components/ui/accordion";

// Same tinted tiles as the notification list, so the icons read as one family.
const TIPS: { Icon: AppIcon; title: string; body: string; tone: string }[] = [
    {
        Icon: MapPin,
        title: "Say where it happened",
        body: "My listings, Pipeline, Visits…",
        tone: "bg-sky-100 text-sky-700",
    },
    {
        Icon: ListChecks,
        title: "List what you tapped",
        body: "So we can repeat it on our side.",
        tone: "bg-amber-100 text-amber-800",
    },
    {
        Icon: Camera,
        title: "Attach a screenshot",
        body: "Add it in your email app before sending.",
        tone: "bg-stone-100 text-stone-600",
    },
];

const LINK_CLASS = "font-semibold text-brand hover:underline";

const FAQS: { question: string; answer: ReactNode }[] = [
    {
        question: "How do I change my country?",
        answer: (
            <>
                It&apos;s set at sign up and can&apos;t be edited on{" "}
                <Link href="/broker/profile" className={LINK_CLASS}>
                    My profile
                </Link>
                . Email us and we&apos;ll change it.
            </>
        ),
    },
    {
        question: "I'm not getting notifications",
        answer: (
            <>
                Check{" "}
                <Link href="/broker/notifications" className={LINK_CLASS}>
                    Notification history
                </Link>{" "}
                first. If something is missing, tell us what you expected.
            </>
        ),
    },
    {
        question: "How do I delete my account?",
        answer: (
            <>
                Open{" "}
                <Link href="/broker/profile" className={LINK_CLASS}>
                    My profile
                </Link>{" "}
                and scroll to the bottom.
            </>
        ),
    },
];

export function SupportTips() {
    return (
        <section
            aria-labelledby="support-tips-heading"
            className="rounded-card border border-border-warm bg-surface p-4 shadow-sm sm:p-6"
        >
            <h2 id="support-tips-heading" className="h6 mbe-4 text-ink">
                For a faster fix
            </h2>
            <ul className="flex flex-col gap-4">
                {TIPS.map(({ Icon, title, body, tone }) => (
                    <li key={title} className="flex items-center gap-3">
                        <span
                            className={cn(
                                `
                                  flex shrink-0 items-center justify-center rounded-inner border
                                  border-current/25 block-10 inline-10
                                `,
                                tone,
                            )}
                        >
                            <Icon aria-hidden className="block-5 inline-5" />
                        </span>
                        <span className="flex flex-col min-inline-0">
                            <span className="text-sm font-semibold text-ink">{title}</span>
                            <span className="body-sm text-ink-muted">{body}</span>
                        </span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function SupportFaq() {
    return (
        <section
            aria-labelledby="support-faq-heading"
            className="rounded-card border border-border-warm bg-surface shadow-sm"
        >
            <h2 id="support-faq-heading" className="h6 px-4 pbs-4 text-ink sm:px-6 sm:pbs-6">
                Quick answers
            </h2>
            <Accordion className="rounded-none border-0">
                {FAQS.map((faq) => (
                    <AccordionItem
                        key={faq.question}
                        value={faq.question}
                        className="border-border-warm data-open:bg-transparent"
                    >
                        {/* Boxed chevron: the same icon-button face as the design-system accordion. */}
                        <AccordionPrimitive.Header className="flex">
                            <AccordionPrimitive.Trigger
                                className="
                                  group/faq flex flex-1 items-center justify-between gap-4 p-4
                                  text-start text-sm font-medium text-ink outline-none
                                  focus-visible:ring-3 focus-visible:ring-ring/30
                                  focus-visible:ring-inset
                                  sm:px-6
                                "
                            >
                                {faq.question}
                                <IconButtonFace>
                                    <ChevronDown
                                        aria-hidden
                                        className="
                                          shrink-0 transition-transform duration-200
                                          group-aria-expanded/faq:rotate-180
                                          motion-reduce:transition-none
                                        "
                                    />
                                </IconButtonFace>
                            </AccordionPrimitive.Trigger>
                        </AccordionPrimitive.Header>
                        <AccordionContent className="sm:px-2">
                            <p className="body-sm text-ink-muted">{faq.answer}</p>
                        </AccordionContent>
                    </AccordionItem>
                ))}
            </Accordion>
        </section>
    );
}
