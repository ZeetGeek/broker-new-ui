export type PushStatus =
    /** Not worked out yet. */
    | "checking"
    /** This browser has no push, or the server has it switched off. */
    | "unavailable"
    /** iPhone and iPad only allow push for an app on the home screen. */
    | "needs-install"
    /** The person said no; only browser settings can undo it. */
    | "blocked"
    | "off"
    | "on";

export type PushEnvironment = {
    hasPushApis: boolean;
    isIos: boolean;
    isStandalone: boolean;
    permission: NotificationPermission | null;
    isSubscribed: boolean;
};

export function resolvePushStatus(env: PushEnvironment): PushStatus {
    if (env.isIos && !env.isStandalone) return "needs-install";
    if (!env.hasPushApis) return "unavailable";
    if (env.permission === "denied") return "blocked";
    return env.permission === "granted" && env.isSubscribed ? "on" : "off";
}

/** The server's base64url key as the bytes `pushManager.subscribe` needs (Safari rejects text). */
export function decodePushKey(key: string): Uint8Array<ArrayBuffer> {
    const base64 = key.replace(/-/g, "+").replace(/_/g, "/");
    const raw = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
    const bytes = new Uint8Array(raw.length);
    for (let index = 0; index < raw.length; index++) bytes[index] = raw.charCodeAt(index);
    return bytes;
}

export function isSamePushKey(current: ArrayBuffer | null, next: Uint8Array): boolean {
    // Some browsers don't expose the key; assume it still matches.
    if (!current) return true;
    const bytes = new Uint8Array(current);
    return bytes.length === next.length && bytes.every((byte, index) => byte === next[index]);
}
