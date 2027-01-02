// services/notifications.ts
// Client API untuk halaman Notification dan badge lonceng di MainHeader.
// Menggunakan store kecil (useUnreadNotificationCount) agar badge di header langsung
// terbarui saat notifikasi dibaca atau dimuat ulang.
import { useSyncExternalStore } from 'react';
import { apiRequest } from '@/services/api';
import NotificationItem, { NotificationCategory, NotificationJSON } from '@/models/NotificationItem';
import { toDateKey } from '@/utils/date';

interface NotificationsListResponse {
  unreadCount: number;
  notifications: NotificationJSON[];
}

interface UnreadCountResponse {
  unreadCount: number;
}

interface MarkReadResponse {
  notification: NotificationJSON;
  unreadCount: number;
}

interface MarkAllReadResponse {
  unreadCount: number;
}

let unreadCount = 0;
const listeners = new Set<() => void>();

export function setUnreadNotificationCount(count: number) {
  const safe = Number.isFinite(count) && count > 0 ? Math.floor(count) : 0;
  if (safe === unreadCount) return;
  unreadCount = safe;
  listeners.forEach((listener) => listener());
}

export function getUnreadNotificationCount(): number {
  return unreadCount;
}

const subscribe = (listener: () => void) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

export function useUnreadNotificationCount(): number {
  return useSyncExternalStore(
    subscribe,
    () => unreadCount,
    () => unreadCount,
  );
}

function buildQuery(now: Date = new Date(), category?: NotificationCategory): string {
  const params = new URLSearchParams({
    date: toDateKey(now),
    hour: String(now.getHours()),
  });
  if (category && category !== 'all') params.set('category', category);
  return params.toString();
}

export async function fetchNotifications(
  category: NotificationCategory = 'all',
  now: Date = new Date(),
): Promise<{ notifications: NotificationItem[]; unreadCount: number }> {
  const data = await apiRequest<NotificationsListResponse>(`/api/notifications?${buildQuery(now, category)}`);
  setUnreadNotificationCount(data.unreadCount);
  return {
    notifications: data.notifications.map(NotificationItem.fromJSON),
    unreadCount: data.unreadCount,
  };
}

export async function refreshUnreadNotificationCount(now: Date = new Date()): Promise<number> {
  const data = await apiRequest<UnreadCountResponse>(`/api/notifications/unread-count?${buildQuery(now)}`);
  setUnreadNotificationCount(data.unreadCount);
  return data.unreadCount;
}

export async function markNotificationRead(
  id: string,
): Promise<{ notification: NotificationItem; unreadCount: number }> {
  const data = await apiRequest<MarkReadResponse>(`/api/notifications/${id}/read`, { method: 'PATCH' });
  setUnreadNotificationCount(data.unreadCount);
  return {
    notification: NotificationItem.fromJSON(data.notification),
    unreadCount: data.unreadCount,
  };
}

export async function markAllNotificationsRead(category?: NotificationCategory): Promise<number> {
  const data = await apiRequest<MarkAllReadResponse>('/api/notifications/read-all', {
    method: 'PATCH',
    body: category && category !== 'all' ? { category } : {},
  });
  setUnreadNotificationCount(data.unreadCount);
  return data.unreadCount;
}

export async function deleteNotification(id: string): Promise<number> {
  const data = await apiRequest<UnreadCountResponse>(`/api/notifications/${id}`, { method: 'DELETE' });
  setUnreadNotificationCount(data.unreadCount);
  return data.unreadCount;
}
