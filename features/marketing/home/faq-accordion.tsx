"use client";

import { Accordion } from "@base-ui/react/accordion";

import { Plus } from "@/components/shared/icons";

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
                <Accordion.Item
                    key={q}
                    value={i}
                    className="border-be border-border-warm first:border-bs"
                >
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
                            <span className="h5 text-ink">{q}</span>
                            <span
                                aria-hidden="true"
                                className="
                                  grid shrink-0 place-items-center rounded-full bg-surface text-ink
                                  transition-[rotate,background-color] duration-(--duration-fast)
                                  ease-(--ease-smooth-out) block-10 inline-10
                                  group-hover:bg-highlight/60
                                  group-data-panel-open:rotate-45 group-data-panel-open:bg-highlight
                                  motion-reduce:transition-none
                                "
                            >
                                <Plus className="block-5 inline-5" />
                            </span>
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
