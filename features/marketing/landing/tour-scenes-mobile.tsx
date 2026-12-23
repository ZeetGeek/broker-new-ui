import { Link2 } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { SampleAmount, SampleRange } from "./landing-currency";
import { CLIENT_AREAS, EARN_AREAS, EARN_MONTHS, PIPELINE, VISIT_TIMES } from "./tour-data";
import { Arrow, Badge, Btn, ContactRow, Field, Photo, Pill } from "./tour-parts";

/* Phone scenes: the same stories as the desktop ones, stacked top to bottom. */

const SMALL_BAR = [6, 6, 12, 24, 46, 74];
const BAR_BG = {
    dim: "rgba(239,234,224,.35)",
    mid: "rgba(239,234,224,.5)",
    hi: "rgba(239,234,224,.7)",
    now: "var(--tr-lime)",
};

export function ListingSceneM() {
    return (
        <>
            <div className="lp-trc flex flex-col gap-2.5">
                <Badge n={1} pos="mr" />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    New listing
                </div>
                <div className="flex gap-1.5">
                    <Pill tone="ink">For sale</Pill>
                    <Pill>For rent</Pill>
                </div>
                <div className="flex gap-2">
                    <div className="lp-tri lp-tri-b flex-1">
                        <SampleAmount inr={48_000_000} />
                    </div>
                    <div className="lp-tri" style={{ flex: 1.4 }}>
                        4-bed · 3,200 sq ft
                    </div>
                </div>
                <div className="flex gap-2">
                    <Photo
                        name="villa"
                        style={{ width: 44, borderRadius: 10, objectPosition: "20% 60%" }}
                    />
                    <Photo
                        name="villa"
                        style={{ width: 44, borderRadius: 10, objectPosition: "95% 40%" }}
                    />
                    <span className="lp-tradd" style={{ width: 44, height: 44 }}>
                        +
                    </span>
                </div>
                <Btn tone="lime">Save listing</Btn>
            </div>
            <Arrow down />
            <div className="lp-trc flex items-center gap-3" style={{ padding: 12 }}>
                <Badge n={2} pos="mr" />
                <Photo name="villa" style={{ width: 88, flex: "none" }} />
                <div className="min-inline-0">
                    <div className="lp-trh" style={{ fontSize: 17 }}>
                        Villa with a pool
                    </div>
                    <div className="lp-trh" style={{ fontSize: 18, color: "var(--tr-green)" }}>
                        <SampleAmount inr={48_000_000} />
                    </div>
                    <div className="lp-trmute mbs-0.5">
                        4-bed · 3,200 sq ft · <b style={{ color: "var(--tr-green)" }}>Saved</b>
                    </div>
                </div>
            </div>
        </>
    );
}

export function ClientsSceneM() {
    return (
        <>
            <div className="lp-trc flex flex-col gap-2.5">
                <Badge n={1} pos="mr" />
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
            </div>
            <span className="lp-trarw lp-trarw-s">
                <Link2 size={18} strokeWidth={2.4} />
            </span>
            <div className="lp-trc flex items-center gap-3" style={{ padding: 12 }}>
                <Badge n={2} pos="mr" />
                <Photo name="villa" style={{ width: 64, flex: "none" }} />
                <div className="flex-1">
                    <div className="lp-trh" style={{ fontSize: 16 }}>
                        Villa with a pool
                    </div>
                    <div className="font-bold" style={{ color: "var(--tr-green)" }}>
                        <SampleAmount inr={48_000_000} />
                    </div>
                    <Pill tone="lime" style={{ marginTop: 4 }}>
                        Deal started
                    </Pill>
                </div>
            </div>
        </>
    );
}

export function VisitsSceneM() {
    return (
        <>
            <div className="lp-trc flex flex-col gap-2.5">
                <Badge n={1} pos="mr" />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    Schedule a visit
                </div>
                <div className="lp-tri lp-tri-b">Villa with a pool · Rahul S.</div>
                <Field label="Sat 12 Dec">
                    <div className="flex flex-wrap gap-1.5">
                        {VISIT_TIMES.map((t, i) => (
                            <Pill key={t} tone={i === 0 ? "lime" : "mute"}>
                                {t}
                            </Pill>
                        ))}
                    </div>
                </Field>
                <Btn tone="lime">Book visit</Btn>
            </div>
            <Arrow down />
            <div className="lp-trc flex flex-col gap-2">
                <Badge n={2} pos="mr" />
                <div className="flex items-center gap-3">
                    <Photo name="villa" style={{ width: 76, borderRadius: 12, flex: "none" }} />
                    <div className="flex flex-col gap-1.5 min-inline-0">
                        <Pill tone="tan" className="self-start">
                            Upcoming
                        </Pill>
                        <div className="font-semibold">Villa with a pool</div>
                        <div className="lp-trmute">With Rahul S.</div>
                    </div>
                </div>
                <div className="lp-trh" style={{ fontSize: 19 }}>
                    Sat 12 Dec · 11:30 AM
                </div>
            </div>
        </>
    );
}

export function PipelineSceneM() {
    return (
        <div className="lp-trc flex flex-col gap-3.5">
            {PIPELINE.map((col) => (
                <div key={col.name} className="relative flex flex-col gap-2.5">
                    <div className="lp-trpch" style={{ marginBottom: 0 }}>
                        <i style={{ background: col.dot }} />
                        {col.name}
                        <Pill>{col.deals.length}</Pill>
                    </div>
                    {col.deals.map((d) => (
                        <div
                            key={d.name}
                            className="relative flex items-center gap-2.5"
                            style={{
                                borderRadius: 12,
                                padding: "8px 10px",
                                background: "#fff",
                                boxShadow: d.hot
                                    ? "0 0 0 2px var(--tr-green)"
                                    : "0 0 0 1px var(--tr-line)",
                            }}
                        >
                            {d.hot ? <Badge n={1} pos="mr" /> : null}
                            {d.done ? <Badge n={2} pos="mr" /> : null}
                            <Photo
                                name={d.photo}
                                style={{ width: 44, borderRadius: 8, flex: "none" }}
                            />
                            <div className="min-inline-0">
                                <div className="font-semibold">{d.name}</div>
                                <div className="lp-trmute" style={{ fontSize: 13 }}>
                                    {d.client} · <SampleAmount inr={d.amountInr} />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            ))}
        </div>
    );
}

const COUNTS = [
    { label: "Visits today", value: "2", color: "var(--tr-ink)" },
    { label: "Overdue", value: "1", color: "var(--tr-warn)" },
    { label: "Active deals", value: "3", color: "var(--tr-green)" },
];

export function DashboardSceneM() {
    return (
        <>
            <div className="relative grid grid-cols-3 gap-2.5">
                <Badge n={1} pos="mr" />
                {COUNTS.map((c) => (
                    <div key={c.label} className="lp-trc" style={{ padding: 12 }}>
                        <p className="lp-trl" style={{ fontSize: 11, letterSpacing: ".04em" }}>
                            {c.label}
                        </p>
                        <div
                            className="lp-trh"
                            style={{ fontSize: 30, lineHeight: 1, color: c.color }}
                        >
                            {c.value}
                        </div>
                    </div>
                ))}
            </div>
            <div className="lp-trc flex flex-col gap-3">
                <Badge n={2} pos="mr" />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    Today&apos;s visits
                </div>
                <div className="flex items-center gap-2.5">
                    <b style={{ width: 68 }}>11:30 AM</b>
                    <span className="flex-1">Villa with a pool</span>
                    <Pill tone="mint">Completed</Pill>
                </div>
                <div className="flex items-center gap-2.5">
                    <b style={{ width: 68 }}>5:30 PM</b>
                    <span className="flex-1">Bungalow</span>
                    <Pill tone="tan">Upcoming</Pill>
                </div>
                <div className="pbs-2.5" style={{ borderTop: "1px solid var(--tr-chip)" }}>
                    <div className="mbe-2 flex justify-between">
                        <span className="font-semibold">Villa with a pool</span>
                        <Pill tone="mint">Negotiation</Pill>
                    </div>
                    <div className="lp-trbar-track">
                        <div className="lp-trbar-fill" style={{ width: "66%" }} />
                    </div>
                </div>
            </div>
        </>
    );
}

const WEEK = [{ day: "Fri 11" }, { day: "Sat 12", task: "5 PM · Call Rahul" }, { day: "Sun 13" }];

export function TasksSceneM() {
    return (
        <>
            <div className="lp-trc flex flex-col gap-2.5">
                <Badge n={1} pos="mr" />
                <div
                    className="text-base font-medium"
                    style={{
                        border: "1.5px solid var(--tr-green)",
                        borderRadius: 12,
                        padding: "11px 12px",
                    }}
                >
                    Call Rahul tomorrow 5pm
                </div>
                <div className="flex flex-wrap gap-1.5">
                    <Pill tone="mint">Tomorrow · Sat 12 Dec</Pill>
                    <Pill tone="lime">5:00 PM</Pill>
                </div>
            </div>
            <Arrow down />
            <div className="lp-trc" style={{ padding: 12 }}>
                <Badge n={2} pos="mr" />
                <div className="grid grid-cols-3 gap-2">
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
                            <div className="mbs-1" style={{ minHeight: 50 }}>
                                {d.task ? (
                                    <div
                                        className="text-xs/tight font-semibold"
                                        style={{
                                            borderRadius: 8,
                                            background: "var(--tr-lime)",
                                            padding: "6px 8px",
                                        }}
                                    >
                                        {d.task}
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
}

export function EarningsSceneM() {
    return (
        <>
            <div
                className="relative flex flex-col gap-3"
                style={{
                    borderRadius: 20,
                    padding: 18,
                    background: "linear-gradient(135deg,var(--tr-green),var(--tr-deep))",
                    color: "var(--tr-cream)",
                    boxShadow: "0 24px 44px -24px rgba(11,31,23,.7)",
                }}
            >
                <Badge n={1} pos="mr" />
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
                            fontSize: 36,
                            lineHeight: 1.1,
                            color: "var(--tr-lime)",
                            marginTop: 2,
                        }}
                    >
                        <SampleAmount inr={322_000} />
                    </div>
                    <div className="opacity-85">7 deals completed</div>
                </div>
                <div className="flex items-end gap-2" style={{ height: 90 }}>
                    {EARN_MONTHS.map((b, i) => (
                        <div
                            key={b.m}
                            className="flex flex-1 flex-col items-center justify-end gap-1 block-full"
                        >
                            <span
                                className="inline-full"
                                style={{
                                    height: SMALL_BAR[i],
                                    borderRadius: 5,
                                    background: BAR_BG[b.tone],
                                }}
                            />
                            <span className="opacity-80" style={{ fontSize: 11 }}>
                                {b.m}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="lp-trc flex flex-col gap-3">
                <Badge n={2} pos="mr" />
                <div className="lp-trh" style={{ fontSize: 17 }}>
                    Earnings by area
                </div>
                {EARN_AREAS.slice(0, 2).map((a) => (
                    <div key={a.area}>
                        <div className="mbe-1 flex justify-between">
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
            </div>
        </>
    );
}

export const MOBILE_SCENES = [
    ListingSceneM,
    ClientsSceneM,
    VisitsSceneM,
    PipelineSceneM,
    DashboardSceneM,
    TasksSceneM,
    EarningsSceneM,
];
