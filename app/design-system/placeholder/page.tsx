import type { Metadata } from "next";

import { PlaceholderThemePage } from "@/features/design-system/theme/placeholder-theme-page";

export const metadata: Metadata = {
    title: "Placeholder — Design system",
    robots: { index: false, follow: false },
};

export default function Page() {
    return <PlaceholderThemePage />;
}
