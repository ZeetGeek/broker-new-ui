/** Push notifications for this browser or installed app. Call only in the browser. */

import { pushApi } from "@/lib/api/push";
import { isIosDevice, isStandaloneDisplay } from "@/lib/pwa/platform";
import { registerServiceWorker, SW_ENABLED } from "@/lib/pwa/service-worker";

import { decodePushKey, isSamePushKey, type PushStatus, resolvePushStatus } from "./support";

/** Set when the person turns push off here, so signing in doesn't turn it back on. */
const OPT_OUT_KEY = "ogently.push.off";
const READY_TIMEOUT_MS = 10_000;

let status: PushStatus = "checking";
let publicKey: string | null = null;
const listeners = new Set<() => void>();

function setStatus(next: PushStatus) {
    if (status === next) return;
    status = next;
    listeners.forEach((listener) => listener());
}

export const getPushStatus = () => status;

export function subscribeToPushStatus(listener: () => void): () => void {
    listeners.add(listener);
    return () => listeners.delete(listener);
}

function hasPushApis(): boolean {
    return (
        SW_ENABLED &&
        "serviceWorker" in navigator &&
        "PushManager" in window &&
        "Notification" in window
    );
}

function readOptOut(): boolean {
    try {
        return window.localStorage.getItem(OPT_OUT_KEY) === "1";
    } catch {
        return false;
    }
}

function writeOptOut(off: boolean) {
    try {
        if (off) window.localStorage.setItem(OPT_OUT_KEY, "1");
        else window.localStorage.removeItem(OPT_OUT_KEY);
    } catch {
        // Private mode: the choice lasts until the next sign-in. Acceptable.
    }
}

async function currentSubscription(): Promise<PushSubscription | null> {
    if (!hasPushApis()) return null;
    const registration = await navigator.serviceWorker.getRegistration("/");
    return (await registration?.pushManager.getSubscription()) ?? null;
}

async function readyRegistration(): Promise<ServiceWorkerRegistration> {
    await registerServiceWorker();
    // `ready` never settles if the worker fails to install.
    return Promise.race([
        navigator.serviceWorker.ready,
        new Promise<never>((_, reject) => {
            window.setTimeout(
                () => reject(new Error("Service worker not ready")),
                READY_TIMEOUT_MS,
            );
        }),
    ]);
}

/** Subscribes this device, or refreshes it, and tells the server who it belongs to. */
async function connectDevice(key: string): Promise<void> {
    const registration = await readyRegistration();
    const applicationServerKey = decodePushKey(key);
    let subscription = await registration.pushManager.getSubscription();
    if (
        subscription &&
        !isSamePushKey(subscription.options.applicationServerKey, applicationServerKey)
    ) {
        await subscription.unsubscribe();
        subscription = null;
    }
    subscription ??= await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
    });
    const { p256dh = "", auth = "" } = subscription.toJSON().keys ?? {};
    await pushApi.subscribe({ endpoint: subscription.endpoint, p256dh, auth });
}

/**
 * Runs after sign-in. Never asks for permission: Safari and Firefox ignore or
 * block a request that doesn't come from a tap.
 */
export async function syncPushDevice(): Promise<void> {
    try {
        publicKey = await pushApi.publicKey();
        if (!publicKey) {
            setStatus("unavailable");
            return;
        }
        const permission = "Notification" in window ? Notification.permission : null;
        const canConnect = hasPushApis() && permission === "granted" && !readOptOut();
        if (canConnect) await connectDevice(publicKey);
        setStatus(
            resolvePushStatus({
                hasPushApis: hasPushApis(),
                isIos: isIosDevice(),
                isStandalone: isStandaloneDisplay(),
                permission,
                isSubscribed: canConnect,
            }),
        );
    } catch {
        // Offline or the server refused: offer the button again if push can work here.
        setStatus(publicKey && hasPushApis() ? "off" : "unavailable");
    }
}

/** Call straight from a click handler: the permission prompt needs the tap. */
export async function enablePush(): Promise<PushStatus> {
    const permission = await Notification.requestPermission();
    if (permission !== "granted") {
        setStatus(permission === "denied" ? "blocked" : "off");
        return status;
    }
    publicKey ??= await pushApi.publicKey();
    if (!publicKey) {
        setStatus("unavailable");
        return status;
    }
    await connectDevice(publicKey);
    writeOptOut(false);
    setStatus("on");
    return status;
}

export async function disablePush(accessToken: string): Promise<void> {
    writeOptOut(true);
    await releasePushDevice(accessToken);
    setStatus("off");
}

/** Stops push on this device; used on sign-out so the next person sees nothing. */
export async function releasePushDevice(accessToken: string | null): Promise<void> {
    const subscription = await currentSubscription();
    if (!subscription) return;
    const { endpoint } = subscription;
    // Unsubscribing alone stops delivery; the server call only tidies up.
    await subscription.unsubscribe();
    if (accessToken) await pushApi.unsubscribe(endpoint, accessToken).catch(() => undefined);
}
