"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

import { profileApi, type UserProfile } from "@/lib/api/profile";
import { formatDateShort, formatTimeIn, isSameCalendarDay } from "@/lib/format/date";

import toast from "@/components/shared/app-toast";

import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { logout } from "@/store/slices/auth-slice";
import { resetDashboard, setProfile } from "@/store/slices/dashboard-slice";

/**
 * Only an independent broker can delete their account from the app. Team
 * accounts hold other people's work, so the backend refuses them too.
 */
export function canDeleteAccount(profile: UserProfile | null | undefined): boolean {
    if (!profile || profile.role !== "broker") return false;
    if ((profile.accountType ?? "individual") !== "individual") return false;
    return !profile.organization;
}

/** Mid-sentence deletion time: `today at 4:30 PM`, `tomorrow at 9:05 AM`, `on 26 Aug at 9:05 AM`. */
export function formatDeletionWhen(at: Date, now: Date): string {
    const time = formatTimeIn(at);
    if (isSameCalendarDay(at, now)) return `today at ${time}`;
    if (isSameCalendarDay(at, new Date(now.getTime() + 24 * 60 * 60 * 1000))) {
        return `tomorrow at ${time}`;
    }
    return `on ${formatDateShort(at)} at ${time}`;
}

function errorText(error: unknown, fallback: string): string {
    return error instanceof Error && error.message ? error.message : fallback;
}

/**
 * Account deletion, read from and written to the shared profile in the store
 * so the profile page and the portal banner always agree.
 */
export function useAccountDeletion() {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const profile = useAppSelector((state) => state.dashboard.profile);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const scheduledAt = profile?.deletionScheduledAt ? new Date(profile.deletionScheduledAt) : null;

    /** Schedules deletion, then signs out: every session already ended server-side. */
    const requestDeletion = useCallback(async (): Promise<boolean> => {
        if (busy) return false;
        setBusy(true);
        setError(null);
        try {
            await profileApi.requestAccountDeletion();
        } catch (err) {
            setError(
                errorText(err, "Couldn't delete your account. Check your internet and try again."),
            );
            setBusy(false);
            return false;
        }
        await dispatch(logout()).catch(() => undefined);
        dispatch(resetDashboard());
        toast.message("account-deletion-scheduled");
        router.replace("/login");
        return true;
    }, [busy, dispatch, router]);

    const keepAccount = useCallback(async (): Promise<boolean> => {
        if (busy) return false;
        setBusy(true);
        setError(null);
        try {
            await profileApi.cancelAccountDeletion();
            if (profile) dispatch(setProfile({ ...profile, deletionScheduledAt: null }));
            toast.message("account-kept");
            return true;
        } catch (err) {
            setError(
                errorText(err, "Couldn't keep your account. Check your internet and try again."),
            );
            return false;
        } finally {
            setBusy(false);
        }
    }, [busy, dispatch, profile]);

    return { profile, scheduledAt, busy, error, setError, requestDeletion, keepAccount };
}
