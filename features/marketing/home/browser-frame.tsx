import { cn } from "@/lib/utils";

import {
    BrowserDownloadsIcon,
    BrowserSidebarIcon,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Copy,
    IosShareIcon,
    Lock,
    Plus,
    RotateCw,
} from "@/components/shared/icons";

import { APP_NAME } from "@/config";

type BrowserFrameProps = {
    children: React.ReactNode;
    className?: string;
};

const TOOL_ICON = "text-ink-muted block-4 inline-4";

/**
 * A Safari-style browser window around a product screenshot. Decorative chrome
 * only: nothing in the toolbar is interactive. The address bar shows the
 * product name, not a domain, because the production domain is not decided.
 * On phones the toolbar drops to the window dots and the address bar.
 */
export function BrowserFrame({ children, className }: BrowserFrameProps) {
    return (
        <div
            className={cn(
                "overflow-clip rounded-t-inner border border-be-0 border-canvas/40 bg-surface shadow-xl sm:rounded-t-card",
                className,
            )}
        >
            <div
                aria-hidden="true"
                className="flex items-center gap-3 border-be border-border-warm bg-surface px-3 py-2 sm:px-4 sm:py-2.5"
            >
                <div className="flex flex-1 items-center gap-4">
                    <span className="flex gap-1.5 sm:gap-2">
                        {[0, 1, 2].map((dot) => (
                            <span
                                key={dot}
                                className="rounded-full bg-ink/15 block-2.5 inline-2.5 sm:block-3 sm:inline-3"
                            />
                        ))}
                    </span>
                    <span className="hidden items-center gap-1 rounded-inner px-1.5 py-1 md:flex">
                        <BrowserSidebarIcon className={TOOL_ICON} />
                        <ChevronDown className="text-ink-muted block-3 inline-3" />
                    </span>
                    <span className="hidden items-center gap-3 md:flex">
                        <ChevronLeft className={TOOL_ICON} />
                        <ChevronRight className="text-ink-subtle block-4 inline-4" />
                    </span>
                </div>

                <div
                    className="
                      flex items-center gap-2 rounded-inner bg-canvas px-3 block-7 inline-full max-inline-44
                      sm:max-inline-xs md:max-inline-md
                    "
                >
                    <Lock className="shrink-0 text-ink-muted block-3 inline-3" />
                    <span className="body-xs flex-1 truncate text-center font-medium text-ink">
                        {APP_NAME}
                    </span>
                    <RotateCw className="hidden shrink-0 text-ink-muted block-3.5 inline-3.5 sm:block" />
                </div>

                <div className="flex flex-1 items-center justify-end gap-4">
                    <span className="hidden items-center gap-4 md:flex">
                        <BrowserDownloadsIcon className={TOOL_ICON} />
                        <IosShareIcon className={TOOL_ICON} />
                        <Plus className={TOOL_ICON} />
                        <Copy className={TOOL_ICON} />
                    </span>
                </div>
            </div>

            {children}
        </div>
    );
}
