"use client";

import { Accordion } from "@base-ui/react/accordion";

import { IconButtonFace } from "@/components/shared/icon-button-face";
import { ChevronDownIcon } from "@/components/shared/icons";

type FaqAccordionProps = {
    items: { q: string; a: string }[];
};

/**
 * One answer open at a time; opening a question closes the last one.
 * Answers stay in the HTML (`hidden="until-found"`), so search engines and
 * the browser's find-in-page still reach them while closed.
 */
export function FaqAccordion({ items }: FaqAccordionProps) {
    return (
        <Accordion.Root defaultValue={[0]} hiddenUntilFound className="flex flex-col">
            {items.map(({ q, a }, i) => (
                <Accordion.Item key={q} value={i} className="border-be border-border-warm">
                    <Accordion.Header className="m-0">
                        <Accordion.Trigger
                            className="
                              group flex cursor-pointer items-center justify-between gap-4 py-4
                              text-start inline-full min-block-11
                              focus-visible:outline-2 focus-visible:outline-offset-2
                              focus-visible:outline-brand
                              md:gap-6 md:py-6
                            "
                        >
                            <span
                                className="
                                  h6 text-ink transition-colors duration-160 ease-out
                                  group-hover:text-brand-text motion-reduce:transition-none
                                "
                            >
                                {q}
                            </span>
                            <IconButtonFace>
                                <ChevronDownIcon
                                    className="
                                      text-ink-muted transition-transform duration-(--duration-fast) ease-(--ease-smooth-out) block-4
                                      inline-4
                                      group-data-panel-open:rotate-180
                                      motion-reduce:transition-none
                                    "
                                />
                            </IconButtonFace>
                        </Accordion.Trigger>
                    </Accordion.Header>
                    <Accordion.Panel
                        className="
                          overflow-hidden transition-[block-size,opacity]
                          duration-(--duration-fast) ease-(--ease-smooth-out) block-(--accordion-panel-height)
                          data-ending-style:opacity-0 data-ending-style:block-0
                          data-starting-style:opacity-0 data-starting-style:block-0
                          motion-reduce:transition-none
                        "
                    >
                        <p
                            className="
                              body-lg pe-12 pbe-5 text-ink-muted
                              md:pe-14 md:pbe-6
                            "
                        >
                            {a}
                        </p>
                    </Accordion.Panel>
                </Accordion.Item>
            ))}
        </Accordion.Root>
    );
}
