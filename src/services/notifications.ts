import { api } from "../lib/axios";

export type NotificationType =
  | "confirm_fare"
  | "report_update"
  | "trial_ending"
  | "subscription_ending"
  | "subscription_expired"
  | "payment_success"
  | "new_review"
  | "test";

export interface AppNotification {
  _id: string;
  type: NotificationType;
  title: string;
  body: string;
  url: string;
  readAt: string | null;
  createdAt: string;
}

export async function getNotifications(page = 1): Promise<{ unreadCount: number; notifications: AppNotification[] }> {
  const { data } = await api.get("/notifications", { params: { page } });
  return { unreadCount: data.unreadCount ?? 0, notifications: data.notifications ?? [] };
}

export async function getUnreadCount(): Promise<number> {
  const { data } = await api.get<{ unreadCount: number }>("/notifications/unread-count");
  return data.unreadCount ?? 0;
}

export async function markNotificationRead(id: string): Promise<void> {
  await api.patch(`/notifications/${encodeURIComponent(id)}/read`);
}

export async function markAllNotificationsRead(): Promise<void> {
  await api.post("/notifications/read-all");
}

export async function sendTestNotification(): Promise<{ message: string; pushedToDevices: number }> {
  const { data } = await api.post("/notifications/test");
  return data;
}
