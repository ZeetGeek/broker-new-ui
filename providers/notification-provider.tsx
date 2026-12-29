"use client";

import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from "react";

import { isMockMode } from "@/lib/api/mock-mode";
import { type NotificationItem, notificationsApi } from "@/lib/api/notifications";
import { type RepresentationRespondStatus, representativeApi } from "@/lib/api/representative";
import { showBrowserNotification } from "@/lib/browser-notification";
import { isLaunchEventVisible } from "@/lib/notifications/launch-policy";
import { getPushStatus, syncPushDevice } from "@/lib/push/device";
import { disconnectNotificationSocket, getNotificationSocket } from "@/lib/socket/notifications";

import { FEATURE_PLATFORM_OWNER } from "@/config";
import { useAppSelector } from "@/store/hooks";

type NotificationContextValue = {
    items: NotificationItem[];
    unreadCount: number;
    loading: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    markRead: (id: string) => Promise<void>;
    markAllRead: () => Promise<void>;
    respondToRepresentation: (
        notificationId: string,
        representationId: string,
        status: RepresentationRespondStatus,
    ) => Promise<void>;
};

const NotificationContext = createContext<NotificationContextValue | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
    const accessToken = useAppSelector((state) => state.auth.accessToken);
    const userRole = useAppSelector((state) => state.auth.user?.role);
    const userId = useAppSelector((state) => state.auth.user?.id);
    const isAuthenticated = Boolean(accessToken);
    const [items, setItems] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        if (!accessToken) return;
        setLoading(true);
        setError(null);
        try {
            const data = await notificationsApi.list({ page: 1, limit: 20 });
            setItems(data.items);
            setUnreadCount(data.unreadCount);
        } catch {
            setError("Couldn't load notifications. Check your connection and try again.");
        } finally {
            setLoading(false);
        }
    }, [accessToken]);

    const markRead = useCallback(
        async (id: string) => {
            if (!accessToken) return;
            if (FEATURE_PLATFORM_OWNER && !isMockMode()) {
                const socket = getNotificationSocket(accessToken);
                if (socket.connected) {
                    setItems((prev) =>
                        prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
                    );
                    socket.emit("notification.mark_read", { id });
                    return;
                }
            }
            const res = await notificationsApi.markRead(id);
            setItems((prev) =>
                prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
            );
            if (FEATURE_PLATFORM_OWNER) setUnreadCount(res.unreadCount);
            else await refresh();
        },
        [accessToken, refresh],
    );

    const markAllRead = useCallback(async () => {
        if (!accessToken) return;
        if (FEATURE_PLATFORM_OWNER && !isMockMode()) {
            const socket = getNotificationSocket(accessToken);
            if (socket.connected) {
                setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
                setUnreadCount(0);
                socket.emit("notification.mark_all_read");
                return;
            }
        }
        await notificationsApi.markAllRead();
        setItems((prev) => prev.map((item) => ({ ...item, isRead: true })));
        setUnreadCount(0);
    }, [accessToken]);

    const respondToRepresentation = useCallback(
        async (
            notificationId: string,
            representationId: string,
            status: RepresentationRespondStatus,
        ) => {
            if (!accessToken || !FEATURE_PLATFORM_OWNER) return;

            const body = { status };
            if (userRole === "owner") {
                await representativeApi.ownerRespond(representationId, body);
            } else {
                await representativeApi.brokerRespond(representationId, body);
            }

            setItems((prev) =>
                prev.map((item) => {
                    if (
                        item.id !== notificationId &&
                        item.relatedRepresentationId !== representationId
                    ) {
                        return item;
                    }

                    return {
                        ...item,
                        representationStatus: status,
                        metadata: { ...(item.metadata ?? {}), status },
                        isRead: item.id === notificationId ? true : item.isRead,
                    };
                }),
            );
            await markRead(notificationId);
        },
        [accessToken, userRole, markRead],
    );

    useEffect(() => {
        if (!isAuthenticated || !accessToken) {
            disconnectNotificationSocket();
            return;
        }

        let cancelled = false;
        const timer = window.setTimeout(() => {
            if (!cancelled) void refresh();
        }, 0);

        return () => {
            cancelled = true;
            window.clearTimeout(timer);
        };
    }, [isAuthenticated, accessToken, refresh]);

    // Once per account, not on every token refresh.
    useEffect(() => {
        if (isAuthenticated && userId) void syncPushDevice();
    }, [isAuthenticated, userId]);

    useEffect(() => {
        if (!accessToken || !isAuthenticated || isMockMode()) return;

        const socket = getNotificationSocket(accessToken);

        // Recover any notifications delivered while the connection was offline.
        const onConnect = () => void refresh();

        const onCreated = (item: NotificationItem) => {
            if (!isLaunchEventVisible(item)) return;
            setItems((prev) => [item, ...prev.filter((entry) => entry.id !== item.id)]);
            if (!FEATURE_PLATFORM_OWNER) void refresh();
            // With push on, the service worker already shows it.
            if (getPushStatus() === "on") return;
            void showBrowserNotification({
                id: item.id,
                title: item.title,
                body: item.body,
                href:
                    item.href ||
                    (typeof window !== "undefined" && window.location.pathname.startsWith("/owner")
                        ? "/owner/notifications"
                        : "/broker/notifications"),
            });
        };

        const onUnread = ({ unreadCount: count }: { unreadCount: number }) => {
            if (FEATURE_PLATFORM_OWNER) setUnreadCount(count);
            else void refresh();
        };

        const onRead = ({ id }: { id: string }) => {
            if (!FEATURE_PLATFORM_OWNER) void refresh();
            setItems((prev) =>
                prev.map((item) => (item.id === id ? { ...item, isRead: true } : item)),
            );
        };

        const onUpdated = (item: NotificationItem) => {
            setItems((prev) =>
                prev
                    .filter((entry) => entry.id !== item.id || isLaunchEventVisible(item))
                    .map((entry) => (entry.id === item.id ? item : entry)),
            );
            if (!FEATURE_PLATFORM_OWNER) void refresh();
        };

        socket.on("connect", onConnect);
        socket.on("notification.created", onCreated);
        socket.on("notification.updated", onUpdated);
        socket.on("notification.unread_count", onUnread);
        socket.on("notification.read", onRead);

        return () => {
            socket.off("connect", onConnect);
            socket.off("notification.created", onCreated);
            socket.off("notification.updated", onUpdated);
            socket.off("notification.unread_count", onUnread);
            socket.off("notification.read", onRead);
        };
    }, [accessToken, isAuthenticated, refresh]);

    const value = useMemo(
        () => ({
            items: isAuthenticated ? items : [],
            unreadCount: isAuthenticated ? unreadCount : 0,
            loading: isAuthenticated ? loading : false,
            error: isAuthenticated ? error : null,
            refresh,
            markRead,
            markAllRead,
            respondToRepresentation,
        }),
        [
            isAuthenticated,
            items,
            unreadCount,
            loading,
            error,
            refresh,
            markRead,
            markAllRead,
            respondToRepresentation,
        ],
    );

    return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>;
}

export function useNotifications() {
    const ctx = useContext(NotificationContext);
    if (!ctx) {
        throw new Error("useNotifications must be used inside NotificationProvider");
    }
    return ctx;
}
