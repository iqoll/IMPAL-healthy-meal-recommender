// services/deviceNotifications.ts
// Layanan notifikasi lokal untuk HP pengguna (Android & iOS) memakai expo-notifications.
// Fitur:
//   - Setup channel Android (Meal Reminders, Water Reminders, Food Expiry & Reminders)
//   - Jadwal pengingat harian otomatis (sarapan, minum air, makan siang, makan malam)
//   - Pengingat kontekstual HP (bahan kedaluwarsa, hidrasi, dll) tanpa spam duplikat
//   - Sinkronisasi preferensi aktif/nonaktif dengan switch Notifications di halaman Profile
//   - Pemetaan rute ketika pengguna menekan banner notifikasi di HP
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { AndroidImportance, SchedulableTriggerInputTypes } from 'expo-notifications';
import * as SecureStore from 'expo-secure-store';
import NotificationItem, { NotificationItemCategory } from '@/models/NotificationItem';
import { addDays, startOfDay, toDateKey } from '@/utils/date';

const ENABLED_STORAGE_KEY = 'maseh.notifications.enabled';
const DELIVERED_STORAGE_KEY = 'maseh.notifications.delivered';
const MAX_DELIVERED_KEYS = 80;
const BRAND_ORANGE = '#FF6418';

export type NotificationChannelId = NotificationItemCategory;

export interface DailyReminderSchedule {
  identifier: string;
  channelId: NotificationChannelId;
  hour: number;
  minute: number;
  title: string;
  body: string;
  route: '/(tabs)/meals' | '/(tabs)/health' | '/notification';
}

export const DAILY_REMINDER_SCHEDULES: readonly DailyReminderSchedule[] = [
  {
    identifier: 'maseh-daily-breakfast',
    channelId: 'meals',
    hour: 7,
    minute: 30,
    title: 'Breakfast picks are ready',
    body: '3 healthy meals based on your preferences.',
    route: '/(tabs)/meals',
  },
  {
    identifier: 'maseh-daily-water-morning',
    channelId: 'water',
    hour: 10,
    minute: 0,
    title: 'Time to drink water',
    body: 'Stay hydrated and log your water intake today.',
    route: '/(tabs)/health',
  },
  {
    identifier: 'maseh-daily-lunch',
    channelId: 'meals',
    hour: 12,
    minute: 0,
    title: 'Lunch picks are ready',
    body: '3 healthy meals based on your preferences.',
    route: '/(tabs)/meals',
  },
  {
    identifier: 'maseh-daily-water-afternoon',
    channelId: 'water',
    hour: 15,
    minute: 0,
    title: 'Time to drink water',
    body: 'Keep up with your daily hydration goal today.',
    route: '/(tabs)/health',
  },
  {
    identifier: 'maseh-daily-dinner',
    channelId: 'meals',
    hour: 18,
    minute: 30,
    title: 'Dinner picks are ready',
    body: '3 healthy meals based on your preferences.',
    route: '/(tabs)/meals',
  },
  {
    identifier: 'maseh-daily-water-evening',
    channelId: 'water',
    hour: 20,
    minute: 30,
    title: 'Time to drink water',
    body: 'Check your hydration and meal log before bed.',
    route: '/(tabs)/health',
  },
];

const ANDROID_CHANNELS: {
  id: NotificationChannelId;
  name: string;
  description: string;
  importance: AndroidImportance;
}[] = [
  {
    id: 'meals',
    name: 'Meal Reminders',
    description: 'Daily breakfast, lunch, and dinner meal pick reminders.',
    importance: AndroidImportance.HIGH,
  },
  {
    id: 'water',
    name: 'Water Reminders',
    description: 'Hydration reminders throughout the day.',
    importance: AndroidImportance.DEFAULT,
  },
  {
    id: 'reminders',
    name: 'Food Expiry & Reminders',
    description: 'Alerts for expiring ingredients and daily nutrition tracking.',
    importance: AndroidImportance.HIGH,
  },
];

const storage = {
  get: async (key: string): Promise<string | null> => {
    try {
      if (Platform.OS === 'web') {
        return typeof localStorage !== 'undefined' ? localStorage.getItem(key) : null;
      }
      return await SecureStore.getItemAsync(key);
    } catch {
      return null;
    }
  },
  set: async (key: string, value: string): Promise<void> => {
    try {
      if (Platform.OS === 'web') {
        if (typeof localStorage !== 'undefined') localStorage.setItem(key, value);
        return;
      }
      await SecureStore.setItemAsync(key, value);
    } catch {
      // Abaikan kegagalan storage agar tidak mengganggu alur utama aplikasi
    }
  },
};

let handlerConfigured = false;

export const isNativeNotificationSupported = () => Platform.OS === 'android' || Platform.OS === 'ios';

// Agar notifikasi HP tetap tampil dengan banner & suara walau aplikasi sedang dibuka
export function configureNotificationHandler() {
  if (!isNativeNotificationSupported() || handlerConfigured) return;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: true,
      shouldSetBadge: true,
    }),
  });
  handlerConfigured = true;
}

export async function getNotificationsEnabled(): Promise<boolean> {
  const saved = await storage.get(ENABLED_STORAGE_KEY);
  if (saved === null) return true; // Aktif secara bawaan
  return saved === 'true';
}

export async function setNotificationsEnabled(enabled: boolean): Promise<boolean> {
  await storage.set(ENABLED_STORAGE_KEY, enabled ? 'true' : 'false');
  if (!isNativeNotificationSupported()) return enabled;

  if (enabled) {
    const result = await initializeDeviceNotifications();
    return result.granted;
  }

  await cancelAllDeviceReminders();
  return false;
}

export async function ensureNotificationChannels(): Promise<void> {
  if (Platform.OS !== 'android') return;
  for (const ch of ANDROID_CHANNELS) {
    await Notifications.setNotificationChannelAsync(ch.id, {
      name: ch.name,
      description: ch.description,
      importance: ch.importance,
      vibrationPattern: [0, 200, 150, 200],
      lightColor: BRAND_ORANGE,
      sound: 'default',
    });
  }
}

export async function requestNotificationPermissions(): Promise<boolean> {
  if (!isNativeNotificationSupported()) return false;

  const current = await Notifications.getPermissionsAsync();
  if (current.status === 'granted') return true;

  const asked = await Notifications.requestPermissionsAsync({
    ios: {
      allowAlert: true,
      allowBadge: true,
      allowSound: true,
    },
  });
  return asked.status === 'granted';
}

export async function scheduleDailyReminders(): Promise<number> {
  if (!isNativeNotificationSupported()) return 0;

  let scheduled = 0;
  for (const item of DAILY_REMINDER_SCHEDULES) {
    await Notifications.scheduleNotificationAsync({
      identifier: item.identifier,
      content: {
        title: item.title,
        body: item.body,
        sound: 'default',
        color: BRAND_ORANGE,
        data: { route: item.route, category: item.channelId },
      },
      trigger: {
        type: SchedulableTriggerInputTypes.DAILY,
        channelId: item.channelId,
        hour: item.hour,
        minute: item.minute,
      },
    });
    scheduled += 1;
  }
  return scheduled;
}

export async function cancelAllDeviceReminders(): Promise<void> {
  if (!isNativeNotificationSupported()) return;
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.setBadgeCountAsync(0).catch(() => {});
}

export interface InitDeviceNotificationsResult {
  enabled: boolean;
  granted: boolean;
  scheduledCount: number;
}

// Dipanggil saat aplikasi siap dan pengguna sudah login
export async function initializeDeviceNotifications(): Promise<InitDeviceNotificationsResult> {
  const enabled = await getNotificationsEnabled();
  if (!enabled) {
    await cancelAllDeviceReminders();
    return { enabled: false, granted: false, scheduledCount: 0 };
  }

  if (!isNativeNotificationSupported()) {
    return { enabled: true, granted: false, scheduledCount: 0 };
  }

  configureNotificationHandler();
  await ensureNotificationChannels();
  const granted = await requestNotificationPermissions();
  if (!granted) {
    return { enabled: true, granted: false, scheduledCount: 0 };
  }

  const scheduledCount = await scheduleDailyReminders();
  return { enabled: true, granted: true, scheduledCount };
}

async function readDeliveredKeys(): Promise<string[]> {
  const raw = await storage.get(DELIVERED_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((v): v is string => typeof v === 'string') : [];
  } catch {
    return [];
  }
}

async function saveDeliveredKeys(keys: string[]): Promise<void> {
  const trimmed = keys.slice(-MAX_DELIVERED_KEYS);
  await storage.set(DELIVERED_STORAGE_KEY, JSON.stringify(trimmed));
}

// Kirim notifikasi lokal ke HP untuk item belum dibaca yang baru muncul (mis. "Bayam expires tomorrow")
// Tanpa spam: setiap kunci notifikasi hanya dikirim satu kali ke tray HP.
export async function syncContextualDeviceNotifications(
  items: NotificationItem[],
  unreadCount: number,
): Promise<number> {
  if (!isNativeNotificationSupported()) return 0;

  const enabled = await getNotificationsEnabled();
  if (!enabled) return 0;

  const perm = await Notifications.getPermissionsAsync();
  if (perm.status !== 'granted') return 0;

  await Notifications.setBadgeCountAsync(Math.max(0, unreadCount)).catch(() => {});

  const delivered = await readDeliveredKeys();
  const deliveredSet = new Set(delivered);

  // Prioritaskan bahan yang hampir kedaluwarsa & pengingat penting belum dibaca
  const unreadToNotify = items.filter((item) => {
    if (item.isRead) return false;
    const dedupeKey = item.key ?? `id:${item.id}`;
    return !deliveredSet.has(dedupeKey);
  });

  let sent = 0;
  for (const item of unreadToNotify.slice(0, 3)) {
    const dedupeKey = item.key ?? `id:${item.id}`;
    await Notifications.scheduleNotificationAsync({
      identifier: `maseh-ctx-${dedupeKey}`,
      content: {
        title: item.title,
        body: item.message,
        sound: 'default',
        color: BRAND_ORANGE,
        data: { route: '/notification', targetRoute: item.targetRoute, category: item.category },
      },
      trigger: Platform.OS === 'android' ? { channelId: item.category } : null,
    });
    deliveredSet.add(dedupeKey);
    sent += 1;
  }

  if (sent > 0) {
    await saveDeliveredKeys(Array.from(deliveredSet));
  }

  return sent;
}

// Jadwalkan pengingat di HP saat pengguna menambah/mengedit bahan dengan tanggal kedaluwarsa
export async function scheduleIngredientExpiryReminder(
  ingredientId: string,
  ingredientName: string,
  expiryDate: Date | null,
  now: Date = new Date(),
): Promise<boolean> {
  if (!isNativeNotificationSupported() || !expiryDate) return false;
  if (!(await getNotificationsEnabled())) return false;

  const perm = await Notifications.getPermissionsAsync();
  if (perm.status !== 'granted') return false;

  const reminderDate = addDays(startOfDay(expiryDate), -1);
  reminderDate.setHours(9, 0, 0, 0);

  const todayStart = startOfDay(now);
  const expiryStart = startOfDay(expiryDate);
  const diffDays = Math.round((expiryStart.getTime() - todayStart.getTime()) / 86_400_000);
  if (diffDays < 0) return false;

  const identifier = `maseh-expiry-${ingredientId}-${toDateKey(expiryDate)}`;
  const title =
    diffDays === 0 ? `${ingredientName} expires today` : `${ingredientName} expires tomorrow`;
  const body = "Use it in today's meal so it won't go to waste.";

  if (reminderDate.getTime() <= now.getTime()) {
    // Kedaluwarsa hari ini atau besok -> langsung kirim pengingat
    await Notifications.scheduleNotificationAsync({
      identifier,
      content: {
        title,
        body,
        sound: 'default',
        color: BRAND_ORANGE,
        data: { route: '/notification', category: 'reminders' },
      },
      trigger: Platform.OS === 'android' ? { channelId: 'reminders' } : null,
    });
    return true;
  }

  await Notifications.scheduleNotificationAsync({
    identifier,
    content: {
      title,
      body,
      sound: 'default',
      color: BRAND_ORANGE,
      data: { route: '/notification', category: 'reminders' },
    },
    trigger: {
      type: SchedulableTriggerInputTypes.DATE,
      channelId: 'reminders',
      date: reminderDate,
    },
  });
  return true;
}

const ALLOWED_ROUTES = ['/notification', '/(tabs)', '/(tabs)/meals', '/(tabs)/health'] as const;
export type NotificationTargetRoute = (typeof ALLOWED_ROUTES)[number];

export function resolveNotificationRoute(data: unknown): NotificationTargetRoute | null {
  if (!data || typeof data !== 'object') return null;
  const route = (data as Record<string, unknown>).route;
  if (typeof route === 'string' && (ALLOWED_ROUTES as readonly string[]).includes(route)) {
    return route as NotificationTargetRoute;
  }
  return '/notification';
}
