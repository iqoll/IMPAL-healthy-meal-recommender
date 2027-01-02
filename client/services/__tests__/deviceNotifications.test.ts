/// <reference types="jest" />
// Unit test untuk services/deviceNotifications.ts (notifikasi aplikasi di HP user)
import { Platform } from 'react-native';
import NotificationItem from '@/models/NotificationItem';
import {
  DAILY_REMINDER_SCHEDULES,
  getNotificationsEnabled,
  initializeDeviceNotifications,
  resolveNotificationRoute,
  scheduleIngredientExpiryReminder,
  setNotificationsEnabled,
  syncContextualDeviceNotifications,
} from '../deviceNotifications';

const mockStore = new Map<string, string>();

jest.mock('expo-secure-store', () => ({
  getItemAsync: jest.fn(async (key: string) => mockStore.get(key) ?? null),
  setItemAsync: jest.fn(async (key: string, value: string) => {
    mockStore.set(key, value);
  }),
}));

const mockSetNotificationHandler = jest.fn();
const mockSetNotificationChannelAsync = jest.fn(async () => null);
const mockGetPermissionsAsync = jest.fn(async () => ({ status: 'granted' }));
const mockRequestPermissionsAsync = jest.fn(async () => ({ status: 'granted' }));
const mockScheduleNotificationAsync = jest.fn(async (req: { identifier?: string }) => req.identifier ?? 'gen-id');
const mockCancelAllScheduledNotificationsAsync = jest.fn(async () => undefined);
const mockSetBadgeCountAsync = jest.fn(async () => true);

jest.mock('expo-notifications', () => ({
  AndroidImportance: {
    DEFAULT: 3,
    HIGH: 4,
    MAX: 5,
  },
  SchedulableTriggerInputTypes: {
    DAILY: 'daily',
    DATE: 'date',
    TIME_INTERVAL: 'timeInterval',
  },
  setNotificationHandler: (...args: unknown[]) => mockSetNotificationHandler(...args),
  setNotificationChannelAsync: (...args: unknown[]) => mockSetNotificationChannelAsync(...args),
  getPermissionsAsync: (...args: unknown[]) => mockGetPermissionsAsync(...args),
  requestPermissionsAsync: (...args: unknown[]) => mockRequestPermissionsAsync(...args),
  scheduleNotificationAsync: (...args: unknown[]) => mockScheduleNotificationAsync(...args),
  cancelAllScheduledNotificationsAsync: (...args: unknown[]) => mockCancelAllScheduledNotificationsAsync(...args),
  setBadgeCountAsync: (...args: unknown[]) => mockSetBadgeCountAsync(...args),
}));

const setPlatformOS = (os: 'android' | 'ios' | 'web') => {
  Object.defineProperty(Platform, 'OS', { value: os, configurable: true });
};

beforeEach(() => {
  mockStore.clear();
  jest.clearAllMocks();
  setPlatformOS('android');
  mockGetPermissionsAsync.mockResolvedValue({ status: 'granted' });
  mockRequestPermissionsAsync.mockResolvedValue({ status: 'granted' });
});

describe('initializeDeviceNotifications (HP Android/iOS)', () => {
  it('DN-01 membuat 3 channel Android dan menjadwalkan semua pengingat harian', async () => {
    const result = await initializeDeviceNotifications();
    expect(result).toEqual({
      enabled: true,
      granted: true,
      scheduledCount: DAILY_REMINDER_SCHEDULES.length,
    });
    expect(mockSetNotificationChannelAsync).toHaveBeenCalledTimes(3);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(DAILY_REMINDER_SCHEDULES.length);

    const lunchCall = mockScheduleNotificationAsync.mock.calls.find(
      (c) => c[0]?.identifier === 'maseh-daily-lunch',
    );
    expect(lunchCall?.[0]).toMatchObject({
      identifier: 'maseh-daily-lunch',
      content: {
        title: 'Lunch picks are ready',
        body: '3 healthy meals based on your preferences.',
      },
      trigger: {
        type: 'daily',
        channelId: 'meals',
        hour: 12,
        minute: 0,
      },
    });
  });

  it('DN-02 ketika izin ditolak -> tidak menjadwalkan notifikasi', async () => {
    mockGetPermissionsAsync.mockResolvedValue({ status: 'undetermined' });
    mockRequestPermissionsAsync.mockResolvedValue({ status: 'denied' });

    const result = await initializeDeviceNotifications();
    expect(result).toEqual({ enabled: true, granted: false, scheduledCount: 0 });
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('DN-03 menonaktifkan switch Notifications -> membatalkan semua jadwal & tersimpan', async () => {
    await setNotificationsEnabled(false);
    expect(await getNotificationsEnabled()).toBe(false);
    expect(mockCancelAllScheduledNotificationsAsync).toHaveBeenCalledTimes(1);

    const init = await initializeDeviceNotifications();
    expect(init).toEqual({ enabled: false, granted: false, scheduledCount: 0 });
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });

  it('DN-04 pada platform web -> aman tanpa error dan tidak memanggil API native', async () => {
    setPlatformOS('web');
    const result = await initializeDeviceNotifications();
    expect(result).toEqual({ enabled: true, granted: false, scheduledCount: 0 });
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

describe('syncContextualDeviceNotifications', () => {
  const sampleItems = [
    NotificationItem.fromJSON({
      id: '10',
      key: 'expiry:7:2027-01-03',
      category: 'reminders',
      iconType: 'expiry',
      title: 'Bayam expires tomorrow',
      message: "Use it in today's meal so it won't go to waste.",
      isRead: false,
      createdAt: '2027-01-02T12:00:00.000Z',
    }),
    NotificationItem.fromJSON({
      id: '11',
      key: 'water:2027-01-02',
      category: 'water',
      iconType: 'water',
      title: 'Time to drink water',
      message: "You've had 600 of 2000 ml today.",
      isRead: true, // sudah dibaca -> tidak dikirim ke HP
      createdAt: '2027-01-02T12:50:00.000Z',
    }),
  ];

  it('DN-05 mengirim notifikasi belum dibaca sekali saja ke HP dan tidak duplikat pada sync berikutnya', async () => {
    const first = await syncContextualDeviceNotifications(sampleItems, 1);
    expect(first).toBe(1);
    expect(mockSetBadgeCountAsync).toHaveBeenCalledWith(1);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledTimes(1);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'maseh-ctx-expiry:7:2027-01-03',
        content: expect.objectContaining({
          title: 'Bayam expires tomorrow',
        }),
      }),
    );

    mockScheduleNotificationAsync.mockClear();
    const second = await syncContextualDeviceNotifications(sampleItems, 1);
    expect(second).toBe(0);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

describe('scheduleIngredientExpiryReminder', () => {
  const now = new Date(2027, 0, 2, 13, 0, 0);

  it('DN-06 bahan kedaluwarsa 4 hari lagi -> menjadwalkan trigger DATE H-1 jam 09:00', async () => {
    const ok = await scheduleIngredientExpiryReminder('7', 'Bayam', new Date(2027, 0, 6), now);
    expect(ok).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        identifier: 'maseh-expiry-7-2027-01-06',
        content: expect.objectContaining({
          title: 'Bayam expires tomorrow',
          body: "Use it in today's meal so it won't go to waste.",
        }),
        trigger: expect.objectContaining({
          type: 'date',
          channelId: 'reminders',
          date: new Date(2027, 0, 5, 9, 0, 0, 0),
        }),
      }),
    );
  });

  it('DN-07 bahan kedaluwarsa besok -> langsung kirim pengingat', async () => {
    const ok = await scheduleIngredientExpiryReminder('8', 'Susu', new Date(2027, 0, 3), now);
    expect(ok).toBe(true);
    expect(mockScheduleNotificationAsync).toHaveBeenCalledWith(
      expect.objectContaining({
        content: expect.objectContaining({ title: 'Susu expires tomorrow' }),
        trigger: { channelId: 'reminders' },
      }),
    );
  });

  it('DN-08 bahan sudah lewat tanggal kedaluwarsa -> tidak dijadwalkan', async () => {
    const ok = await scheduleIngredientExpiryReminder('9', 'Roti', new Date(2027, 0, 1), now);
    expect(ok).toBe(false);
    expect(mockScheduleNotificationAsync).not.toHaveBeenCalled();
  });
});

describe('resolveNotificationRoute', () => {
  it('DN-09 memvalidasi rute tujuan saat banner HP ditekan', () => {
    expect(resolveNotificationRoute({ route: '/(tabs)/meals' })).toBe('/(tabs)/meals');
    expect(resolveNotificationRoute({ route: '/(tabs)/health' })).toBe('/(tabs)/health');
    expect(resolveNotificationRoute({ route: '/invalid-route' })).toBe('/notification');
    expect(resolveNotificationRoute(null)).toBeNull();
  });
});
