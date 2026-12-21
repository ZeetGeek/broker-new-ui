"use client";

import { useEffect, useRef, useState } from "react";

import { Bell, ChevronLeft, ChevronRight, Home, Pause, Play } from "@/components/shared/icons";
import { UserAvatar } from "@/components/shared/user-avatar";

import { APP_NAME } from "@/config/index";

import { TOUR_STEPS } from "./tour-data";
import { DESKTOP_SCENES } from "./tour-scenes";
import { MOBILE_SCENES } from "./tour-scenes-mobile";

const COUNT = TOUR_STEPS.length;
const pad = (n: number) => String(n).padStart(2, "0");

/**
 * The workspace section: a drawn app window that walks through the product, one
 * short step at a time. Steps advance on their own (the active step's progress bar
 * ends the timer, see .lp-trprog), pause on hover, and stop with the pause button.
 * Desktop and phone share the step state and the drawn pieces; CSS picks which shows.
 */
export function LandingTour() {
    const [step, setStep] = useState(0);
    const [paused, setPaused] = useState(false);
    const [hover, setHover] = useState(false);
    const chipsRef = useRef<HTMLDivElement>(null);

    const go = (i: number) => setStep((i + COUNT) % COUNT);
    const s = TOUR_STEPS[step];

    // Keep the active chip in view on the phone as the tour moves by itself.
    useEffect(() => {
        const row = chipsRef.current;
        const chip = row?.querySelector<HTMLElement>('[aria-current="true"]');
        if (row && chip) row.scrollTo({ left: Math.max(0, chip.offsetLeft - 20) });
    }, [step]);

    const progress = (i: number) =>
        i === step ? <span className="lp-trprog" onAnimationEnd={() => go(i + 1)} /> : null;

    const points = (
        <ol className="lp-trpts">
            {s.points.map((p, i) => (
                <li key={p}>
                    <span className="lp-trpn">{i + 1}</span>
                    {p}
                </li>
            ))}
        </ol>
    );
    const kicker = (
        <p className="lp-treb">
            Step {pad(step + 1)} of {pad(COUNT)}
        </p>
    );
    const pauseLabel = paused ? "Play the tour" : "Pause the tour";

    return (
        <section
            id="workspace"
            className="lp-sec lp-tr"
            data-halt={paused || hover}
            aria-labelledby="tour-title"
        >
            <div className="lp-px lp-trglow" aria-hidden="true" />
            <div className="lp-c lp-cg lp-trin">
                <div className="lp-trhead lp-rv">
                    <p className="lp-treb">Your workspace</p>
                    <h2 id="tour-title" className="lp-h2 lp-trh2">
                        From first listing. <b>To closed deal.</b>
                    </h2>
                    <p className="lp-trlede">
                        <span className="lp-trdonly">
                            Seven parts, one window. Click the menu to move through the app the way
                            you would in your day.
                        </span>
                        <span className="lp-tronly-m">
                            Seven parts of the app. Tap a step to see it.
                        </span>
                    </p>
                </div>

                {/* Desktop and tablet */}
                <div
                    className="lp-trd lp-rv2"
                    onMouseEnter={() => setHover(true)}
                    onMouseLeave={() => setHover(false)}
                >
                    <div className="lp-trrow">
                        <div className="lp-trwinwrap">
                            <div className="lp-trwin">
                                <div className="lp-trbar">
                                    <span className="lp-trlogo">
                                        <Home size={26} strokeWidth={2} aria-hidden="true" />
                                        {APP_NAME}
                                    </span>
                                    <div className="lp-trnav" role="group" aria-label="Tour steps">
                                        {TOUR_STEPS.map((t, i) => (
                                            <button
                                                key={t.name}
                                                type="button"
                                                className="lp-trtab"
                                                aria-current={i === step}
                                                onClick={() => go(i)}
                                            >
                                                {t.name}
                                                {progress(i)}
                                            </button>
                                        ))}
                                    </div>
                                    <span className="lp-trtools" aria-hidden="true">
                                        <span className="lp-trbell">
                                            <Bell size={16} strokeWidth={2} />
                                        </span>
                                        <UserAvatar name="Arjun B." size="xs" />
                                    </span>
                                </div>
                                <div className="lp-trpg">
                                    <h3 className="lp-trpgh">
                                        {s.pageTitle} <span>{s.pageSub}</span>
                                    </h3>
                                </div>
                                <div className="lp-trstage" aria-hidden="true">
                                    {DESKTOP_SCENES.map((Scene, i) => (
                                        <div
                                            key={TOUR_STEPS[i].name}
                                            className="lp-trsc"
                                            data-on={i === step}
                                        >
                                            <Scene />
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                        <div className="lp-trtx">
                            {kicker}
                            <h3 className="lp-trtt">{s.title}</h3>
                            <p className="lp-trdesc">{s.desc}</p>
                            {points}
                            <div className="lp-trctl">
                                <button
                                    type="button"
                                    className="lp-trrnd"
                                    aria-label="Previous step"
                                    onClick={() => go(step - 1)}
                                >
                                    <ChevronLeft size={20} strokeWidth={2.2} />
                                </button>
                                <button
                                    type="button"
                                    className="lp-trrnd"
                                    aria-label="Next step"
                                    onClick={() => go(step + 1)}
                                >
                                    <ChevronRight size={20} strokeWidth={2.2} />
                                </button>
                                <button
                                    type="button"
                                    className="lp-trrnd"
                                    aria-label={pauseLabel}
                                    aria-pressed={paused}
                                    onClick={() => setPaused((p) => !p)}
                                >
                                    {paused ? (
                                        <Play size={18} fill="currentColor" />
                                    ) : (
                                        <Pause size={18} fill="currentColor" />
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                    <p className="lp-trnote">
                        Simplified illustrations of the app. Names and figures are sample data.
                    </p>
                </div>

                {/* Phone */}
                <div className="lp-trm lp-rv2">
                    <div ref={chipsRef} className="lp-trchips" role="group" aria-label="Tour steps">
                        {TOUR_STEPS.map((t, i) => (
                            <button
                                key={t.name}
                                type="button"
                                className="lp-trchip"
                                aria-current={i === step}
                                onClick={() => go(i)}
                            >
                                <b>{pad(i + 1)}</b>
                                {t.name}
                                {progress(i)}
                            </button>
                        ))}
                    </div>
                    <div className="lp-trphone">
                        <div className="lp-trbar">
                            <span className="lp-trlogo">
                                <Home size={24} strokeWidth={2} aria-hidden="true" />
                                {APP_NAME}
                            </span>
                            <span aria-hidden="true">
                                <UserAvatar name="Arjun B." size="xs" />
                            </span>
                        </div>
                        <div className="lp-trpg">
                            <h3 className="lp-trpgh">
                                {s.pageTitle} <span>{s.pageSubShort}</span>
                            </h3>
                        </div>
                        <div aria-hidden="true">
                            {MOBILE_SCENES.map((Scene, i) => (
                                <div
                                    key={TOUR_STEPS[i].name}
                                    className="lp-trms"
                                    data-on={i === step}
                                >
                                    <Scene />
                                </div>
                            ))}
                        </div>
                    </div>
                    <div className="lp-trmtx">
                        {kicker}
                        <h3 className="lp-trtt">{s.title}</h3>
                        <p className="lp-trdesc">{s.desc}</p>
                        {points}
                        <div className="lp-trmctl">
                            <button
                                type="button"
                                className="lp-trpill"
                                onClick={() => go(step - 1)}
                            >
                                Back
                            </button>
                            <button
                                type="button"
                                className="lp-trpill lp-trpill-lime"
                                onClick={() => go(step + 1)}
                            >
                                Next
                            </button>
                            <button
                                type="button"
                                className="lp-trrnd"
                                aria-label={pauseLabel}
                                aria-pressed={paused}
                                onClick={() => setPaused((p) => !p)}
                            >
                                {paused ? (
                                    <Play size={18} fill="currentColor" />
                                ) : (
                                    <Pause size={18} fill="currentColor" />
                                )}
                            </button>
                        </div>
                    </div>
                    <p className="lp-trnote">
                        Simplified illustrations of the app. Names and figures are sample data.
                    </p>
                </div>
            </div>
        </section>
    );
}
