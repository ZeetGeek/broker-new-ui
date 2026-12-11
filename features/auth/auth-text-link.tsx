import type { ComponentProps } from "react";
import Link from "next/link";

import { cn } from "@/lib/utils";

/** Inline auth nav links — underline only, no focus box. */
export function AuthTextLink({
    className,
    ...props
}: Omit<ComponentProps<typeof Link>, "className"> & { className?: string }) {
    return (
        <Link
            className={cn(
                `
                  font-medium text-brand underline-offset-4 outline-none
                  hover:underline focus-visible:underline
                `,
                className,
            )}
            {...props}
        />
    );
}
