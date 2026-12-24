import { apiFetch } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";

import { API_URL } from "@/config";

export type PushDevice = { endpoint: string; p256dh: string; auth: string };

export const pushApi = {
    /** Key this browser subscribes with. Null while the server has push switched off. */
    async publicKey(): Promise<string | null> {
        if (isMockMode()) return null;
        const result = await apiFetch<{ publicKey: string | null }>("/notifications/push/key");
        return result.publicKey;
    },

    subscribe(device: PushDevice) {
        return apiFetch<void>("/notifications/push/subscribe", {
            method: "POST",
            body: JSON.stringify(device),
        });
    },

    /**
     * Plain fetch with the token passed in: it also runs during logout, after
     * the session is cleared, and must not trigger a token refresh.
     */
    async unsubscribe(endpoint: string, accessToken: string): Promise<void> {
        await fetch(`${API_URL}/notifications/push/unsubscribe`, {
            method: "POST",
            keepalive: true,
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ endpoint }),
        });
    },
};
