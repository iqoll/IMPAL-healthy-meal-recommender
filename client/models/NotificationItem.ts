// models/NotificationItem.ts
// Model data untuk setiap item notifikasi beserta helper filter, pengelompokan tanggal,
// dan format waktu relatif ("10 mins ago", "1 hr ago", "Today", "Yesterday").
import { addDays, formatShortDate, isSameDay, startOfDay } from '@/utils/date';

export type NotificationCategory = 'all' | 'meals' | 'water' | 'reminders';
export type NotificationItemCategory = Exclude<NotificationCategory, 'all'>;
export type NotificationIconType = 'water' | 'meal' | 'expiry' | 'reminder';

export interface NotificationJSON {
  id: string;
  key?: string | null;
  category: NotificationItemCategory;
  iconType?: NotificationIconType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
}

export interface NotificationData {
  id: string;
  key: string | null;
  category: NotificationItemCategory;
  iconType: NotificationIconType;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export interface NotificationSection {
  title: string;
  items: NotificationItem[];
}

const VALID_CATEGORIES: readonly NotificationItemCategory[] = ['meals', 'water', 'reminders'];
const VALID_ICONS: readonly NotificationIconType[] = ['water', 'meal', 'expiry', 'reminder'];

export function defaultIconForCategory(category: NotificationItemCategory): NotificationIconType {
  if (category === 'meals') return 'meal';
  if (category === 'water') return 'water';
  return 'reminder';
}

export function formatRelativeTime(date: Date, now: Date = new Date()): string {
  const diffMs = Math.max(0, now.getTime() - date.getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return 'Just now';
  if (mins === 1) return '1 min ago';
  if (mins < 60) return `${mins} mins ago`;

  const hours = Math.floor(mins / 60);
  if (hours === 1) return '1 hr ago';
  if (hours < 24) return `${hours} hrs ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return '1 day ago';
  if (days < 7) return `${days} days ago`;

  return formatShortDate(date);
}

export function getDayGroupLabel(date: Date, now: Date = new Date()): string {
  if (isSameDay(date, now)) return 'Today';
  const yesterday = addDays(startOfDay(now), -1);
  if (isSameDay(date, yesterday)) return 'Yesterday';
  return formatShortDate(date);
}

export default class NotificationItem {
  readonly id: string;
  readonly key: string | null;
  readonly category: NotificationItemCategory;
  readonly iconType: NotificationIconType;
  readonly title: string;
  readonly message: string;
  readonly isRead: boolean;
  readonly createdAt: Date;

  constructor(data: NotificationData) {
    this.id = data.id;
    this.key = data.key;
    this.category = data.category;
    this.iconType = data.iconType;
    this.title = data.title;
    this.message = data.message;
    this.isRead = data.isRead;
    this.createdAt = new Date(data.createdAt.getTime());
  }

  static fromJSON(json: NotificationJSON): NotificationItem {
    const category = VALID_CATEGORIES.includes(json.category) ? json.category : 'reminders';
    const iconType =
      json.iconType && VALID_ICONS.includes(json.iconType)
        ? json.iconType
        : defaultIconForCategory(category);
    const parsedDate = new Date(json.createdAt);
    const createdAt = Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate;

    return new NotificationItem({
      id: String(json.id),
      key: json.key ?? null,
      category,
      iconType,
      title: String(json.title ?? ''),
      message: String(json.message ?? ''),
      isRead: Boolean(json.isRead),
      createdAt,
    });
  }

  // Salinan baru dengan status sudah dibaca (immutability untuk state React)
  markAsRead(): NotificationItem {
    if (this.isRead) return this;
    return new NotificationItem({
      id: this.id,
      key: this.key,
      category: this.category,
      iconType: this.iconType,
      title: this.title,
      message: this.message,
      isRead: true,
      createdAt: this.createdAt,
    });
  }

  relativeTime(now: Date = new Date()): string {
    return formatRelativeTime(this.createdAt, now);
  }

  // Rute tujuan saat notifikasi HP ditekan pengguna
  get targetRoute(): '/(tabs)/meals' | '/(tabs)/health' | '/(tabs)' {
    if (this.category === 'meals') return '/(tabs)/meals';
    if (this.category === 'water') return '/(tabs)/health';
    return '/(tabs)';
  }

  static filterByCategory(items: NotificationItem[], category: NotificationCategory): NotificationItem[] {
    if (category === 'all') return [...items];
    return items.filter((item) => item.category === category);
  }

  static groupByDate(items: NotificationItem[], now: Date = new Date()): NotificationSection[] {
    const sorted = [...items].sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    const map = new Map<string, NotificationItem[]>();

    for (const item of sorted) {
      const label = getDayGroupLabel(item.createdAt, now);
      const list = map.get(label);
      if (list) list.push(item);
      else map.set(label, [item]);
    }

    return Array.from(map.entries()).map(([title, sectionItems]) => ({
      title,
      items: sectionItems,
    }));
  }
}
