import type { Metadata, Viewport } from "next";

import { fontVariables } from "@/lib/fonts";
import { PWA_THEME_COLOR } from "@/lib/pwa/config";
import { NO_INDEX_ROBOTS } from "@/lib/seo/policy";
import { SITE_LANGUAGE } from "@/lib/seo/public-pages";
import { TEST_LAB_AVAILABLE } from "@/lib/testing/test-lab";
import { cn } from "@/lib/utils";

import { TestLab } from "@/components/dev-tools/test-lab";
import { DisabledHint } from "@/components/shared/disabled-hint";
import { GoogleTagManager } from "@/components/shared/google-tag-manager";
import { KeyboardInset } from "@/components/shared/keyboard-inset";
import { ThemeProvider } from "@/components/theme-provider";

import { APP_NAME, GTM_ID } from "@/config/index";
import { PwaInstallPrompt } from "@/features/pwa/pwa-install-prompt";
import { ServiceWorkerRegister } from "@/features/pwa/service-worker-register";
import { ProgressProvider } from "@/providers/progress-provider";
import { QueryProvider } from "@/providers/query-provider";
import { StoreProvider } from "@/providers/store-provider";

import "./globals.css";
import "./common.scss";

export const metadata: Metadata = {
    title: { default: APP_NAME, template: `%s · ${APP_NAME}` },
    robots: NO_INDEX_ROBOTS,
    applicationName: APP_NAME,
    // iOS reads these instead of the manifest: launch full screen from the
    // home screen with a light status bar over the cream header.
    appleWebApp: {
        capable: true,
        title: APP_NAME,
        statusBarStyle: "default",
    },
    verification: {
        other: {
            "msvalidate.01": process.env.BEING_WEBMASTER_GOOGLE || "",
        },
    },
    formatDetection: { telephone: false },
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

export const viewport: Viewport = {
    width: "device-width",
    initialScale: 1,
    // Lets the installed app draw under the notch; layouts pad with env(safe-area-inset-*).
    viewportFit: "cover",
    themeColor: PWA_THEME_COLOR,
};

export default function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html
            lang={SITE_LANGUAGE}
            // Page changes still jump straight to the top, even where CSS scrolls smoothly.
            data-scroll-behavior="smooth"
            className={cn("light font-sans antialiased", fontVariables)}
            style={{ colorScheme: "light" }}
        >
            <head>{GTM_ID && <GoogleTagManager id={GTM_ID} />}</head>
            <body>
                <StoreProvider>
                    <QueryProvider>
                        <ThemeProvider>
                            <ProgressProvider>
                                {children}
                                <DisabledHint />
                                <KeyboardInset />
                                <PwaInstallPrompt />
                                <ServiceWorkerRegister />
                                {TEST_LAB_AVAILABLE && <TestLab />}
                            </ProgressProvider>
                        </ThemeProvider>
                    </QueryProvider>
                </StoreProvider>
            </body>
        </html>
    );
}
