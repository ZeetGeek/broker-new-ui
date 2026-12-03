"use client";

import { useEffect } from "react";

import { useQueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api/client";
import { myListingsApi } from "@/lib/api/my-listings";
import { PREF_KEYS } from "@/lib/prefs/keys";
import { readPrefJson, removePref } from "@/lib/prefs/storage";
import { isPinnedPropertyIds } from "@/lib/properties/pinned-properties";

const NO_PINS: string[] = [];

async function listingIsGone(id: string): Promise<boolean> {
    try {
        return (await myListingsApi.get(id)) === null;
    } catch {
        return false;
    }
}

/**
 * Pins used to live in this browser only. Send any left here to the server
 * once, then forget the local copy, so a broker keeps their pins after the
 * switch and sees the same pins on every device.
 */
export function useMoveDevicePinsToServer(userId: string | undefined) {
    const queryClient = useQueryClient();

    useEffect(() => {
        if (!userId) return;
        const key = `${PREF_KEYS.broker.myListings.pinnedProperties}:${userId}`;
        const ids = readPrefJson(key, NO_PINS, isPinnedPropertyIds);
        if (ids.length === 0) return;
        let cancelled = false;

        void (async () => {
            for (const id of new Set(ids)) {
                if (cancelled) return;
                try {
                    await myListingsApi.setPinned(id, true);
                } catch (error) {
                    if (!(error instanceof ApiError && error.status === 404)) return;
                    // Skip only a listing that is really gone. A 404 can also
                    // mean an older API without the pin route; keep the local
                    // pins then and try again on a later visit.
                    if (!(await listingIsGone(id))) return;
                }
            }
            removePref(key);
            await queryClient.invalidateQueries({ queryKey: ["my-listings"] });
        })();

        return () => {
            cancelled = true;
        };
    }, [userId, queryClient]);
}
