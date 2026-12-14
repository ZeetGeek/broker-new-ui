import { ImageResponse } from "next/og";

import { PUBLIC_PAGES, SOCIAL_IMAGE_SIZE } from "@/lib/seo/public-pages";

import { LogoMark } from "@/components/shared/logo";

import { APP_NAME } from "@/config";

export const dynamic = "force-static";

export function GET() {
    return new ImageResponse(
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                background: "linear-gradient(145deg, #0b1f17, #183829)",
                color: "#ffffff",
                padding: "72px",
                width: "100%",
                height: "100%",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 20,
                    color: "#c9f24d",
                    fontSize: 40,
                }}
            >
                <LogoMark size={64} decorative />
                {APP_NAME}
            </div>
            <div
                style={{
                    display: "flex",
                    marginTop: 44,
                    fontSize: 78,
                    lineHeight: 1.05,
                    maxWidth: 970,
                }}
            >
                {PUBLIC_PAGES.home.title}
            </div>
        </div>,
        SOCIAL_IMAGE_SIZE,
    );
}
