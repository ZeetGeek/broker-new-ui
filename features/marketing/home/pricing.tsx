"use client";

import { useState } from "react";
import Image from "next/image";

import { AnimatePresence, motion } from "motion/react";

import {
    type BillingPeriod,
    formatPlanPrice,
    type PlanPrice,
    planPrice,
} from "@/lib/format/plan-price";
import { duration, ease, spring } from "@/lib/motion/tokens";
import { cn } from "@/lib/utils";

import {
    type AppIcon,
    CalendarCheck,
    Check,
    LockKeyhole,
    Rocket,
    ShieldCheck,
    Sparkles,
    TrendingDown,
} from "@/components/shared/icons";
import { Badge } from "@/components/ui/badge";

import { SUPPORT_EMAIL } from "@/config/constants";
import {
    FOUNDING_CLAIMED,
    FOUNDING_PLACES,
    TRIAL_DAYS,
    YEARLY_FREE_MONTHS,
} from "@/config/pricing";

import { useLandingCurrency } from "../landing/landing-currency";

import { ActionLink } from "./action-link";
import { BROKER_SIGNUP_HREF } from "./links";
import { Pop, Reveal, RevealItem, RevealList } from "./reveal";
import { SectionHeader } from "./section-header";

const INCLUDED = [
    "Unlimited listings",
    "Unlimited clients and owners",
    "Viewings with reminders",
    "Call and WhatsApp from any record",
    "Deal pipeline",
    "Tasks and follow-ups",
    "Earnings by month and by area",
    "Works on any phone, nothing to install",
];

/** The trial, read left to right. */
const TRIAL_STEPS: { icon: AppIcon; when: string; what: string }[] = [
    { icon: Rocket, when: "Today", what: "Sign up free. No card." },
    { icon: Sparkles, when: `Days 1–${TRIAL_DAYS}`, what: "Use every feature." },
    {
        icon: CalendarCheck,
        when: `Day ${TRIAL_DAYS}`,
        what: "Subscribe to keep adding. Your data stays.",
    },
];

type PaymentLogo = { src: string; label: string; inline: number; block: number };

/** Ways to pay through Razorpay that people recognise everywhere. Sized to sit level. */
const PAYMENT_LOGOS: PaymentLogo[] = [
    { src: "/payments/dark-visa.svg", label: "Visa", inline: 45, block: 15 },
    { src: "/payments/dark-mastercard.svg", label: "Mastercard", inline: 28, block: 22 },
    { src: "/payments/dark-amex.svg", label: "American Express", inline: 22, block: 22 },
    { src: "/payments/dark-paypal.svg", label: "PayPal", inline: 18, block: 21 },
    { src: "/payments/dark-upi.svg", label: "UPI", inline: 42, block: 21 },
];

const PERIODS: { value: BillingPeriod; label: string }[] = [
    { value: "monthly", label: "Monthly" },
    { value: "yearly", label: "Yearly" },
];

/** Monthly or yearly. Yearly carries the free-months note. */
function PeriodSwitch({
    period,
    onChange,
}: {
    period: BillingPeriod;
    onChange: (period: BillingPeriod) => void;
}) {
    return (
        <div
            role="group"
            aria-label="Billing period"
            className="flex items-center gap-1 rounded-control border border-border-warm bg-surface p-1 shadow-sm"
        >
            {PERIODS.map(({ value, label }) => {
                const current = period === value;
                return (
                    <motion.button
                        key={value}
                        type="button"
                        aria-pressed={current}
                        onClick={() => onChange(value)}
                        whileTap={{ scale: 0.96 }}
                        transition={{ duration: duration.instant }}
                        className={cn(
                            `
                              touch-target relative isolate flex items-center gap-2 rounded-inner px-4 text-control
                              font-semibold transition-colors duration-200 block-control-md
                              focus-visible:outline-2 focus-visible:outline-brand
                            `,
                            current ? "text-surface" : "text-ink-muted hover:text-ink",
                        )}
                    >
                        {/* One pill that slides to whichever option is chosen. */}
                        {current && (
                            <motion.span
                                layoutId="pricing-period-pill"
                                transition={spring.snappy}
                                aria-hidden="true"
                                className="absolute inset-0 -z-10 rounded-inner bg-brand shadow-brand-glow-soft"
                            />
                        )}
                        {label}
                        {value === "yearly" && (
                            <Badge color="lime">{YEARLY_FREE_MONTHS} months free</Badge>
                        )}
                    </motion.button>
                );
            })}
        </div>
    );
}

/** The founding price, the standard price struck through, and the period. */
function PriceLine({ price, period }: { price: PlanPrice; period: BillingPeriod }) {
    const founding = formatPlanPrice(price.founding, price.currency);
    const standard = formatPlanPrice(price.standard, price.currency);
    const per = period === "yearly" ? "/ year" : "/ month";
    return (
        <p className="flex items-end gap-3">
            <span className="sr-only">
                Founding price {founding} {period === "yearly" ? "per year" : "per month"}, instead
                of {standard}.
            </span>
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={founding}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -16 }}
                    transition={{ duration: duration.base, ease: ease.out }}
                    className="display-2 text-highlight"
                >
                    {founding}
                </motion.span>
            </AnimatePresence>
            <AnimatePresence mode="popLayout" initial={false}>
                <motion.span
                    key={per}
                    aria-hidden="true"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: duration.base, ease: ease.out, delay: 0.04 }}
                    className="flex flex-col pbe-1.5"
                >
                    <span className="body-lg text-canvas/50 line-through">{standard}</span>
                    <span className="body-sm text-canvas/75">{per}</span>
                </motion.span>
            </AnimatePresence>
        </p>
    );
}

/**
 * One plan with everything in it. India sees rupees and UPI; everyone else sees US
 * dollars. The first brokers to subscribe keep the founding price.
 */
/**
 * Places left in the founding pool. Renders nothing until FOUNDING_CLAIMED
 * holds a real count, so the page never shows a made-up number.
 */
function FoundingProgress() {
    if (FOUNDING_CLAIMED === null) return null;
    const claimed = Math.min(Math.max(FOUNDING_CLAIMED, 0), FOUNDING_PLACES);
    const left = FOUNDING_PLACES - claimed;
    const filled = claimed / FOUNDING_PLACES;

    return (
        <div className="flex items-center gap-3 md:shrink-0">
            <div
                role="progressbar"
                aria-label="Founding places taken"
                aria-valuemin={0}
                aria-valuemax={FOUNDING_PLACES}
                aria-valuenow={claimed}
                aria-valuetext={`${claimed} of ${FOUNDING_PLACES} taken`}
                className="relative overflow-clip rounded-full bg-canvas/15 block-1.5 inline-24 sm:inline-32"
            >
                <motion.span
                    aria-hidden="true"
                    className="absolute inset-0 origin-left rounded-full bg-highlight"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: filled }}
                    transition={{ duration: duration.slow, ease: ease.out }}
                />
            </div>
            <p className="body-sm text-canvas/85">
                {left > 0 ? (
                    <>
                        <span className="font-semibold text-canvas">
                            {left} of {FOUNDING_PLACES}
                        </span>{" "}
                        left · next is #{claimed + 1}
                    </>
                ) : (
                    <span className="font-semibold text-canvas">All places taken</span>
                )}
            </p>
        </div>
    );
}

export function LandingPricing() {
    const currency = useLandingCurrency();
    const [period, setPeriod] = useState<BillingPeriod>("monthly");
    const price = planPrice(currency.code, period);
    const monthly = planPrice(currency.code, "monthly");
    const saving = formatPlanPrice(price.standard - price.founding, price.currency);
    const monthlyStandard = formatPlanPrice(monthly.standard, price.currency);

    return (
        <section id="pricing" aria-labelledby="pricing-title" className="bg-surface py-14 md:py-24">
            <div className="mx-auto px-4 inline-full max-inline-7xl md:px-8">
                <SectionHeader
                    id="pricing-title"
                    eyebrow="Pricing"
                    align="center"
                    lead="One plan, everything in it."
                    accent={`Free for ${TRIAL_DAYS} days.`}
                    lede={`Use the whole product free for ${TRIAL_DAYS} days, with no card. The first ${FOUNDING_PLACES} brokers who subscribe keep the founding price for as long as they stay.`}
                />

                <Reveal className="mx-auto mbs-8 flex flex-col items-center gap-6 md:mbs-12">
                    <PeriodSwitch period={period} onChange={setPeriod} />

                    <div className="relative isolate overflow-clip rounded-card bg-brand-deep text-canvas shadow-xl inline-full">
                        {/* Soft light inside the card: lime behind the price, green far corner. */}
                        <span
                            aria-hidden="true"
                            className="absolute -inset-s-24 -inset-bs-24 -z-10 rounded-full bg-highlight/15 blur-3xl block-80 inline-80"
                        />
                        <span
                            aria-hidden="true"
                            className="absolute -inset-e-24 -inset-be-32 -z-10 rounded-full bg-brand/40 blur-3xl block-96 inline-96"
                        />

                        {/* Founding band. */}
                        <div className="flex flex-col gap-3 border-be border-canvas/10 bg-canvas/5 px-6 py-3 sm:px-8 md:flex-row md:items-center md:justify-between lg:px-10">
                            <div className="flex items-start gap-3">
                                <Sparkles
                                    aria-hidden="true"
                                    className="mbs-0.5 shrink-0 text-highlight block-4 inline-4"
                                />
                                <p className="body-sm text-canvas/85">
                                    <span className="font-semibold text-highlight">
                                        Founding {FOUNDING_PLACES}
                                    </span>
                                    <span aria-hidden="true"> · </span>
                                    <span className="sr-only">: </span>
                                    The first {FOUNDING_PLACES} brokers keep this price for as long
                                    as they stay subscribed.
                                </p>
                            </div>
                            <FoundingProgress />
                        </div>

                        <div className="grid md:grid-cols-5">
                            {/* Plan and price. */}
                            <div className="flex flex-col gap-6 p-6 sm:p-8 md:col-span-2 lg:p-10">
                                <div className="flex flex-col gap-1.5">
                                    <h3 className="h3 text-canvas">Broker</h3>
                                    <p className="body text-canvas/75">
                                        One broker, no limits on your own work.
                                    </p>
                                </div>

                                <div className="flex flex-col gap-3">
                                    <PriceLine price={price} period={period} />
                                    <p
                                        className="
                                          body-sm flex items-center gap-2 self-start rounded-control border
                                          border-highlight/25 bg-highlight/10 py-1.5 ps-2 pe-3 font-semibold
                                          text-highlight
                                        "
                                    >
                                        <TrendingDown
                                            aria-hidden="true"
                                            className="block-4 inline-4"
                                        />
                                        Save {saving} every {period === "yearly" ? "year" : "month"}
                                    </p>
                                    <p className="body-sm text-pretty text-canvas/65">
                                        {period === "yearly"
                                            ? `You pay for ${12 - YEARLY_FREE_MONTHS} months and get 12. `
                                            : ""}
                                        Locked while you stay subscribed. After the first{" "}
                                        {FOUNDING_PLACES}, it is {monthlyStandard} a month.
                                    </p>
                                </div>

                                <div className="mbs-auto flex flex-col gap-3">
                                    <ActionLink
                                        href={BROKER_SIGNUP_HREF}
                                        size="lg"
                                        variant="highlight"
                                        className="inline-full"
                                    >
                                        Start your {TRIAL_DAYS} days free
                                    </ActionLink>
                                    <p className="body-xs flex items-center justify-center gap-1.5 text-canvas/65">
                                        <ShieldCheck
                                            aria-hidden="true"
                                            className="text-highlight block-3.5 inline-3.5"
                                        />
                                        No card needed · Cancel any time
                                    </p>
                                </div>
                            </div>

                            {/* What is included, and how the trial runs. */}
                            <div
                                className="
                                  flex flex-col gap-8 border-bs border-canvas/10 p-6 sm:p-8 md:col-span-3
                                  md:border-s md:border-bs-0 lg:p-10
                                "
                            >
                                <div className="flex flex-col gap-4">
                                    <p className="eyebrow text-highlight">Everything is included</p>
                                    <RevealList
                                        tight
                                        className="grid gap-x-6 gap-y-3 sm:grid-cols-2"
                                    >
                                        {INCLUDED.map((item) => (
                                            <RevealItem
                                                key={item}
                                                className="body flex items-start gap-3 text-canvas"
                                            >
                                                <Pop
                                                    className="
                                                      mbs-0.5 grid shrink-0 place-items-center rounded-full
                                                      bg-highlight/15 text-highlight block-5 inline-5
                                                    "
                                                >
                                                    <Check
                                                        className="block-3 inline-3"
                                                        stroke={3}
                                                    />
                                                </Pop>
                                                {item}
                                            </RevealItem>
                                        ))}
                                    </RevealList>
                                </div>

                                <div className="flex flex-col gap-4">
                                    <p className="eyebrow text-canvas/60">
                                        How the {TRIAL_DAYS} days work
                                    </p>
                                    <RevealList as="ol" className="grid gap-3 sm:grid-cols-3">
                                        {TRIAL_STEPS.map(({ icon: Icon, when, what }) => (
                                            <RevealItem
                                                key={when}
                                                className="flex gap-3 rounded-inner border border-canvas/10 bg-canvas/5 p-3 sm:flex-col sm:gap-2"
                                            >
                                                <span
                                                    aria-hidden="true"
                                                    className="grid shrink-0 place-items-center rounded-inner bg-canvas/10 text-highlight block-8 inline-8"
                                                >
                                                    <Icon className="block-4 inline-4" />
                                                </span>
                                                <span className="flex flex-col gap-0.5">
                                                    <span className="body-sm font-semibold text-canvas">
                                                        {when}
                                                    </span>
                                                    <span className="body-sm text-pretty text-canvas/70">
                                                        {what}
                                                    </span>
                                                </span>
                                            </RevealItem>
                                        ))}
                                    </RevealList>
                                </div>
                            </div>
                        </div>

                        {/* Secure checkout and the ways to pay. */}
                        <div
                            className="
                              flex flex-col gap-5 border-bs border-canvas/10 bg-brand-ink/40 px-6 py-5 sm:px-8
                              lg:flex-row lg:items-center lg:justify-between lg:gap-8 lg:px-10
                            "
                        >
                            <div className="flex items-center gap-3">
                                <span
                                    aria-hidden="true"
                                    className="grid shrink-0 place-items-center rounded-inner bg-canvas/10 text-highlight block-10 inline-10"
                                >
                                    <LockKeyhole className="block-5 inline-5" />
                                </span>
                                <div className="flex flex-col gap-0.5">
                                    <p className="body font-semibold text-canvas">
                                        Pay safely, the way you like
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-x-4 gap-y-3 lg:shrink-0 lg:flex-nowrap">
                                <ul
                                    aria-label="Ways to pay"
                                    className="flex flex-wrap items-center gap-x-5 gap-y-3"
                                >
                                    {PAYMENT_LOGOS.map((logo) => (
                                        <li key={logo.label} className="flex items-center">
                                            <Image
                                                src={logo.src}
                                                alt={logo.label}
                                                width={logo.inline}
                                                height={logo.block}
                                                unoptimized
                                            />
                                        </li>
                                    ))}
                                </ul>
                                <p className="flex items-center gap-2 border-canvas/15 lg:border-s lg:ps-6">
                                    <span className="body-xs text-canvas/60">Powered by</span>
                                    <span className="flex items-center gap-1.5">
                                        <Image
                                            src="/payments/dark-razorpay.svg"
                                            alt=""
                                            width={15}
                                            height={15}
                                            unoptimized
                                        />
                                        <span className="body font-semibold text-canvas">
                                            Razorpay
                                        </span>
                                    </span>
                                </p>
                            </div>
                        </div>
                    </div>

                    <p className="body-sm text-center text-ink-muted">
                        Questions about plans? Email{" "}
                        <a
                            href={`mailto:${SUPPORT_EMAIL}`}
                            className="touch-target font-medium text-brand-text underline-offset-4 hover:underline"
                        >
                            {SUPPORT_EMAIL}
                        </a>
                        .
                    </p>
                </Reveal>
            </div>
        </section>
    );
}
