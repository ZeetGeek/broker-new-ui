"use client";

import { FacebookIcon, InstagramIcon, LinkedInIcon } from "@/components/shared/icons";

import { APP_NAME } from "@/config";

const linkStyle = {
    display: "inline-flex",
    alignItems: "center",
    minHeight: "44px",
    padding: "0 8px",
    color: "#EFEAE0",
    fontSize: "14px",
    textDecoration: "underline",
    textUnderlineOffset: "4px",
} as const;

// Terms and Privacy pages do not exist yet: "#" keeps the artifact's links in place until they do.
const LINKS = [
    { label: "Log in", href: "/login" },
    { label: "Terms", href: "#" },
    { label: "Privacy", href: "#" },
];

// Replace these placeholders with the product's official profile URLs at launch.
const SOCIAL_LINKS = [
    { label: "Instagram", icon: InstagramIcon },
    { label: "Facebook", icon: FacebookIcon },
    { label: "LinkedIn", icon: LinkedInIcon },
];

export function LandingFooter() {
    return (
        <footer
            className="lp"
            style={{
                background: "var(--gradient-brand)",
                color: "#EFEAE0",
                fontFamily: "var(--font-sans), 'DM Sans', system-ui, sans-serif",
                lineHeight: 1.55,
                fontSize: 16,
            }}
        >
            <div
                className="lp-c lp-foot"
                style={{
                    maxWidth: "1280px",
                    margin: "0 auto",
                    padding: "12px 32px",
                    boxSizing: "border-box",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: "24px",
                }}
            >
                <p style={{ margin: 0, fontSize: "14px", opacity: 0.9 }}>
                    © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
                </p>
                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: "8px 20px",
                    }}
                >
                    <nav
                        aria-label="Footer"
                        style={{ display: "flex", alignItems: "center", gap: "8px" }}
                    >
                        {LINKS.map((l) => (
                            <a key={l.label} href={l.href} style={linkStyle}>
                                {l.label}
                            </a>
                        ))}
                    </nav>
                    <nav
                        aria-label="Social media"
                        style={{ display: "flex", alignItems: "center" }}
                    >
                        {SOCIAL_LINKS.map(({ label, icon: Icon }) => (
                            <a
                                key={label}
                                href="#"
                                onClick={(event) => event.preventDefault()}
                                aria-label={`${label} (coming soon)`}
                                title={`${label} — coming soon`}
                                style={{
                                    display: "inline-flex",
                                    alignItems: "center",
                                    justifyContent: "center",
                                    width: "44px",
                                    height: "44px",
                                    color: "#EFEAE0",
                                }}
                            >
                                <Icon aria-hidden="true" width={20} height={20} />
                            </a>
                        ))}
                    </nav>
                </div>
            </div>
        </footer>
    );
}
