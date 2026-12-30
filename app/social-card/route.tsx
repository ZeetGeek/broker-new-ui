import { ImageResponse } from "next/og";

import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { SOCIAL_IMAGE_HEADLINE, SOCIAL_IMAGE_SIZE } from "@/lib/seo/public-pages";

import { LogoMark } from "@/components/shared/logo";

import { APP_NAME } from "@/config";
import { COLOR_GROUPS } from "@/features/design-system/theme/color-tokens";
import { DISPLAY_SCALE } from "@/features/design-system/theme/type-scale";

export const dynamic = "force-static";

// ImageResponse renders outside the page, without CSS variables or next/font.
const colors = Object.fromEntries(
    COLOR_GROUPS.flatMap(({ tokens }) => tokens.map(({ variable, hex }) => [variable, hex])),
);
const [headline, , wordmark] = DISPLAY_SCALE;

export async function GET() {
    const [photo, font] = await Promise.all([
        readFile(join(process.cwd(), "public/landing/residences-at-dusk.jpg"), "base64"),
        readFile(join(process.cwd(), "public/fonts/bricolage-grotesque-latin-700.woff")),
    ]);

    return new ImageResponse(
        <div
            style={{
                display: "flex",
                flexDirection: "column",
                backgroundImage: `url(data:image/jpeg;base64,${photo})`,
                backgroundSize: "cover",
                color: colors["--color-surface"],
                fontFamily: "Bricolage Grotesque",
                fontWeight: headline.weight,
                padding: "112px 72px",
                width: "100%",
                height: "100%",
            }}
        >
            <div
                style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 16,
                    fontSize: wordmark.desktopPx,
                    letterSpacing: wordmark.tracking,
                }}
            >
                <div style={{ display: "flex", color: colors["--color-highlight"] }}>
                    <LogoMark size={64} decorative />
                </div>
                {APP_NAME}
            </div>
            <div
                style={{
                    display: "flex",
                    flexDirection: "column",
                    marginTop: 56,
                    fontSize: headline.desktopPx,
                    lineHeight: Number(headline.leading),
                    letterSpacing: headline.tracking,
                }}
            >
                {SOCIAL_IMAGE_HEADLINE.map((line) => (
                    <span key={line}>{line}</span>
                ))}
            </div>
        </div>,
        {
            ...SOCIAL_IMAGE_SIZE,
            fonts: [{ name: "Bricolage Grotesque", data: font, weight: 700 }],
        },
    );
}
