import { cn } from "@/lib/utils";

import { DrawerLoading } from "@/components/shared/drawer-skeleton";
import { Skeleton } from "@/components/shared/skeleton";

import styles from "./contacts-responsive.module.css";

export const CONTACT_FORM_DRAWER_CLASS = `${styles.drawer}
    contacts-form-drawer inset-s-auto! inset-e-0! inset-bs-0! translate-0!
    rounded-none! block-dvh! inline-dvw! max-block-dvh! max-inline-dvw!
    sm:inline-[min(var(--drawer-width),100vw)]!
    sm:max-inline-[var(--drawer-width)]!
`;

function FieldSkeleton() {
    return (
        <div className="flex flex-col gap-2 min-inline-0">
            <Skeleton className="block-4 inline-24 max-inline-full" />
            <Skeleton className="border-2 border-border-warm block-control-lg inline-full" />
        </div>
    );
}

export function ContactFormSkeleton({
    variant = "buyer",
    bothBudgets = false,
}: {
    variant?: "buyer" | "owner";
    bothBudgets?: boolean;
}) {
    return (
        <DrawerLoading label={variant === "buyer" ? "Loading client form" : "Loading owner form"}>
            <div className="flex flex-col divide-y divide-border-warm [&>*+*]:pbs-6 [&>*:not(:last-child)]:pbe-6">
                {(variant === "buyer" ? [2, 1, 4, bothBudgets ? 4 : 2, 3] : [2, 1, 4, 4]).map(
                    (fields, section) => (
                        <div key={section}>
                            <div className="flex items-center justify-between gap-4">
                                <Skeleton className="block-6 inline-52 max-inline-full" />
                                <Skeleton className="shrink-0 block-5 inline-5" />
                            </div>
                            <Skeleton className="mbs-1.5 block-6 inline-80 max-inline-full" />
                            <div className="flex flex-col gap-4 pbs-5">
                                {section === 2 ? (
                                    <>
                                        <div className="grid grid-cols-1 gap-4 @min-[28rem]/contact-drawer:grid-cols-2">
                                            <FieldSkeleton />
                                            <FieldSkeleton />
                                            <FieldSkeleton />
                                        </div>
                                        <Skeleton className="block-5 inline-32" />
                                        <FieldSkeleton />
                                    </>
                                ) : (
                                    <div
                                        className={cn(
                                            "grid gap-4",
                                            fields > 1 && "@min-[28rem]/contact-drawer:grid-cols-2",
                                        )}
                                    >
                                        {Array.from({ length: fields }, (_, index) => (
                                            <FieldSkeleton key={index} />
                                        ))}
                                    </div>
                                )}
                                {section === 0 ? (
                                    <div className="grid grid-cols-1 gap-4 @min-[28rem]/contact-drawer:grid-cols-2">
                                        <div />
                                        <Skeleton className="block-5 inline-44 max-inline-full" />
                                    </div>
                                ) : null}
                            </div>
                        </div>
                    ),
                )}
            </div>
        </DrawerLoading>
    );
}
