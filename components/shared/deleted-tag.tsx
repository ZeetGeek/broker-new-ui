import { cn } from "@/lib/utils";

import { Badge } from "@/components/ui/badge";

/** Marks a client or owner the broker has deleted. They can still be restored. */
export function DeletedTag({ className }: { className?: string }) {
    return (
        <Badge color="stone" className={cn("shrink-0 self-start", className)}>
            Deleted
        </Badge>
    );
}
