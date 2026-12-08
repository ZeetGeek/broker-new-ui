import { apiFetch } from "@/lib/api/client";
import { isMockMode } from "@/lib/api/mock-mode";
import { notificationHref } from "@/lib/notifications/href";
import { isLaunchEventVisible } from "@/lib/notifications/launch-policy";
import { testData } from "@/lib/testing/test-data";
import { isTestSampleMode } from "@/lib/testing/test-lab";
import { withTestNetwork } from "@/lib/testing/test-network";

import { FEATURE_PLATFORM_OWNER } from "@/config";

export type NotificationType =
    | "representation_request"
    | "representation_reminder"
    | "representation_approved"
    | "representation_rejected"
    | "representation_revoked"
    | "representation_message"
    | "invite_received"
    | "invite_accepted"
    | "invite_declined"
    | "offer_received"
    | "offer_accepted"
    | "offer_rejected"
    | "visit_requested"
    | "visit_approved"
    | "visit_cancelled"
    | "lead_added"
    | "deal_closed"
    | "property_sold"
    | "team_joined"
    | "referral_rewarded"
    | "property_assigned"
    | "client_assigned"
    | "task_reminder"
    | "visit_reminder"
    | "system";

export type NotificationItem = {
    id: string;
    userId: string;
    actorUserId: string | null;
    type: NotificationType | string | null;
    title: string;
    body: string | null;
    href: string | null;
    referenceType: string | null;
    referenceId: string | null;
    relatedPropertyId: string | null;
    relatedRepresentationId: string | null;
    relatedLeadId: string | null;
    metadata: Record<string, unknown> | null;
    /** Live status from property_representations when relatedRepresentationId is set. */
    representationStatus: string | null;
    isRead: boolean;
    readAt: string | null;
    createdAt: string | null;
};

export type NotificationListResponse = {
    page: number;
    limit: number;
    total: number;
    unreadCount: number;
    items: NotificationItem[];
};

let sampleNotifications: NotificationItem[] | null = null;

const rawNotificationsApi = {
    list(params?: { page?: number; limit?: number; unreadOnly?: boolean }, signal?: AbortSignal) {
        if (isMockMode()) {
            const seed: NotificationItem[] = [
                {
                    id: "nt_001",
                    userId: "user_design_broker",
                    actorUserId: "owner_1",
                    type: "representation_approved",
                    title: "Jayesh P. approved your request",
                    body: "1 BHK · Satellite · you can add a client now",
                    href: "/broker/my-deals",
                    referenceType: "representation",
                    referenceId: "req_042",
                    relatedPropertyId: "pr_099",
                    relatedRepresentationId: "req_042",
                    relatedLeadId: null,
                    metadata: null,
                    representationStatus: "accepted",
                    isRead: false,
                    readAt: null,
                    createdAt: new Date(Date.now() - 2 * 3_600_000).toISOString(),
                },
                {
                    id: "nt_002",
                    userId: "user_design_broker",
                    actorUserId: null,
                    type: "visit_approved",
                    title: "Owner confirmed today's Andheri West visit",
                    body: "3 BHK · 2:11 PM · Milan Vamja",
                    href: "/broker/visits",
                    referenceType: "visit",
                    referenceId: "visit_02",
                    relatedPropertyId: "pr_108",
                    relatedRepresentationId: null,
                    relatedLeadId: "dl_003",
                    metadata: null,
                    representationStatus: null,
                    isRead: false,
                    readAt: null,
                    createdAt: new Date(Date.now() - 4 * 3_600_000).toISOString(),
                },
                {
                    id: "nt_003",
                    userId: "user_design_broker",
                    actorUserId: "owner_2",
                    type: "invite_received",
                    title: "Hitesh Ranpura invited you to represent a listing",
                    body: "4 BHK penthouse · Indiranagar",
                    href: "/broker/my-deals",
                    referenceType: "invite",
                    referenceId: "inv_004",
                    relatedPropertyId: "pr_210",
                    relatedRepresentationId: "inv_004",
                    relatedLeadId: null,
                    metadata: null,
                    representationStatus: "pending",
                    isRead: true,
                    readAt: new Date(Date.now() - 26 * 3_600_000).toISOString(),
                    createdAt: new Date(Date.now() - 28 * 3_600_000).toISOString(),
                },
            ];
            if (isTestSampleMode())
                seed.push(
                    {
                        ...seed[1],
                        id: "sample-task-notice",
                        type: "task_reminder",
                        title: "Follow up with your client",
                        body: "Review the shortlist before the next visit.",
                        href: "/broker/tasks",
                        referenceType: "task",
                        referenceId: null,
                        relatedLeadId: null,
                        relatedPropertyId: null,
                    },
                    {
                        ...seed[1],
                        id: "sample-listing-notice",
                        type: "property_assigned",
                        title: "Your listing is ready",
                        body: "Open your listings to review the property details.",
                        href: "/broker/my-listings",
                        referenceType: "property",
                        referenceId: null,
                        relatedLeadId: null,
                        relatedPropertyId: null,
                        isRead: true,
                    },
                );
            if (isTestSampleMode()) sampleNotifications ??= testData(seed);
            const items = sampleNotifications ?? testData(seed);
            const unread = items.filter((item) => !item.isRead);
            const visible = params?.unreadOnly ? unread : items;
            return Promise.resolve({
                page: params?.page ?? 1,
                limit: params?.limit ?? 20,
                total: visible.length,
                unreadCount: unread.length,
                items: visible.slice(
                    ((params?.page ?? 1) - 1) * (params?.limit ?? 20),
                    (params?.page ?? 1) * (params?.limit ?? 20),
                ),
            });
        }
        const q = new URLSearchParams();
        if (params?.page) q.set("page", String(params.page));
        if (params?.limit) q.set("limit", String(params.limit));
        if (params?.unreadOnly) q.set("unreadOnly", "true");
        const qs = q.toString();
        return apiFetch<NotificationListResponse>(`/notifications${qs ? `?${qs}` : ""}`, {
            signal,
        }).then((result) => ({
            ...result,
            items: (result.items ?? []).map((item) => ({
                ...item,
                href: notificationHref(item.href),
            })),
        }));
    },

    unreadCount(): Promise<{ unreadCount: number }> {
        if (isTestSampleMode())
            return rawNotificationsApi
                .list({ limit: Number.MAX_SAFE_INTEGER })
                .then((result) => ({ unreadCount: result.unreadCount }));
        if (isMockMode()) {
            return Promise.resolve({ unreadCount: 2 });
        }
        return apiFetch<{ unreadCount: number }>("/notifications/unread-count");
    },

    markRead(id: string) {
        if (isTestSampleMode()) {
            const item = sampleNotifications?.find((item) => item.id === id);
            if (item) {
                item.isRead = true;
                item.readAt = new Date().toISOString();
            }
            return Promise.resolve({
                unreadCount: sampleNotifications?.filter((item) => !item.isRead).length ?? 0,
            });
        }
        if (isMockMode()) {
            return Promise.resolve({ unreadCount: 1 });
        }
        return apiFetch<{ unreadCount: number }>(`/notifications/${id}/read`, {
            method: "PATCH",
        });
    },

    markAllRead() {
        if (isTestSampleMode()) {
            sampleNotifications?.forEach((item) => {
                item.isRead = true;
                item.readAt = new Date().toISOString();
            });
        }
        if (isMockMode()) {
            return Promise.resolve({ unreadCount: 0 });
        }
        return apiFetch<{ unreadCount: number }>("/notifications/read-all", {
            method: "PATCH",
        });
    },
};

export const notificationsApi = withTestNetwork({
    ...rawNotificationsApi,
    async list(
        params?: { page?: number; limit?: number; unreadOnly?: boolean },
        signal?: AbortSignal,
    ): Promise<NotificationListResponse> {
        if (FEATURE_PLATFORM_OWNER) return rawNotificationsApi.list(params, signal);
        // The API count includes deferred events. Scan before paginating so hidden
        // rows cannot inflate badges or leave an apparently empty first page.
        const all: NotificationItem[] = [];
        let page = 1;
        let result: NotificationListResponse;
        do {
            result = await rawNotificationsApi.list({ page, limit: 100 }, signal);
            all.push(...result.items);
            page++;
        } while (
            !isMockMode() &&
            result.items.length > 0 &&
            (page - 1) * result.limit < result.total
        );
        const visible = [
            ...new Map(
                all.filter((item) => isLaunchEventVisible(item)).map((item) => [item.id, item]),
            ).values(),
        ];
        const selected = params?.unreadOnly ? visible.filter((item) => !item.isRead) : visible;
        const requestedPage = params?.page ?? 1;
        const limit = params?.limit ?? 20;
        return {
            page: requestedPage,
            limit,
            total: selected.length,
            unreadCount: visible.filter((item) => !item.isRead).length,
            items: selected.slice((requestedPage - 1) * limit, requestedPage * limit),
        };
    },
    async markAllRead() {
        if (FEATURE_PLATFORM_OWNER) return rawNotificationsApi.markAllRead();
        const visible = await this.list({ limit: Number.MAX_SAFE_INTEGER, unreadOnly: true });
        await Promise.all(visible.items.map((item) => rawNotificationsApi.markRead(item.id)));
        return { unreadCount: 0 };
    },
    async unreadCount() {
        if (FEATURE_PLATFORM_OWNER) return rawNotificationsApi.unreadCount();
        const result = await this.list({ limit: 1 });
        return { unreadCount: result.unreadCount };
    },
});
