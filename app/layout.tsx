import type { Metadata } from "next";

import { fontVariables } from "@/lib/fonts";
import { NO_INDEX_ROBOTS } from "@/lib/seo/policy";
import { SITE_LANGUAGE } from "@/lib/seo/public-pages";
import { TEST_LAB_AVAILABLE } from "@/lib/testing/test-lab";
import { cn } from "@/lib/utils";

import { TestLab } from "@/components/dev-tools/test-lab";
import { DisabledHint } from "@/components/shared/disabled-hint";
import { ThemeProvider } from "@/components/theme-provider";

import { APP_NAME } from "@/config/index";
import { ProgressProvider } from "@/providers/progress-provider";
import { QueryProvider } from "@/providers/query-provider";
import { StoreProvider } from "@/providers/store-provider";

import "./globals.css";
import "./common.scss";

export const metadata: Metadata = {
    title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
    robots: NO_INDEX_ROBOTS,
    // Two theme-matched marks: the browser's (not the app's) colour scheme
    // decides which field is readable in its tab strip.
    icons: {
        icon: [
            {
                url: "/logo/favicon-on-light.svg",
                type: "image/svg+xml",
                media: "(prefers-color-scheme: light)",
            },
            {
                url: "/logo/favicon-on-dark.svg",
                type: "image/svg+xml",
                media: "(prefers-color-scheme: dark)",
            },
        ],
        apple: [
            {
                url: "/logo/ogently-apple-touch.png",
                sizes: "180x180",
                type: "image/png",
            },
        ],
    },
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang={SITE_LANGUAGE}
            className={cn("light font-sans antialiased", fontVariables)}
            style={{ colorScheme: "light" }}
        >
            <body>
                <StoreProvider>
                    <QueryProvider>
                        <ThemeProvider>
                            <ProgressProvider>
                                {children}
                                <DisabledHint />
                                {TEST_LAB_AVAILABLE && <TestLab />}
                            </ProgressProvider>
                        </ThemeProvider>
                    </QueryProvider>
                </StoreProvider>
            </body>
        </html>
    );
}
