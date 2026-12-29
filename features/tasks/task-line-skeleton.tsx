import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { Skeleton } from "@/components/shared/skeleton";

import styles from "./planner.module.css";

/** Holds the place of a task being saved; same row box as `TaskLine`. */
export function TaskLineSkeleton({ showDate = false }: { showDate?: boolean }) {
    return (
        <li className={styles.historyLine}>
            <div className={styles.taskLine} role="status">
                <Skeleton className="shrink-0 rounded-full block-4 inline-4 max-md:mx-2" />
                <span className="sr-only">Adding your task</span>
                <div aria-hidden className={styles.lineTitle}>
                    <span>
                        <span className="flex items-center gap-3">
                            <Skeleton className="flex-1 block-3 min-inline-0" />
                            <span className="inline-flex items-center">
                                {/* Keeps the row one text line tall, like the saved title. */}
                                {"\u200b"}
                                <LoadingSpinner size="sm" />
                            </span>
                        </span>
                    </span>
                    {showDate && (
                        <small className={styles.listTaskDate}>
                            <Skeleton className="block-2 inline-20" />
                            {"\u00a0"}
                        </small>
                    )}
                </div>
            </div>
        </li>
    );
}
