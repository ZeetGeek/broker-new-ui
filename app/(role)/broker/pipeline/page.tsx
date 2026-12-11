import { Suspense } from "react";
import type { Metadata } from "next";

import { PipelinePage } from "@/features/pipeline/pipeline-page";
import { PipelinePageSkeleton } from "@/features/pipeline/pipeline-skeleton";

export const metadata: Metadata = {
    title: "Pipeline",
    robots: { index: false, follow: false },
};

export default function Page() {
    return (
        <Suspense fallback={<PipelinePageSkeleton />}>
            <PipelinePage />
        </Suspense>
    );
}
