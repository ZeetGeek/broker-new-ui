import type { CSSProperties } from "react";

import { cn } from "@/lib/utils";

import { ChevronDown, Link2 } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { SampleAmount, SampleRange } from "./landing-currency";
import { CLIENT_AREAS, EARN_AREAS, EARN_MONTHS, PIPELINE, VISIT_TIMES } from "./tour-data";
import { Arrow, Badge, Btn, ContactRow, Field, Photo, Pill } from "./tour-parts";

/* Desktop scenes. Each one is a short story drawn with the shared pieces in
   tour-parts.tsx. Sample data only: one villa and one client run through all of them. */

export function ListingScene() {
    return (
        <div className="flex items-center gap-7">
            <div className="lp-trc lp-trcol" style={{ width: 290 }}>
                <Badge n={1} />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    New listing
                </div>
                <div className="flex gap-1.5">
                    <Pill tone="ink">For sale</Pill>
                    <Pill>For rent</Pill>
                </div>
                <Field label="Price">
                    <div className="lp-tri lp-tri-b">
                        <SampleAmount inr={48_000_000} />
                    </div>
                </Field>
                <Field label="Details">
                    <div className="lp-tri">4-bed · 3,200 sq ft</div>
                </Field>
                <div className="flex gap-2">
                    <Photo
                        name="villa"
                        style={{ width: 52, borderRadius: 10, objectPosition: "20% 60%" }}
                    />
                    <Photo
                        name="villa"
                        style={{ width: 52, borderRadius: 10, objectPosition: "95% 40%" }}
                    />
                    <span className="lp-tradd">+</span>
                </div>
                <Btn tone="lime">Save listing</Btn>
            </div>
            <Arrow />
            <div className="lp-trc lp-trtilt" style={{ width: 250, padding: 12 }}>
                <Badge n={2} pos="tl" />
                <Photo name="villa" />
                <Pill tone="white" style={{ position: "absolute", left: 22, top: 22 }}>
                    For sale
                </Pill>
                <div className="lp-trh" style={{ fontSize: 17, marginTop: 12 }}>
                    Villa with a pool
                </div>
                <div className="lp-trmute">4-bed · 3,200 sq ft</div>
                <div
                    className="lp-trh"
                    style={{ fontSize: 20, marginTop: 6, color: "var(--tr-green)" }}
                >
                    <SampleAmount inr={48_000_000} />
                </div>
                <Pill
                    tone="lime"
                    style={{
                        position: "absolute",
                        right: -10,
                        top: -12,
                        boxShadow: "0 8px 18px -8px rgba(0,0,0,.4)",
                    }}
                >
                    Saved
                </Pill>
            </div>
        </div>
    );
}

export function ClientsScene() {
    return (
        <div className="flex items-center gap-6">
            <div className="lp-trc lp-trcol" style={{ width: 290 }}>
                <Badge n={1} />
                <div className="flex items-center gap-2.5">
                    <UserAvatar name="Rahul S." size="md" framed={false} />
                    <div className="flex-1">
                        <div className="lp-trh" style={{ fontSize: 17 }}>
                            Rahul S.
                        </div>
                        <div className="lp-trmute">
                            <SampleRange fromInr={40_000_000} toInr={50_000_000} />
                        </div>
                    </div>
                    <Pill tone="mint">Buyer</Pill>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {CLIENT_AREAS.map((a) => (
                        <Pill key={a}>{a}</Pill>
                    ))}
                </div>
                <ContactRow />
                <Btn tone="dash">Attach property</Btn>
            </div>
            <div className="flex flex-col items-center gap-1.5">
                <span className="lp-trarw">
                    <Link2 size={20} strokeWidth={2.4} />
                </span>
                <span className="text-xs font-semibold">Attach</span>
            </div>
            <div className="lp-trc lp-trtilt" style={{ width: 230, padding: 12 }}>
                <Badge n={2} pos="tl" />
                <Photo name="villa" />
                <div className="lp-trh" style={{ fontSize: 16, marginTop: 10 }}>
                    Villa with a pool
                </div>
                <div className="font-bold" style={{ color: "var(--tr-green)" }}>
                    <SampleAmount inr={48_000_000} />
                </div>
                <Pill tone="lime" style={{ marginTop: 8 }}>
                    Deal started
                </Pill>
            </div>
        </div>
    );
}

export function VisitsScene() {
    return (
        <div className="flex items-center gap-6.5">
            <div className="lp-trc lp-trcol" style={{ width: 300 }}>
                <Badge n={1} />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    Schedule a visit
                </div>
                <Field label="Property">
                    <div className="lp-tri lp-tri-b">Villa with a pool</div>
                </Field>
                <Field label="Client">
                    <div className="lp-tri lp-tri-b">Rahul S.</div>
                </Field>
                <Field label="Sat 12 Dec">
                    <div className="flex gap-1.5">
                        {VISIT_TIMES.map((t, i) => (
                            <Pill key={t} tone={i === 0 ? "lime" : "mute"}>
                                {t}
                            </Pill>
                        ))}
                    </div>
                </Field>
                <Btn tone="lime">Book visit</Btn>
            </div>
            <Arrow />
            <div className="lp-trc lp-trcol lp-trtilt" style={{ width: 270, gap: 10 }}>
                <Badge n={2} pos="tl" />
                <div className="flex items-center gap-3">
                    <Photo name="villa" style={{ width: 84, borderRadius: 12, flex: "none" }} />
                    <div className="flex flex-col gap-1.5 min-inline-0">
                        <Pill tone="tan" className="self-start">
                            Upcoming
                        </Pill>
                        <div className="font-semibold">Villa with a pool</div>
                        <div className="lp-trmute">With Rahul S.</div>
                    </div>
                </div>
                <div className="lp-trh" style={{ fontSize: 20 }}>
                    Sat 12 Dec · 11:30 AM
                </div>
                <ContactRow />
            </div>
        </div>
    );
}

export function PipelineScene() {
    return (
        <div className="lp-trpipe">
            {PIPELINE.map((col) => (
                <div
                    key={col.name}
                    className="lp-trpcol"
                    style={{ "--tr-stage": col.dot } as CSSProperties}
                >
                    <div className="lp-trpch">
                        <i style={{ background: col.dot }} />
                        {col.name}
                        <Pill tone="white">{col.deals.length}</Pill>
                    </div>
                    {col.deals.map((d) => (
                        <div key={d.name} className={cn("lp-trc lp-trpc", d.hot && "lp-trpc-hot")}>
                            {d.hot ? <Badge n={1} pos="tl" /> : null}
                            {d.done ? <Badge n={2} /> : null}
                            <div className="lp-trpph">
                                <Photo name={d.photo} />
                                <Pill tone="white" className="lp-trpamt">
                                    <SampleAmount inr={d.amountInr} />
                                </Pill>
                            </div>
                            <div className="lp-trpnm">{d.name}</div>
                            <div className="lp-trpwho">
                                <UserAvatar name={d.client} size="xxs" framed={false} />
                                {d.client}
                            </div>
                            {d.done ? (
                                <Pill tone="lime" className="lp-trpdone">
                                    Deal closed
                                </Pill>
                            ) : null}
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

const COUNTS = [
    { label: "Visits today", value: "2", color: "var(--tr-ink)" },
    { label: "Overdue tasks", value: "1", color: "var(--tr-warn)" },
    { label: "Active deals", value: "3", color: "var(--tr-green)" },
];

export function DashboardScene() {
    return (
        <div className="flex flex-col gap-3.5" style={{ width: 640 }}>
            <div className="grid grid-cols-3 gap-3.5">
                {COUNTS.map((c, i) => (
                    <div key={c.label} className="lp-trc">
                        {i === 0 ? <Badge n={1} /> : null}
                        <p className="lp-trl">{c.label}</p>
                        <div
                            className="lp-trh"
                            style={{ fontSize: 34, lineHeight: 1, color: c.color }}
                        >
                            {c.value}
                        </div>
                    </div>
                ))}
            </div>
            <div className="lp-trc lp-trcol">
                <Badge n={2} />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    Today&apos;s visits
                </div>
                <div className="flex items-center gap-3">
                    <span className="font-bold" style={{ width: 70 }}>
                        11:30 AM
                    </span>
                    <span className="flex-1">Villa with a pool</span>
                    <Pill tone="mint">Completed</Pill>
                </div>
                <div className="flex items-center gap-3">
                    <span className="font-bold" style={{ width: 70 }}>
                        5:30 PM
                    </span>
                    <span className="flex-1">Bungalow</span>
                    <Pill tone="tan">Upcoming</Pill>
                </div>
                <div className="pbs-3" style={{ borderTop: "1px solid var(--tr-chip)" }}>
                    <div className="mbe-2 flex items-center justify-between">
                        <span className="font-semibold">Villa with a pool · Rahul S.</span>
                        <Pill tone="mint">Negotiation</Pill>
                    </div>
                    <div className="lp-trbar-track">
                        <div className="lp-trbar-fill" style={{ width: "66%" }} />
                    </div>
                    <div className="lp-trmute mbs-1.5 flex justify-between text-xs">
                        <span>New</span>
                        <span>Site visit</span>
                        <span>Negotiation</span>
                        <span>Closed</span>
                    </div>
                </div>
            </div>
        </div>
    );
}

const WEEK = [
    { day: "Fri 11" },
    { day: "Sat 12", task: "5 PM · Call Rahul" },
    { day: "Sun 13" },
    { day: "Mon 14" },
    { day: "Tue 15" },
];

export function TasksScene() {
    return (
        <div className="flex flex-col items-center gap-3.5" style={{ width: 600 }}>
            <div className="lp-trc lp-trcol inline-full">
                <Badge n={1} />
                <div
                    className="flex items-center text-base font-medium"
                    style={{
                        border: "1.5px solid var(--tr-green)",
                        borderRadius: 12,
                        padding: "12px 14px",
                    }}
                >
                    Call Rahul tomorrow 5pm
                    <span
                        className="ms-0.5 inline-block"
                        style={{ width: 2, height: 20, background: "var(--tr-green)" }}
                    />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span className="lp-trl" style={{ margin: 0 }}>
                        Filled in
                    </span>
                    <Pill tone="mint">Tomorrow · Sat 12 Dec</Pill>
                    <Pill tone="lime">5:00 PM</Pill>
                </div>
            </div>
            <span className="lp-trarw lp-trarw-s">
                <ChevronDown size={18} strokeWidth={2.5} />
            </span>
            <div className="lp-trc inline-full" style={{ padding: 12 }}>
                <Badge n={2} />
                <div className="grid grid-cols-5 gap-2">
                    {WEEK.map((d) => (
                        <div
                            key={d.day}
                            className="p-2"
                            style={{
                                borderRadius: 10,
                                background: d.task ? "var(--tr-mint)" : "#f4f0e6",
                                boxShadow: d.task ? "inset 0 0 0 1.5px var(--tr-green)" : undefined,
                            }}
                        >
                            <div
                                className="text-xs"
                                style={{
                                    color: d.task ? "var(--tr-deep)" : "var(--tr-mute)",
                                    fontWeight: d.task ? 600 : 400,
                                }}
                            >
                                {d.day}
                            </div>
                            {d.task ? (
                                <div
                                    className="mbs-1.5 text-xs/tight font-semibold"
                                    style={{
                                        borderRadius: 8,
                                        background: "var(--tr-lime)",
                                        padding: "6px 8px",
                                    }}
                                >
                                    {d.task}
                                </div>
                            ) : (
                                <div style={{ height: 46 }} />
                            )}
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

const BAR_BG = {
    dim: "rgba(239,234,224,.35)",
    mid: "rgba(239,234,224,.5)",
    hi: "rgba(239,234,224,.7)",
    now: "var(--tr-lime)",
};

export function EarningsScene() {
    return (
        <div className="flex items-stretch gap-4.5">
            <div
                className="relative flex flex-col gap-3.5"
                style={{
                    width: 330,
                    borderRadius: 20,
                    padding: 22,
                    background: "linear-gradient(135deg,var(--tr-green),var(--tr-deep))",
                    color: "var(--tr-cream)",
                    boxShadow: "0 24px 44px -24px rgba(11,31,23,.7)",
                }}
            >
                <Badge n={1} />
                <div>
                    <div
                        className="text-xs font-semibold uppercase opacity-80"
                        style={{ letterSpacing: ".08em" }}
                    >
                        Earned this period
                    </div>
                    <div
                        className="lp-trh"
                        style={{
                            fontSize: 42,
                            lineHeight: 1.1,
                            color: "var(--tr-lime)",
                            marginTop: 4,
                        }}
                    >
                        <SampleAmount inr={322_000} />
                    </div>
                    <div className="opacity-85">7 deals completed</div>
                </div>
                <div className="flex items-end gap-2.5" style={{ height: 120 }}>
                    {EARN_MONTHS.map((b) => (
                        <div
                            key={b.m}
                            className="flex flex-1 flex-col items-center justify-end gap-1.5 block-full"
                        >
                            <span
                                className="inline-full"
                                style={{ height: b.h, borderRadius: 6, background: BAR_BG[b.tone] }}
                            />
                            <span className="opacity-80" style={{ fontSize: 11 }}>
                                {b.m}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="lp-trc lp-trcol" style={{ width: 250, padding: 20, gap: 14 }}>
                <Badge n={2} />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    Earnings by area
                </div>
                {EARN_AREAS.map((a) => (
                    <div key={a.area}>
                        <div className="mbe-1.5 flex justify-between">
                            <span>{a.area}</span>
                            <b>
                                <SampleAmount inr={a.amountInr} />
                            </b>
                        </div>
                        <div className="lp-trbar-track">
                            <div className="lp-trbar-fill" style={{ width: `${a.pct}%` }} />
                        </div>
                    </div>
                ))}
                <div className="lp-trmute mbs-auto text-xs">
                    Estimated from the commission set on each listing.
                </div>
            </div>
        </div>
    );
}

export const DESKTOP_SCENES = [
    ListingScene,
    ClientsScene,
    VisitsScene,
    PipelineScene,
    DashboardScene,
    TasksScene,
    EarningsScene,
];
