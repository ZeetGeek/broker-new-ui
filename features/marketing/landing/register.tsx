/* eslint-disable @next/next/no-img-element */

import Link from "next/link";

import { UserPlus } from "@/components/shared/icons";
import { buttonVariants } from "@/components/ui/button";

export function LandingRegister() {
    return (
        <>
            <section
                className="lp-sec"
                id="register"
                style={{
                    position: "relative",
                    overflow: "clip",
                    background: "var(--color-brand-deep)",
                    color: "#EFEAE0",
                    padding: "96px 0",
                }}
            >
                <img
                    src="/properties/1.jpg"
                    alt=""
                    style={{
                        position: "absolute",
                        inset: "0",
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                    }}
                    loading="lazy"
                    decoding="async"
                />
                <div
                    aria-hidden="true"
                    style={{
                        position: "absolute",
                        inset: "0",
                        background:
                            "linear-gradient(to bottom,rgba(11,31,23,.62),rgba(11,31,23,.82))",
                    }}
                ></div>
                <div
                    className="lp-rv lp-c"
                    style={{
                        position: "relative",
                        maxWidth: "1280px",
                        margin: "0 auto",
                        padding: "0 32px",
                        boxSizing: "border-box",
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: "24px",
                        textAlign: "center",
                    }}
                >
                    <h2
                        className="lp-h2"
                        style={{
                            margin: "0",
                            maxWidth: "820px",
                            fontFamily:
                                "var(--font-heading), 'Bricolage Grotesque', 'DM Sans', system-ui, sans-serif",
                            fontSize: "44px",
                            lineHeight: "1.08",
                            letterSpacing: "-.02em",
                            fontWeight: "700",
                            textShadow: "0 2px 24px #0B1F17",
                        }}
                    >
                        <span style={{ color: "#EFEAE0" }}>Your listings, clients and visits.</span>{" "}
                        <span style={{ color: "#C9F24D" }}>One account.</span>
                    </h2>
                    <p
                        style={{
                            margin: "0",
                            maxWidth: "480px",
                            fontSize: "16px",
                            color: "rgba(239,234,224,.85)",
                        }}
                    >
                        Create your broker account and add your first listing.
                    </p>
                    <span style={{ position: "relative", display: "inline-flex" }}>
                        <Link
                            href="/register?portal=broker"
                            className={buttonVariants({ size: "lg", variant: "highlight" })}
                        >
                            <UserPlus aria-hidden="true" data-icon="inline-start" />
                            Create broker account
                        </Link>
                    </span>
                </div>
            </section>
        </>
    );
}
